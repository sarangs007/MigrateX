const SELENIUM_IMPORT_REGEX = /^[ \t]*import[ \t]+(?:static[ \t]+)?org\.openqa\.selenium\.[^;]+;[ \t]*(?:\r?\n)?/gm;

const UNSUPPORTED_OPERATION_CHECKS = [
  {
    pattern: /\b(?:FirefoxDriver|EdgeDriver|SafariDriver|InternetExplorerDriver|RemoteWebDriver)\b/,
    message: 'Unsupported browser driver detected; manual conversion to Playwright BrowserType is required.',
  },
  {
    pattern: /\b(?:ChromeOptions|FirefoxOptions|EdgeOptions|DesiredCapabilities)\b/,
    message: 'Browser options/capabilities detected; map manually to BrowserType.LaunchOptions.',
  },
  {
    pattern: /\bBy\.xpath\s*\(/,
    message: 'By.xpath() is not yet auto-converted; review and convert manually to page.locator("xpath=...").',
  },
  {
    pattern: /\bBy\.cssSelector\s*\(/,
    message: 'By.cssSelector() is not yet auto-converted; review and convert manually to page.locator("...").',
  },
  {
    pattern: /\bBy\.(?:name|className|tagName|linkText|partialLinkText)\s*\(/,
    message: 'Unsupported By locator strategy detected; manual review required.',
  },
  {
    pattern: /\b(?:WebDriverWait|FluentWait|ExpectedConditions)\b/,
    message: 'Explicit wait (WebDriverWait/FluentWait/ExpectedConditions) requires manual review. Playwright uses auto-waiting and LocatorAssertions.',
  },
  {
    pattern: /\bActions\b/,
    message: 'Selenium Actions class requires manual conversion to Playwright mouse/keyboard/locator APIs.',
  },
  {
    pattern: /\bSelect\b/,
    message: 'Selenium Select dropdown helper requires manual conversion to page.locator(...).selectOption(...).',
  },
  {
    pattern: /\bJavascriptExecutor\b/,
    message: 'JavascriptExecutor requires manual conversion to page.evaluate(...).',
  },
  {
    pattern: /\bAlert\b/,
    message: 'Selenium Alert handling requires manual conversion to page.onDialog(...).',
  },
  {
    pattern: /\bTakesScreenshot\b/,
    message: 'TakesScreenshot requires manual conversion to page.screenshot(...).',
  },
  {
    pattern: /\bKeys\./,
    message: 'Selenium Keys enum requires manual conversion to Playwright keyboard.press(...) or locator.press(...).',
  },
  {
    pattern: /\.switchTo\s*\(/,
    message: 'driver.switchTo() requires manual conversion (frames, tabs/popups, or dialogs).',
  },
  {
    pattern: /\.manage\s*\(/,
    message: 'driver.manage() (timeouts/windows/cookies) requires manual review.',
  },
  {
    pattern: /\.navigate\s*\(/,
    message: 'driver.navigate() helper requires manual review (only driver.get() is auto-converted).',
  },
  {
    pattern: /\.findElements\s*\(/,
    message: 'findElements() requires manual conversion to Playwright Locator.all() or Locator.count().',
  },
  {
    pattern: /\.(?:getCurrentUrl|getTitle|getPageSource)\s*\(/,
    message: 'Page metadata method (getCurrentUrl/getTitle/getPageSource) requires manual conversion to page.url()/title()/content().',
  },
  {
    pattern: /\.(?:getText|getAttribute|isDisplayed|isEnabled|isSelected|clear|submit)\s*\(/,
    message: 'Element query or action method requires manual conversion to Playwright Locator APIs.',
  },
  {
    pattern: /\bThread\.sleep\s*\(/,
    message: 'Thread.sleep() detected; replace with Playwright auto-waiting or assertions during review.',
  },
  {
    pattern: /\bWebElement\b/,
    message: 'WebElement reference detected; convert manually to com.microsoft.playwright.Locator.',
  },
];

function addUnique(list, item) {
  if (!list.includes(item)) {
    list.push(item);
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Replaces comments and string/char literal contents with spaces (preserving length and newlines)
 * so brace matching and residual Selenium detection ignore comments and URLs/strings.
 */
function maskCommentsAndStrings(code) {
  const chars = Array.from(code);
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    const next = chars[i + 1];

    // Single-line comment
    if (ch === '/' && next === '/') {
      chars[i] = ' ';
      chars[i + 1] = ' ';
      i += 2;
      while (i < chars.length && chars[i] !== '\n') {
        if (chars[i] !== '\r') chars[i] = ' ';
        i += 1;
      }
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      chars[i] = ' ';
      chars[i + 1] = ' ';
      i += 2;
      while (i < chars.length) {
        if (chars[i] === '*' && chars[i + 1] === '/') {
          chars[i] = ' ';
          chars[i + 1] = ' ';
          i += 2;
          break;
        }
        if (chars[i] !== '\n' && chars[i] !== '\r') chars[i] = ' ';
        i += 1;
      }
      continue;
    }

    // String literal
    if (ch === '"') {
      chars[i] = ' ';
      i += 1;
      while (i < chars.length) {
        const current = chars[i];
        if (current === '\\' && i + 1 < chars.length) {
          chars[i] = ' ';
          if (chars[i + 1] !== '\n' && chars[i + 1] !== '\r') chars[i + 1] = ' ';
          i += 2;
          continue;
        }
        if (current !== '\n' && current !== '\r') chars[i] = ' ';
        i += 1;
        if (current === '"') break;
      }
      continue;
    }

    // Char literal
    if (ch === "'") {
      chars[i] = ' ';
      i += 1;
      while (i < chars.length) {
        const current = chars[i];
        if (current === '\\' && i + 1 < chars.length) {
          chars[i] = ' ';
          if (chars[i + 1] !== '\n' && chars[i + 1] !== '\r') chars[i + 1] = ' ';
          i += 2;
          continue;
        }
        if (current !== '\n' && current !== '\r') chars[i] = ' ';
        i += 1;
        if (current === "'") break;
      }
      continue;
    }

    i += 1;
  }

  return chars.join('');
}

function findEnclosingBlock(maskedCode, targetIndex) {
  const stack = [];
  for (let i = 0; i < targetIndex; i += 1) {
    if (maskedCode[i] === '{') {
      stack.push(i);
    } else if (maskedCode[i] === '}') {
      stack.pop();
    }
  }

  if (stack.length === 0) return null;
  const openIndex = stack[stack.length - 1];

  let depth = 0;
  for (let i = openIndex; i < maskedCode.length; i += 1) {
    if (maskedCode[i] === '{') depth += 1;
    else if (maskedCode[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        return { openIndex, closeIndex: i };
      }
    }
  }

  return null;
}

function detectMultipleSendKeysArgs(maskedCode, startIndex) {
  let depth = 1;
  for (let i = startIndex; i < maskedCode.length; i += 1) {
    const ch = maskedCode[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0) return false;
    } else if (ch === ',' && depth === 1) {
      return true;
    }
  }
  return false;
}

function insertPlaywrightImports(code, requiredImports) {
  const existingImports = new Set();
  for (const match of code.matchAll(/^[ \t]*import[ \t]+([^;]+);/gm)) {
    existingImports.add(match[1].trim());
  }

  if (existingImports.has('com.microsoft.playwright.*')) {
    return code;
  }

  const missingImports = requiredImports.filter((imp) => !existingImports.has(imp));
  if (missingImports.length === 0) {
    return code;
  }

  const importBlock = missingImports.map((imp) => `import ${imp};`).join('\n');

  const packageMatch = code.match(/^[ \t]*package[ \t]+[^;]+;[ \t]*(?:\r?\n)?/m);
  if (packageMatch) {
    const insertPos = packageMatch.index + packageMatch[0].length;
    const before = code.slice(0, insertPos).replace(/\s*$/, '');
    const after = code.slice(insertPos).replace(/^\s*/, '');
    return `${before}\n\n${importBlock}\n\n${after}`;
  }

  const trimmedStart = code.replace(/^\s*/, '');
  return `${importBlock}\n\n${trimmedStart}`;
}

function detectRemainingSeleniumApis(convertedCode, driverVarNames) {
  const masked = maskCommentsAndStrings(convertedCode);
  const residuals = [];

  if (/\borg\.openqa\.selenium\b/.test(masked)) {
    residuals.push('Remaining org.openqa.selenium reference detected.');
  }
  if (/\bWebDriver\b/.test(masked)) {
    residuals.push('Remaining WebDriver reference detected; manual migration required.');
  }
  if (/\bChromeDriver\b/.test(masked)) {
    residuals.push('Remaining ChromeDriver reference detected; manual migration required.');
  }
  if (/\bWebElement\b/.test(masked)) {
    residuals.push('Remaining WebElement reference detected; manual migration required.');
  }
  if (/\bBy\./.test(masked)) {
    residuals.push('Remaining Selenium By locator detected; manual migration required.');
  }
  if (/\.findElement\s*\(/.test(masked)) {
    residuals.push('Remaining findElement() call detected; manual migration required.');
  }
  if (/\.sendKeys\s*\(/.test(masked)) {
    residuals.push('Remaining sendKeys() call detected; manual migration required.');
  }
  for (const driverVar of driverVarNames) {
    const varRegex = new RegExp(`\\b${escapeRegExp(driverVar)}\\s*\\.`);
    if (varRegex.test(masked)) {
      residuals.push(`Remaining call on Selenium driver variable "${driverVar}" detected; manual review required.`);
    }
  }

  return residuals;
}

function reindentLines(block, extraIndent) {
  return block
    .split('\n')
    .map((line) => (line.trim().length === 0 ? '' : `${extraIndent}${line}`))
    .join('\n');
}

function removeTrailingQuitCall(body, driverVar) {
  const escapedVar = escapeRegExp(driverVar);
  const quitRegex = new RegExp(`^[ \\t]*${escapedVar}\\s*\\.\\s*quit\\s*\\(\\s*\\)\\s*;`, 'gm');
  const matches = Array.from(body.matchAll(quitRegex));
  if (matches.length === 0) {
    return { body, removedTrailingQuit: false };
  }

  const lastMatch = matches[matches.length - 1];
  const matchEnd = lastMatch.index + lastMatch[0].length;
  const afterMatch = body.slice(matchEnd);
  const maskedAfter = maskCommentsAndStrings(afterMatch);

  // Only hoist to finally if nothing executable follows driver.quit(); in this block
  if (maskedAfter.trim().length === 0) {
    const lineStart = lastMatch.index;
    const inlineSuffix = afterMatch.match(/^[^\r\n]*/)?.[0] ?? '';
    const hasInlineComment = inlineSuffix.trim().length > 0;
    let updatedBody;

    if (hasInlineComment) {
      // Preserve any trailing comment on the same line
      const indent = lastMatch[0].match(/^[ \t]*/)?.[0] ?? '';
      updatedBody = body.slice(0, lineStart) + indent + inlineSuffix.trim() + afterMatch.slice(inlineSuffix.length);
    } else {
      const remainder = afterMatch.replace(/^\r?\n/, '');
      updatedBody = body.slice(0, lineStart) + remainder;
    }

    return { body: updatedBody, removedTrailingQuit: true };
  }

  return { body, removedTrailingQuit: false };
}

function migrateSeleniumCode(sourceCode) {
  if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
    return {
      convertedCode: '',
      mappingsUsed: [],
      warnings: ['No Selenium Java source code provided.'],
      status: 'needs_review',
    };
  }

  const originalEol = sourceCode.includes('\r\n') ? '\r\n' : '\n';
  let code = sourceCode.replace(/\r\n/g, '\n');
  const mappings = [];
  const warnings = [];
  const requiredImports = [
    'com.microsoft.playwright.Browser',
    'com.microsoft.playwright.Page',
    'com.microsoft.playwright.Playwright',
  ];

  // 1. Collect and remove Selenium imports
  const removedImports = [];
  code = code.replace(SELENIUM_IMPORT_REGEX, (match) => {
    removedImports.push(match.trim());
    return '';
  });
  if (removedImports.length > 0) {
    addUnique(
      mappings,
      'org.openqa.selenium.* imports -> com.microsoft.playwright.{Browser, Page, Playwright}',
    );
  }

  // 2. Detect unsupported Selenium operations before transforming
  const preMasked = maskCommentsAndStrings(code);
  for (const check of UNSUPPORTED_OPERATION_CHECKS) {
    if (check.pattern.test(preMasked)) {
      addUnique(warnings, check.message);
    }
  }

  // Detect sendKeys with multiple arguments (Playwright fill accepts a single String)
  const sendKeysCheckRegex = /\.sendKeys\s*\(/g;
  for (const match of preMasked.matchAll(sendKeysCheckRegex)) {
    if (detectMultipleSendKeysArgs(preMasked, match.index + match[0].length)) {
      addUnique(
        warnings,
        'sendKeys() with multiple arguments detected; Playwright fill() accepts a single string. Manual review required.',
      );
    }
  }

  // 3. Detect driver initialization (WebDriver/ChromeDriver variable = new ChromeDriver())
  const chromeInitRegex =
    /^([ \t]*)(?:WebDriver|ChromeDriver)[ \t]+([A-Za-z_$][\w$]*)[ \t]*=[ \t]*new[ \t]+ChromeDriver[ \t]*\([ \t]*\)[ \t]*;([ \t]*\/\/[^\n]*)?/gm;
  const initMatches = [];
  const maskedForInit = maskCommentsAndStrings(code);
  for (const match of code.matchAll(chromeInitRegex)) {
    // Ensure match is not inside a comment or string literal
    if (maskedForInit.slice(match.index, match.index + match[0].length).includes('new')) {
      initMatches.push(match);
    }
  }

  // Detect ChromeDriver initialized with arguments (e.g., ChromeOptions)
  if (/new[ \t]+ChromeDriver[ \t]*\([ \t]*[^)\s]/.test(preMasked)) {
    addUnique(
      warnings,
      'ChromeDriver constructor arguments detected; map options manually to BrowserType.LaunchOptions.',
    );
  }

  const driverVarNames = new Set(initMatches.map((match) => match[2]));
  if (driverVarNames.size === 0) {
    // Fallback to conventional "driver" variable name for partial snippets
    driverVarNames.add('driver');
  }

  // Track whether we wrapped initialization in try-with-resources
  let wrappedLifecycle = false;

  if (initMatches.length > 1) {
    addUnique(
      warnings,
      'Multiple ChromeDriver initializations detected; only single-session lifecycle blocks are auto-wrapped. Manual review required.',
    );
  } else if (initMatches.length === 1) {
    const initMatch = initMatches[0];
    const indent = initMatch[1];
    const driverVar = initMatch[2];
    const trailingComment = initMatch[3] ? initMatch[3] : '';
    const lineStart = initMatch.index;
    const lineEnd = lineStart + initMatch[0].length;

    const currentMasked = maskCommentsAndStrings(code);
    const enclosingBlock = findEnclosingBlock(currentMasked, lineStart);

    // Check if the same driver variable is used outside this block (e.g. class field or other test methods)
    const beforeBlock = enclosingBlock ? currentMasked.slice(0, enclosingBlock.openIndex) : '';
    const afterBlock = enclosingBlock ? currentMasked.slice(enclosingBlock.closeIndex + 1) : '';
    const outsideVarRef = new RegExp(`\\b${escapeRegExp(driverVar)}\\s*\\.`);
    const usedOutsideBlock =
      enclosingBlock !== null &&
      (outsideVarRef.test(beforeBlock) || outsideVarRef.test(afterBlock));

    if (enclosingBlock && !usedOutsideBlock) {
      const innerStart = lineEnd;
      const innerEnd = enclosingBlock.closeIndex;
      const rawBody = code.slice(innerStart, innerEnd);

      const { body: bodyWithoutTrailingQuit, removedTrailingQuit } = removeTrailingQuitCall(
        rawBody,
        driverVar,
      );

      // Trim only leading blank line right after init and trailing spaces before closing brace
      const cleanedBody = bodyWithoutTrailingQuit
        .replace(/^\n/, '')
        .replace(/[ \t]+$/, '')
        .replace(/\n+$/, '');

      const indentedBody = cleanedBody.length > 0 ? reindentLines(cleanedBody, '        ') : '';
      const headerLines = [
        `${indent}try (Playwright playwright = Playwright.create()) {${trailingComment}`,
        `${indent}    Browser browser = playwright.chromium().launch();`,
        `${indent}    Page page = browser.newPage();`,
        `${indent}    try {`,
      ];
      const footerLines = [
        `${indent}    } finally {`,
        `${indent}        browser.close();`,
        `${indent}    }`,
        `${indent}}`,
      ];
      const closingIndent = code.slice(0, innerEnd).match(/(?:^|\n)([ \t]*)$/)?.[1] ?? '';

      const replacement =
        `${headerLines.join('\n')}\n` +
        (indentedBody ? `${indentedBody}\n` : '') +
        `${footerLines.join('\n')}\n${closingIndent}`;

      code = code.slice(0, lineStart) + replacement + code.slice(innerEnd);
      wrappedLifecycle = true;

      addUnique(
        mappings,
        `${driverVar} = new ChromeDriver() -> try (Playwright.create()) { Browser; Page }`,
      );
      if (removedTrailingQuit) {
        addUnique(mappings, `${driverVar}.quit() -> browser.close() (in finally block)`);
      } else {
        addUnique(mappings, 'Added safe browser.close() cleanup in finally block');
      }
    } else if (usedOutsideBlock) {
      addUnique(
        warnings,
        `Driver variable "${driverVar}" is referenced outside its initialization block; lifecycle requires manual refactoring.`,
      );
    } else {
      // Standalone snippet with no enclosing method block
      const trailingContent = code.slice(lineEnd);
      const { body: bodyWithoutTrailingQuit, removedTrailingQuit } = removeTrailingQuitCall(
        trailingContent,
        driverVar,
      );
      const cleanedBody = bodyWithoutTrailingQuit.replace(/^\n/, '').replace(/\n+$/, '');
      const indentedBody = cleanedBody.length > 0 ? reindentLines(cleanedBody, '        ') : '';

      const replacement =
        `${indent}try (Playwright playwright = Playwright.create()) {${trailingComment}\n` +
        `${indent}    Browser browser = playwright.chromium().launch();\n` +
        `${indent}    Page page = browser.newPage();\n` +
        `${indent}    try {\n` +
        (indentedBody ? `${indentedBody}\n` : '') +
        `${indent}    } finally {\n` +
        `${indent}        browser.close();\n` +
        `${indent}    }\n` +
        `${indent}}`;

      code = code.slice(0, lineStart) + replacement;
      wrappedLifecycle = true;

      addUnique(
        mappings,
        `${driverVar} = new ChromeDriver() -> try (Playwright.create()) { Browser; Page }`,
      );
      if (removedTrailingQuit) {
        addUnique(mappings, `${driverVar}.quit() -> browser.close() (in finally block)`);
      } else {
        addUnique(mappings, 'Added safe browser.close() cleanup in finally block');
      }
    }
  }

  // Detect split declaration/initialization (e.g. "WebDriver driver;" or "driver = new ChromeDriver();")
  if (!wrappedLifecycle && /\b(?:WebDriver|ChromeDriver)\b/.test(maskCommentsAndStrings(code))) {
    addUnique(
      warnings,
      'Selenium WebDriver/ChromeDriver initialization could not be safely auto-wrapped; manual refactoring to Playwright.create() is required.',
    );
  }

  // 4. Convert supported operations for each driver variable name
  for (const driverVar of driverVarNames) {
    const escapedVar = escapeRegExp(driverVar);

    // driver.get(...) -> page.navigate(...)
    const getRegex = new RegExp(`\\b${escapedVar}\\s*\\.\\s*get\\s*\\(`, 'g');
    if (getRegex.test(code)) {
      code = code.replace(getRegex, 'page.navigate(');
      addUnique(mappings, `${driverVar}.get() -> page.navigate()`);
    }

    // driver.findElement(By.id("...")).sendKeys(...) -> page.locator("#...").fill(...)
    const idSendKeysLiteralRegex = new RegExp(
      `\\b${escapedVar}\\s*\\.\\s*findElement\\s*\\(\\s*By\\s*\\.\\s*id\\s*\\(\\s*"([^"]+)"\\s*\\)\\s*\\)\\s*\\.\\s*sendKeys\\s*\\(`,
      'g',
    );
    if (idSendKeysLiteralRegex.test(code)) {
      code = code.replace(idSendKeysLiteralRegex, 'page.locator("#$1").fill(');
      addUnique(mappings, `${driverVar}.findElement(By.id()).sendKeys() -> page.locator().fill()`);
    }

    // driver.findElement(By.id(varExpr)).sendKeys(...) -> page.locator("#" + varExpr).fill(...)
    const idSendKeysExprRegex = new RegExp(
      `\\b${escapedVar}\\s*\\.\\s*findElement\\s*\\(\\s*By\\s*\\.\\s*id\\s*\\(\\s*([^)"']+?)\\s*\\)\\s*\\)\\s*\\.\\s*sendKeys\\s*\\(`,
      'g',
    );
    if (idSendKeysExprRegex.test(code)) {
      code = code.replace(idSendKeysExprRegex, 'page.locator("#" + $1).fill(');
      addUnique(mappings, `${driverVar}.findElement(By.id()).sendKeys() -> page.locator().fill()`);
    }

    // driver.findElement(By.id("...")).click() -> page.locator("#...").click()
    const idClickLiteralRegex = new RegExp(
      `\\b${escapedVar}\\s*\\.\\s*findElement\\s*\\(\\s*By\\s*\\.\\s*id\\s*\\(\\s*"([^"]+)"\\s*\\)\\s*\\)\\s*\\.\\s*click\\s*\\(\\s*\\)`,
      'g',
    );
    if (idClickLiteralRegex.test(code)) {
      code = code.replace(idClickLiteralRegex, 'page.locator("#$1").click()');
      addUnique(mappings, `${driverVar}.findElement(By.id()).click() -> page.locator().click()`);
    }

    // driver.findElement(By.id(varExpr)).click() -> page.locator("#" + varExpr).click()
    const idClickExprRegex = new RegExp(
      `\\b${escapedVar}\\s*\\.\\s*findElement\\s*\\(\\s*By\\s*\\.\\s*id\\s*\\(\\s*([^)"']+?)\\s*\\)\\s*\\)\\s*\\.\\s*click\\s*\\(\\s*\\)`,
      'g',
    );
    if (idClickExprRegex.test(code)) {
      code = code.replace(idClickExprRegex, 'page.locator("#" + $1).click()');
      addUnique(mappings, `${driverVar}.findElement(By.id()).click() -> page.locator().click()`);
    }

    // Remaining standalone driver.findElement(By.id(...)) -> page.locator("#...")
    const idLiteralRegex = new RegExp(
      `\\b${escapedVar}\\s*\\.\\s*findElement\\s*\\(\\s*By\\s*\\.\\s*id\\s*\\(\\s*"([^"]+)"\\s*\\)\\s*\\)`,
      'g',
    );
    if (idLiteralRegex.test(code)) {
      code = code.replace(idLiteralRegex, 'page.locator("#$1")');
      addUnique(mappings, 'By.id -> page.locator()');
    }

    const idExprRegex = new RegExp(
      `\\b${escapedVar}\\s*\\.\\s*findElement\\s*\\(\\s*By\\s*\\.\\s*id\\s*\\(\\s*([^)"']+?)\\s*\\)\\s*\\)`,
      'g',
    );
    if (idExprRegex.test(code)) {
      code = code.replace(idExprRegex, 'page.locator("#" + $1)');
      addUnique(mappings, 'By.id -> page.locator()');
    }

    // Any remaining driver.quit() calls -> browser.close()
    const quitRegex = new RegExp(`\\b${escapedVar}\\s*\\.\\s*quit\\s*\\(\\s*\\)`, 'g');
    if (quitRegex.test(code)) {
      code = code.replace(quitRegex, 'browser.close()');
      addUnique(mappings, `${driverVar}.quit() -> browser.close()`);
    }
  }

  // Only convert standalone .sendKeys() when preceded by an already-converted page.locator(...) call
  const locatorSendKeysRegex = /(page\.locator\([^)]*\)\s*)\.\s*sendKeys\s*\(/g;
  if (locatorSendKeysRegex.test(code)) {
    code = code.replace(locatorSendKeysRegex, '$1.fill(');
    addUnique(mappings, 'sendKeys() -> fill()');
  }

  // 5. Collapse excessive blank lines introduced by removed imports
  code = code.replace(/\n{3,}/g, '\n\n').trim();

  // 6. Add Playwright Java imports if we produced Playwright code or removed Selenium imports
  if (mappings.length > 0 || wrappedLifecycle) {
    code = insertPlaywrightImports(code, requiredImports);
  }

  // 7. Post-conversion safety scan: never silently report success if Selenium APIs remain
  const residuals = detectRemainingSeleniumApis(code, driverVarNames);
  for (const warning of residuals) {
    addUnique(warnings, warning);
  }

  if (mappings.length === 0) {
    addUnique(warnings, 'No supported Selenium mappings detected.');
  } else if (!wrappedLifecycle && /page\.(?:navigate|locator)|browser\.close/.test(code)) {
    addUnique(
      warnings,
      'Playwright initialization (Playwright.create(), Browser, Page) was not generated because no supported ChromeDriver initialization was found.',
    );
  }

  const finalCode = code.trim().replace(/\n/g, originalEol);

  return {
    convertedCode: finalCode,
    mappingsUsed: mappings,
    warnings,
    status: warnings.length > 0 ? 'needs_review' : 'converted',
  };
}

export { migrateSeleniumCode };
