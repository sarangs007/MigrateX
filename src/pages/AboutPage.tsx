import React from 'react';
import {
  Code2,
  Zap,
  Layers,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Cpu,
  FileCheck2,
  Server,
  Globe2,
  Sparkles,
} from 'lucide-react';

interface AboutPageProps {
  onOpenAuth: (mode: 'login' | 'register') => void;
  onNavigateToDevelopers: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onOpenAuth,
  onNavigateToDevelopers,
}) => {
  const comparisonItems = [
    {
      feature: 'Communication Protocol',
      selenium: 'HTTP JSON Wire Protocol / W3C WebDriver (high latency roundtrips)',
      playwright: 'Direct WebSocket connection via Chrome DevTools Protocol (CDP)',
      playwrightAdvantage: true,
    },
    {
      feature: 'Wait Mechanism',
      selenium: 'Manual WebDriverWait & arbitrary Thread.sleep() calls',
      playwright: 'Built-in auto-waiting on visibility, stability, and actionable state',
      playwrightAdvantage: true,
    },
    {
      feature: 'Element Selectors',
      selenium: 'Fragile absolute XPaths & index-dependent CSS locators',
      playwright: 'Resilient user-facing role locators (getByRole, getByText, getByTestId)',
      playwrightAdvantage: true,
    },
    {
      feature: 'Execution Isolation',
      selenium: 'Heavy separate browser processes for each parallel thread',
      playwright: 'Lightweight isolated BrowserContexts created in milliseconds',
      playwrightAdvantage: true,
    },
    {
      feature: 'Network Mocking & Interception',
      selenium: 'Requires third-party proxy tools (BrowserMob, Charles)',
      playwright: 'Native page.route() request mocking and HAR network recording',
      playwrightAdvantage: true,
    },
    {
      feature: 'Debugging & Diagnostics',
      selenium: 'Basic console logs and manual post-failure screenshots',
      playwright: 'Rich Trace Viewer with timeline scrubbing, video capture, and DOM snapshots',
      playwrightAdvantage: true,
    },
  ];

  const systemSteps = [
    {
      step: '01',
      title: 'Java AST Ingestion',
      icon: Code2,
      subtitle: 'Static Syntax Tree Extraction',
      description:
        'MigrateX parses your Java repository into a comprehensive Abstract Syntax Tree (AST), identifying Page Object Model classes, TestNG/JUnit annotations, WebDriver instances, and element declarations.',
      badge: 'AST Engine',
    },
    {
      step: '02',
      title: 'Semantic Locator Mapping',
      icon: Layers,
      subtitle: 'Brittle XPath to Resilient Selectors',
      description:
        'Our transformation engine maps fragile By.xpath and By.cssSelector paths into semantic Playwright role-based locators (getByRole, getByLabel), backed by intelligent auto-healing selectors.',
      badge: 'Resilient Selectors',
    },
    {
      step: '03',
      title: 'Auto-Wait & Async Synthesis',
      icon: Cpu,
      subtitle: 'Eliminating Thread.sleep & Polling',
      description:
        'Converts blocking synchronous calls and manual WebDriverWait loops into modern async/await syntax with web-first assertions (expect(page.getByRole()).toBeVisible()) for zero test flakiness.',
      badge: 'Zero Flakiness',
    },
    {
      step: '04',
      title: 'Parity Verification & Reports',
      icon: FileCheck2,
      subtitle: 'Side-by-Side Equivalence Testing',
      description:
        'Executes converted Playwright suites against legacy baseline artifacts to verify 100% behavioral parity, generating comprehensive execution summaries, syntax diffs, and CI-ready test suites.',
      badge: 'Parity Certified',
    },
  ];

  return (
    <div className="relative min-h-screen text-[#F5F7F6] pt-28 pb-20 overflow-x-hidden">
      {/* Background Lighting */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(98,245,177,0.08)_0%,transparent_100%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#071C18] border border-[rgba(98,245,177,0.3)] text-xs font-mono text-[#62F5B1] uppercase tracking-wider shadow-[0_0_15px_rgba(98,245,177,0.12)]">
            <Sparkles className="w-3.5 h-3.5 text-[#62F5B1]" />
            <span>Architecture & Paradigm Shift</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            Understanding the Leap: <br className="hidden sm:inline" />
            <span className="text-[#a8b9b5]">Selenium</span> to{' '}
            <span className="text-neon-gradient">Playwright</span>
          </h1>

          <p className="text-base sm:text-lg text-[#A9B8B5] leading-relaxed">
            Why modern engineering teams are retiring legacy Selenium test suites, what makes
            Playwright the industry standard, and how MigrateX automates the entire migration.
          </p>
        </div>

        {/* Section 1 & 2: What is Selenium vs What is Playwright */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Selenium Card */}
          <div className="rounded-3xl bg-[#071C18]/60 border border-[rgba(255,100,100,0.25)] p-8 sm:p-10 flex flex-col justify-between shadow-[0_15px_35px_rgba(2,11,10,0.8)] backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-[radial-gradient(circle,rgba(255,100,100,0.1)_0%,transparent_70%)] pointer-events-none" />

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-[#020B0A] border border-[rgba(255,100,100,0.3)] flex items-center justify-center text-[#ff8080] shadow-[0_0_20px_rgba(255,100,100,0.15)]">
                  <Globe2 className="w-7 h-7" />
                </div>
                <span className="text-xs font-mono uppercase tracking-widest text-[#ff9999] bg-[#ff4d4d]/10 px-3 py-1 rounded-full border border-[#ff4d4d]/20">
                  Legacy Architecture
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  What is Selenium?
                </h2>
                <p className="mt-3 text-sm text-[#A9B8B5] leading-relaxed">
                  Introduced in 2004, <strong>Selenium</strong> was the pioneer that defined browser
                  automation. It operates over the W3C WebDriver HTTP standard, translating code
                  into REST requests sent to separate browser drivers (chromedriver, geckodriver).
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-mono uppercase text-[#A9B8B5]/80 tracking-wider">
                  Key Limitations in Modern CI/CD:
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-[#A9B8B5]">
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span><strong>HTTP Latency:</strong> Every click or check sends a roundtrip HTTP request.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span><strong>Flakiness:</strong> Lacks auto-waiting, forcing arbitrary Thread.sleep() delays.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span><strong>Fragile Selectors:</strong> Reliant on brittle XPath hierarchies that break on UI updates.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span><strong>Heavy Footprint:</strong> Spawns full OS browser processes for parallel threads.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[rgba(255,100,100,0.15)] flex items-center justify-between text-xs text-[#A9B8B5]/60 font-mono">
              <span>Standard: W3C HTTP WebDriver</span>
              <span>Era: 2004 – 2020</span>
            </div>
          </div>

          {/* Playwright Card */}
          <div className="rounded-3xl bg-[#071C18]/80 border border-[rgba(98,245,177,0.35)] p-8 sm:p-10 flex flex-col justify-between shadow-[0_20px_40px_rgba(2,11,10,0.9),0_0_30px_rgba(98,245,177,0.12)] backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-[radial-gradient(circle,rgba(98,245,177,0.15)_0%,transparent_70%)] pointer-events-none" />

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-[#020B0A] border border-[#62F5B1]/40 flex items-center justify-center text-[#62F5B1] shadow-[0_0_20px_rgba(98,245,177,0.25)]">
                  <Zap className="w-7 h-7" />
                </div>
                <span className="text-xs font-mono uppercase tracking-widest text-[#62F5B1] bg-[#62F5B1]/10 px-3 py-1 rounded-full border border-[#62F5B1]/30">
                  Modern Standard
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  What is Playwright?
                </h2>
                <p className="mt-3 text-sm text-[#A9B8B5] leading-relaxed">
                  Developed by Microsoft, <strong>Playwright</strong> is a cutting-edge automation framework
                  built specifically for single-page applications. It communicates directly over
                  bidirectional WebSockets using the Chrome DevTools Protocol (CDP).
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-mono uppercase text-[#62F5B1] tracking-wider">
                  Core Superpowers:
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-[#A9B8B5]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#62F5B1] shrink-0 mt-0.5" />
                    <span><strong>Native Auto-Waiting:</strong> Automatically verifies element visibility and clickability before actions.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#62F5B1] shrink-0 mt-0.5" />
                    <span><strong>Resilient Locators:</strong> getByRole, getByLabel, and getByTestId survive DOM redesigns.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#62F5B1] shrink-0 mt-0.5" />
                    <span><strong>Microsecond Contexts:</strong> Full multi-user isolation without heavy process overhead.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#62F5B1] shrink-0 mt-0.5" />
                    <span><strong>Trace Viewer:</strong> Instant visual timeline debugging with full DOM snapshots.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[rgba(98,245,177,0.15)] flex items-center justify-between text-xs text-[#62F5B1] font-mono">
              <span>Architecture: WebSocket CDP</span>
              <span>Speed: ~4x – 6x Faster CI</span>
            </div>
          </div>
        </div>

        {/* Section 3: Feature Comparison Matrix */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Direct Feature Comparison
            </h3>
            <p className="text-sm text-[#A9B8B5]">
              How the underlying architectures compare in real-world test automation pipelines.
            </p>
          </div>

          <div className="rounded-3xl bg-[#071C18]/80 border border-[rgba(98,245,177,0.25)] shadow-[0_15px_40px_rgba(2,11,10,0.85)] overflow-hidden backdrop-blur-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[rgba(98,245,177,0.18)] bg-[#031412]/90 text-xs font-mono uppercase tracking-wider text-[#A9B8B5]">
                    <th className="py-4 px-6 font-semibold">Capability</th>
                    <th className="py-4 px-6 font-semibold text-red-300">Selenium (Legacy)</th>
                    <th className="py-4 px-6 font-semibold text-[#62F5B1]">Playwright (Modern)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(98,245,177,0.08)] text-xs sm:text-sm">
                  {comparisonItems.map((item) => (
                    <tr
                      key={item.feature}
                      className="hover:bg-[#092620]/40 transition-colors"
                    >
                      <td className="py-4 px-6 font-medium text-white flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#62F5B1]" />
                        {item.feature}
                      </td>
                      <td className="py-4 px-6 text-[#A9B8B5]/80">{item.selenium}</td>
                      <td className="py-4 px-6 text-[#F5F7F6] font-medium bg-[#62F5B1]/5">
                        <span className="text-[#62F5B1] font-semibold">✓ </span>
                        {item.playwright}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Section 4: How Our System Works (MigrateX Engine) */}
        <div className="space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#071C18] border border-[rgba(98,245,177,0.3)] text-xs font-mono text-[#62F5B1] uppercase tracking-wider">
              <Server className="w-3.5 h-3.5 text-[#62F5B1]" />
              <span>System Workflow</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              How <span className="text-neon-gradient">MigrateX</span> Automates the Shift
            </h2>
            <p className="text-sm sm:text-base text-[#A9B8B5]">
              Converting enterprise Java Selenium suites manually takes months of engineering hours.
              MigrateX leverages static AST analysis and semantic models to automate the migration in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {systemSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="rounded-2xl bg-[#071C18]/80 border border-[rgba(98,245,177,0.22)] p-6 sm:p-7 flex flex-col justify-between hover:border-[#62F5B1]/60 hover:shadow-[0_15px_35px_rgba(98,245,177,0.12)] transition-all duration-300 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-[#020B0A] border border-[rgba(98,245,177,0.3)] flex items-center justify-center text-[#62F5B1] shadow-[0_0_15px_rgba(98,245,177,0.15)] group-hover:scale-105 transition-transform">
                        <Icon className="w-6 h-6 stroke-[1.8]" />
                      </div>
                      <span className="text-3xl font-mono font-extrabold text-[#62F5B1]/20 group-hover:text-[#62F5B1]/40 transition-colors">
                        {step.step}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#62F5B1] bg-[#62F5B1]/10 px-2.5 py-0.5 rounded-full border border-[#62F5B1]/20">
                        {step.badge}
                      </span>
                      <h3 className="text-lg font-bold text-white mt-2 mb-1 group-hover:text-[#62F5B1] transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-xs font-mono text-[#A9B8B5]/60 mb-2">
                        {step.subtitle}
                      </p>
                      <p className="text-xs sm:text-sm text-[#A9B8B5] leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-[rgba(98,245,177,0.08)] flex items-center gap-1.5 text-xs text-[#62F5B1] font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Automated AST Pipeline</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pre-Footer Action Banner */}
        <div className="rounded-3xl bg-gradient-to-b from-[#071C18] to-[#031412] border border-[rgba(98,245,177,0.35)] p-8 sm:p-12 text-center shadow-[0_20px_50px_rgba(2,11,10,0.9)] space-y-6">
          <h3 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to modernize your testing stack?
          </h3>
          <p className="text-sm sm:text-base text-[#A9B8B5] max-w-xl mx-auto">
            Experience lightning-fast test execution and eliminate flakiness with MigrateX today.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onOpenAuth('register')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#62F5B1] px-8 py-3.5 text-sm font-bold text-[#010b09] shadow-[0_0_25px_rgba(98,245,177,0.4)] transition hover:brightness-110 cursor-pointer"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onNavigateToDevelopers}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-[rgba(98,245,177,0.4)] bg-transparent px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#62F5B1] hover:text-[#62F5B1] cursor-pointer"
            >
              <span>Meet the Developers</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
