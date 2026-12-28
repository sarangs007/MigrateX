import assert from 'node:assert/strict';
import test from 'node:test';
import { migrateSeleniumCode } from './seleniumToPlaywright.js';

function assertBalancedBraces(javaCode) {
  let depth = 0;
  for (const ch of javaCode) {
    if (ch === '{') depth += 1;
    if (ch === '}') depth -= 1;
    assert.ok(depth >= 0, `Unbalanced closing brace detected in:\n${javaCode}`);
  }
  assert.equal(depth, 0, `Unbalanced braces (depth=${depth}) in:\n${javaCode}`);
}

test('converts standard LoginTest.java cleanly with try-with-resources and Playwright Java imports', () => {
  const source = `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.chrome.ChromeDriver;

public class LoginTest {
    public static void main(String[] args) {
        WebDriver driver = new ChromeDriver();

        driver.get("https://example.com");

        driver.findElement(By.id("username")).sendKeys("admin");

        driver.findElement(By.id("login")).click();

        driver.quit();
    }
}`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'converted');
  assert.deepEqual(result.warnings, []);
  assertBalancedBraces(result.convertedCode);

  assert.match(result.convertedCode, /import com\.microsoft\.playwright\.Browser;/);
  assert.match(result.convertedCode, /import com\.microsoft\.playwright\.Page;/);
  assert.match(result.convertedCode, /import com\.microsoft\.playwright\.Playwright;/);
  assert.match(result.convertedCode, /public class LoginTest \{/);
  assert.match(result.convertedCode, /public static void main\(String\[\] args\) \{/);
  assert.match(result.convertedCode, /try \(Playwright playwright = Playwright\.create\(\)\) \{/);
  assert.match(result.convertedCode, /Browser browser = playwright\.chromium\(\)\.launch\(\);/);
  assert.match(result.convertedCode, /Page page = browser\.newPage\(\);/);
  assert.match(result.convertedCode, /page\.navigate\("https:\/\/example\.com"\);/);
  assert.match(result.convertedCode, /page\.locator\("#username"\)\.fill\("admin"\);/);
  assert.match(result.convertedCode, /page\.locator\("#login"\)\.click\(\);/);
  assert.match(result.convertedCode, /finally \{\s*browser\.close\(\);\s*\}/);

  assert.doesNotMatch(result.convertedCode, /org\.openqa\.selenium/);
  assert.doesNotMatch(result.convertedCode, /\bWebDriver\b/);
  assert.doesNotMatch(result.convertedCode, /\bChromeDriver\b/);
  assert.doesNotMatch(result.convertedCode, /\bdriver\./);
  assert.doesNotMatch(result.convertedCode, /\bexport\b|\basync\b|\bawait\b/);
  assert.equal(result.convertedCode.match(/browser\.close\(\)/g)?.length, 1);

  assert.ok(result.mappingsUsed.some((m) => m.includes('ChromeDriver')));
  assert.ok(result.mappingsUsed.some((m) => m.includes('driver.get() -> page.navigate()')));
  assert.ok(result.mappingsUsed.some((m) => m.includes('By.id()).sendKeys() -> page.locator().fill()')));
  assert.ok(result.mappingsUsed.some((m) => m.includes('By.id()).click() -> page.locator().click()')));
  assert.ok(result.mappingsUsed.some((m) => m.includes('browser.close()')));
});

test('converts SauceDemo LoginTest.java and preserves comments and structure', () => {
  const source = `package com.migratex.demo;

import java.util.Objects;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class LoginTest {
    public static void main(String[] args) {
        // Initialize Chrome browser
        WebDriver driver = new ChromeDriver(); // launch browser

        // Open SauceDemo
        driver.get("https://www.saucedemo.com/");

        // Perform login
        driver.findElement(By.id("user-name")).sendKeys("standard_user");
        driver.findElement(By.id("password")).sendKeys("secret_sauce");
        driver.findElement(By.id("login-button")).click();

        // Shut down session
        driver.quit(); // cleanup
    }
}`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'converted');
  assert.deepEqual(result.warnings, []);
  assertBalancedBraces(result.convertedCode);

  // package statement stays first, non-Selenium import stays preserved
  assert.ok(result.convertedCode.startsWith('package com.migratex.demo;'));
  assert.match(result.convertedCode, /import java\.util\.Objects;/);
  assert.match(result.convertedCode, /\/\/ Initialize Chrome browser/);
  assert.match(result.convertedCode, /\/\/ launch browser/);
  assert.match(result.convertedCode, /\/\/ Open SauceDemo/);
  assert.match(result.convertedCode, /\/\/ Perform login/);
  assert.match(result.convertedCode, /\/\/ Shut down session/);
  assert.match(result.convertedCode, /\/\/ cleanup/);
  assert.match(result.convertedCode, /page\.navigate\("https:\/\/www\.saucedemo\.com\/"\);/);
  assert.match(result.convertedCode, /page\.locator\("#user-name"\)\.fill\("standard_user"\);/);
  assert.match(result.convertedCode, /page\.locator\("#password"\)\.fill\("secret_sauce"\);/);
  assert.match(result.convertedCode, /page\.locator\("#login-button"\)\.click\(\);/);
  assert.match(result.convertedCode, /finally \{\s*browser\.close\(\);\s*\}/);
});

test('adds safe browser.close() cleanup even when driver.quit() is omitted', () => {
  const source = `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class NoQuitTest {
    public static void main(String[] args) {
        WebDriver driver = new ChromeDriver();
        driver.get("https://example.com");
    }
}`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'converted');
  assert.deepEqual(result.warnings, []);
  assertBalancedBraces(result.convertedCode);
  assert.match(result.convertedCode, /try \(Playwright playwright = Playwright\.create\(\)\) \{/);
  assert.match(result.convertedCode, /finally \{\s*browser\.close\(\);\s*\}/);
  assert.ok(result.mappingsUsed.some((m) => m.includes('Added safe browser.close() cleanup')));
});

test('supports custom driver variable names and dynamic By.id expressions', () => {
  const source = `import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class CustomVarTest {
    void run(String url, String inputId, String value, String btnId) {
        WebDriver webDriver = new ChromeDriver();
        webDriver.get(url);
        webDriver.findElement(By.id(inputId)).sendKeys(value);
        webDriver.findElement(By.id(btnId)).click();
        webDriver.quit();
    }
}`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'converted');
  assert.deepEqual(result.warnings, []);
  assertBalancedBraces(result.convertedCode);
  assert.match(result.convertedCode, /page\.navigate\(url\);/);
  assert.match(result.convertedCode, /page\.locator\("#" \+ inputId\)\.fill\(value\);/);
  assert.match(result.convertedCode, /page\.locator\("#" \+ btnId\)\.click\(\);/);
  assert.doesNotMatch(result.convertedCode, /\bwebDriver\./);
});

