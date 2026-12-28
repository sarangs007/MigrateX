
import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  Copy,
  RefreshCw,
  ShieldCheck,
  Code,
  FileText,
  AlertTriangle,
  Clock,
  WandSparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  createMigration,
  getStoredToken,
  type MigrationRecord,
} from '../lib/api';

type MigrationResult = MigrationRecord;

const EXAMPLES = [
  {
    name: 'Login Test',
    code: `import org.openqa.selenium.WebDriver;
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
}`,
  },
  {
    name: 'Navigation Test',
    code: `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

public class NavigationTest {
    public static void main(String[] args) {
        WebDriver driver = new ChromeDriver();

        driver.get("https://example.com");

        driver.quit();
    }
}`,
  },
  {
    name: 'Button Click Test',
    code: `import org.openqa.selenium.WebDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.chrome.ChromeDriver;

public class ButtonTest {
    public static void main(String[] args) {
        WebDriver driver = new ChromeDriver();

        driver.get("https://example.com");

        driver.findElement(By.id("submit")).click();

        driver.quit();
    }
}`,
  },
];

const INITIAL_CODE = EXAMPLES[0].code;

export const LivePlayground: React.FC = () => {
  const [fileName, setFileName] = useState('LoginTest.java');
  const [sourceCode, setSourceCode] = useState(INITIAL_CODE);
  const [convertedCode, setConvertedCode] = useState('');
  const [isMigrating, setIsMigrating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [migration, setMigration] = useState<MigrationResult | null>(null);
  const [selectedExample, setSelectedExample] = useState(0);

  const handleExampleChange = (index: number) => {
    setSelectedExample(index);
    setSourceCode(EXAMPLES[index].code);
    setFileName(
      index === 0
        ? 'LoginTest.java'
        : index === 1
          ? 'NavigationTest.java'
          : 'ButtonTest.java'
    );
    setConvertedCode('');
    setMigration(null);
    setError('');
  };

  const handleRunMigration = async () => {
    setError('');
    setCopied(false);

    if (!sourceCode.trim()) {
      setError('Please paste your Selenium Java code first.');
      return;
    }

    if (!fileName.trim()) {
      setError('Please enter a Java filename.');
      return;
    }

    const token = getStoredToken();

    if (!token) {
      setError('Your session has expired. Please log in again.');
      return;
    }

    setIsMigrating(true);
    setConvertedCode('');
    setMigration(null);

    try {
      const data = await createMigration(token, {
        fileName: fileName.trim(),
        sourceCode,
      });

      setMigration(data.migration);
      setConvertedCode(data.migration.convertedCode);

      if (data.migration.status === 'success' && data.migration.warnings.length === 0) {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#62F5B1', '#24C98B', '#ffffff'],
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the migration server.'
      );
    } finally {
      setIsMigrating(false);
    }
  };

  const handleCopy = async () => {
    if (!convertedCode) return;

    try {
      await navigator.clipboard.writeText(convertedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Unable to copy code. Please select and copy it manually.');
    }
  };

  const formatTimestamp = (timestamp?: string) => {
    if (!timestamp) return '';

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) return timestamp;

    return date.toLocaleString();
  };

  return (
    <section id="playground" className="py-20 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[radial-gradient(circle,rgba(98,245,177,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#071C18] border border-[rgba(98,245,177,0.3)] text-xs font-mono text-[#62F5B1] uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Migration Engine</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7F6]">
            Try MigrateX Live:{' '}
            <span className="text-neon-gradient">
              Selenium to Playwright
            </span>
          </h2>

          <p className="mt-3 text-base text-[#A9B8B5]">
            Paste your Selenium Java code and migrate it into
            Playwright Java using the MigrateX backend.
          </p>
        </div>

        {/* Example Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {EXAMPLES.map((example, index) => (
            <button
              key={example.name}
              onClick={() => handleExampleChange(index)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                selectedExample === index
                  ? 'bg-[#071C18] text-[#62F5B1] border border-[#62F5B1] shadow-[0_0_15px_rgba(98,245,177,0.25)]'
                  : 'bg-[#04120f]/80 text-[#A9B8B5] hover:text-[#F5F7F6] border border-[rgba(98,245,177,0.15)]'
              }`}
            >
              <Code className="w-4 h-4" />
              {example.name}
            </button>
          ))}
        </div>

        {/* Main Card */}
        <div className="rounded-3xl bg-[#071C18]/90 backdrop-blur-xl border border-[rgba(98,245,177,0.28)] shadow-[0_20px_50px_rgba(2,11,10,0.9),0_0_30px_rgba(98,245,177,0.08)] overflow-hidden">

          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between px-6 py-4 border-b border-[rgba(98,245,177,0.15)] bg-[#04120f]/80 gap-3">
            <div className="flex items-center space-x-3">
              <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
              <span className="text-xs font-mono font-medium text-[#A9B8B5] pl-2">
                MigrateX Code Transformer
              </span>
            </div>

            <button
              onClick={handleRunMigration}
              disabled={isMigrating}
              className="neon-button px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isMigrating ? 'animate-spin' : ''
                }`}
              />
              {isMigrating ? 'Migrating...' : 'Convert Code'}
            </button>
          </div>

          {/* Filename */}
          <div className="px-6 py-4 border-b border-[rgba(98,245,177,0.1)]">
            <label className="block text-xs text-[#62F5B1] mb-2 font-mono">
              JAVA FILE NAME
            </label>
            <input
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Example.java"
              className="w-full max-w-md bg-[#020B0A] border border-[rgba(98,245,177,0.2)] rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#62F5B1]"
            />
          </div>

          {/* Code Editors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[rgba(98,245,177,0.15)]">

            {/* Source */}
            <div className="p-6 bg-[#020B0A]/40">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[rgba(98,245,177,0.08)]">
                <span className="text-xs font-semibold text-[#e76f51] flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  Selenium Java
                </span>
                <span className="text-[10px] font-mono text-[#A9B8B5]">
                  INPUT
                </span>
              </div>

              <textarea
                value={sourceCode}
                onChange={(e) => {
                  setSourceCode(e.target.value);
                  setConvertedCode('');
                  setMigration(null);
                }}
                spellCheck={false}
                placeholder="Paste your Selenium Java code here..."
                className="w-full min-h-[340px] resize-y bg-transparent font-mono text-xs text-[#A9B8B5] leading-relaxed outline-none placeholder:text-[#586b67]"
              />

              <div className="mt-4 pt-3 border-t border-[rgba(98,245,177,0.08)] flex justify-between text-xs text-[#586b67]">
                <span>Source Framework: Selenium</span>
                <span>{sourceCode.length} characters</span>
              </div>
            </div>

            {/* Output */}
            <div className="p-6 bg-[#041410]/50 relative">

              {isMigrating && (
                <div className="absolute inset-0 bg-[#071C18]/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center space-y-3">
                  <div className="w-10 h-10 rounded-full border-2 border-[#62F5B1] border-t-transparent animate-spin" />
                  <span className="text-xs font-mono text-[#62F5B1] animate-pulse">
                    Sending code to MigrateX...
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[rgba(98,245,177,0.12)]">
                <span className="text-xs font-semibold text-[#62F5B1] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Playwright Java
                </span>

                <button
                  onClick={handleCopy}
                  disabled={!convertedCode}
                  className="text-xs font-mono text-[#A9B8B5] hover:text-[#62F5B1] disabled:opacity-40 flex items-center gap-1 bg-[#020B0A] px-2.5 py-1 rounded-md border border-[rgba(98,245,177,0.2)]"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#62F5B1]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied ? 'Copied' : 'Copy Code'}
                </button>
              </div>

              <pre className="font-mono text-xs text-[#F5F7F6] leading-relaxed whitespace-pre-wrap break-words overflow-auto min-h-[340px] max-h-[600px]">
                {convertedCode ||
                  '// Your converted Playwright Java code will appear here after migration.'}
              </pre>

              <div className="mt-4 pt-3 border-t border-[rgba(98,245,177,0.1)] flex items-center justify-between text-xs">
                <span className="text-[#62F5B1] flex items-center gap-1.5 font-mono">
                  <ShieldCheck className="w-4 h-4" />
                  {migration
                    ? `Status: ${migration.status}`
                    : 'Waiting for migration'}
                </span>

                <span className="text-[#586b67] font-mono">
                  {migration ? 'API result' : 'No output yet'}
                </span>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mx-6 my-4 p-4 rounded-xl border border-red-500/30 bg-red-950/30 text-red-300 text-sm flex gap-3 items-start">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Migration Details */}
          {migration && (
            <div className="p-6 border-t border-[rgba(98,245,177,0.15)] bg-[#020B0A]/70 space-y-4">

              <div className="flex items-center gap-2 text-[#62F5B1] font-mono text-xs uppercase">
                <WandSparkles className="w-4 h-4" />
                Migration Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-[#071C18] p-3 rounded-lg border border-[rgba(98,245,177,0.12)]">
                  <span className="text-[#586b67] block mb-1">
                    Migration ID
                  </span>
                  <span className="text-white break-all">
                    {migration.id}
                  </span>
                </div>

                <div className="bg-[#071C18] p-3 rounded-lg border border-[rgba(98,245,177,0.12)]">
                  <span className="text-[#586b67] block mb-1">
                    <Clock className="w-3 h-3 inline mr-1" />
                    Created At
                  </span>
                  <span className="text-white">
                    {formatTimestamp(migration.createdAt)}
                  </span>
                </div>
              </div>

              {migration.mappingsUsed?.length > 0 && (
                <div>
                  <p className="text-xs text-[#62F5B1] mb-2 font-mono">
                    MAPPINGS USED
                  </p>
                  <ul className="space-y-1">
                    {migration.mappingsUsed.map((mapping, index) => (
                      <li
                        key={index}
                        className="text-xs text-[#A9B8B5]"
                      >
                        • {mapping}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {migration.warnings?.length > 0 && (
                <div>
                  <p className="text-xs text-yellow-400 mb-2 font-mono">
                    WARNINGS — MANUAL REVIEW REQUIRED
                  </p>
                  <ul className="space-y-1">
                    {migration.warnings.map((warning, index) => (
                      <li
                        key={index}
                        className="text-xs text-yellow-300"
                      >
                        • {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {migration.warnings?.length === 0 && (
                <p className="text-xs text-[#A9B8B5]">
                  No warnings were returned by the backend. Review
                  generated code before using it in a test project.
                </p>
              )}
            </div>
          )}

          {/* Bottom Bar */}
          <div className="p-5 bg-[#020B0A]/80 border-t border-[rgba(98,245,177,0.15)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#071C18] border border-[#62F5B1]/40 flex items-center justify-center text-[#62F5B1] shrink-0">
                <WandSparkles className="w-4 h-4" />
              </div>

              <div>
                <span className="text-xs font-bold font-mono text-[#62F5B1] uppercase tracking-wider block">
                  MigrateX Transformation
                </span>
                <p className="text-xs text-[#A9B8B5] mt-1 leading-relaxed">
                  Submit Selenium Java code to the migration engine.
                  Review the generated Playwright code and any warnings.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setSourceCode('');
                setConvertedCode('');
                setMigration(null);
                setError('');
                setFileName('LoginTest.java');
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#62F5B1] bg-[#071C18] hover:bg-[#0c3127] border border-[rgba(98,245,177,0.3)] transition-colors shrink-0"
            >
              Clear Editor
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};

export default LivePlayground;