test('marks migration needs_review when unsupported Selenium APIs remain', () => {
  const source = `import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.openqa.selenium.support.ui.ExpectedConditions;
import java.time.Duration;

public class ComplexTest {
    public static void main(String[] args) {
        WebDriver driver = new ChromeDriver();
        driver.get("https://www.saucedemo.com/");
        WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.xpath("//button")));
        driver.quit();
    }
}`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'needs_review');
  assert.ok(result.warnings.length > 0);
  assert.ok(result.warnings.some((w) => w.includes('WebDriverWait')));
  assert.ok(result.warnings.some((w) => w.includes('By.xpath')));
  assertBalancedBraces(result.convertedCode);
});

test('warns on ChromeOptions, FirefoxDriver, Actions, Select, Keys, and multi-arg sendKeys', () => {
  const source = `import org.openqa.selenium.Keys;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.interactions.Actions;

public class AdvancedTest {
    public static void main(String[] args) {
        ChromeOptions options = new ChromeOptions();
        WebDriver driver = new ChromeDriver(options);
        driver.findElement(By.id("search")).sendKeys("playwright", Keys.ENTER);
        new Actions(driver).perform();
        driver.quit();
    }
}`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'needs_review');
  assert.ok(result.warnings.some((w) => w.includes('Browser options')));
  assert.ok(result.warnings.some((w) => w.includes('ChromeDriver constructor arguments')));
  assert.ok(result.warnings.some((w) => w.includes('Actions')));
  assert.ok(result.warnings.some((w) => w.includes('Keys')));
  assert.ok(result.warnings.some((w) => w.includes('multiple arguments')));
  assert.ok(result.warnings.some((w) => w.includes('Remaining WebDriver reference') || w.includes('Remaining ChromeDriver reference')));
});

test('does not auto-wrap cross-method class field WebDriver and marks needs_review', () => {
  const source = `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class FieldLifecycleTest {
    private WebDriver driver;

    void setUp() {
        WebDriver driver = new ChromeDriver();
    }

    void tearDown() {
        driver.quit();
    }
}`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'needs_review');
  assert.ok(result.warnings.some((w) => w.includes('outside its initialization block')));
  assert.ok(result.warnings.some((w) => w.includes('WebDriver')));
});

test('does not trigger false warnings from comments mentioning WebDriver or ChromeDriver', () => {
  const source = `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class CommentSafeTest {
    public static void main(String[] args) {
        // Previously created WebDriver with ChromeDriver
        WebDriver driver = new ChromeDriver();
        driver.get("https://example.com");
        driver.quit();
    }
}`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'converted');
  assert.deepEqual(result.warnings, []);
});

test('warns when snippet lacks ChromeDriver initialization', () => {
  const source = `driver.get("https://example.com");
driver.findElement(By.id("login")).click();`;

  const result = migrateSeleniumCode(source);

  assert.equal(result.status, 'needs_review');
  assert.match(result.convertedCode, /page\.navigate\("https:\/\/example\.com"\);/);
  assert.match(result.convertedCode, /page\.locator\("#login"\)\.click\(\);/);
  assert.ok(result.warnings.some((w) => w.includes('Playwright initialization')));
});

test('handles empty input and non-Selenium Java code cleanly', () => {
  const emptyResult = migrateSeleniumCode('   ');
  assert.equal(emptyResult.status, 'needs_review');
  assert.ok(emptyResult.warnings.length > 0);

  const plainJava = migrateSeleniumCode('public class Hello { public static void main(String[] args) { System.out.println("hi"); } }');
  assert.equal(plainJava.status, 'needs_review');
  assert.ok(plainJava.warnings.some((w) => w.includes('No supported Selenium mappings')));
});
