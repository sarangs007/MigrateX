import React, { useState } from 'react';
import { Gauge, Clock, DollarSign, Check, X, TrendingUp } from 'lucide-react';

export const ComparisonBenchmark: React.FC = () => {
  const [testCount, setTestCount] = useState(250);

  // Estimations based on industry benchmarks (Selenium vs Playwright)
  const legacyExecutionMinutes = Math.round((testCount * 45) / 60);
  const playwrightExecutionMinutes = Math.round((testCount * 12) / 60);
  const timeSavedPerRun = legacyExecutionMinutes - playwrightExecutionMinutes;
  const hoursSavedPerMonth = Math.round((timeSavedPerRun * 20 * 4) / 60);
  const costSavingsPerMonth = hoursSavedPerMonth * 65; // Avg QA engineer / CI cost

  const comparisonRows = [
    {
      feature: 'Execution Architecture',
      selenium: 'HTTP JSON Wire Protocol (high latency roundtrips)',
      playwright: 'WebSocket Direct Chrome DevTools Protocol',
      winner: 'playwright',
    },
    {
      feature: 'Auto-Waiting & Actionability',
      selenium: 'Manual WebDriverWait & Thread.sleep loops',
      playwright: 'Built-in auto-wait on visibility, stability, clickability',
      winner: 'playwright',
    },
    {
      feature: 'Network Mocking & Interception',
      selenium: 'Requires third-party proxy (BrowserMob / BrowserUp)',
      playwright: 'Native page.route() request mocking and HAR recording',
      winner: 'playwright',
    },
    {
      feature: 'Multi-Tab & Multi-User Contexts',
      selenium: 'Heavy new browser instance for each context',
      playwright: 'Isolated fast BrowserContexts in milliseconds',
      winner: 'playwright',
    },
    {
      feature: 'Test Flakiness & Retries',
      selenium: 'High flakiness due to asynchronous race conditions',
      playwright: 'Smart auto-retry with video & trace recording',
      winner: 'playwright',
    },
  ];

  return (
    <section id="about" className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#071C18] border border-[rgba(98,245,177,0.3)] text-xs font-mono text-[#62F5B1] uppercase tracking-wider mb-4">
            <Gauge className="w-3.5 h-3.5 text-[#62F5B1]" />
            <span>Benchmark & Impact</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7F6]">
            Why Migrate from <span className="text-[#e76f51]">Selenium</span> to <span className="text-neon-gradient">Playwright</span>?
          </h2>
          <p className="mt-3 text-base text-[#A9B8B5]">
            See the concrete performance advantages and calculate the engineering hours your team reclaims with MigrateX.
          </p>
        </div>

        {/* ROI Calculator Card */}
        <div className="rounded-3xl bg-[#071C18]/90 backdrop-blur-xl border border-[rgba(98,245,177,0.28)] p-6 sm:p-8 mb-12 shadow-[0_15px_40px_rgba(2,11,10,0.8)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left: Interactive Slider */}
            <div className="lg:col-span-6">
              <span className="text-xs font-mono text-[#62F5B1] uppercase tracking-wider block mb-2">
                Interactive Migration ROI Estimator
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-[#F5F7F6] mb-4">
                How many Selenium tests does your team run?
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#A9B8B5]">Test Suite Volume:</span>
                  <span className="text-xl font-mono font-bold text-[#62F5B1] bg-[#020B0A] px-3 py-1 rounded-lg border border-[rgba(98,245,177,0.3)]">
                    {testCount} Tests
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1500"
                  step="25"
                  value={testCount}
                  onChange={(e) => setTestCount(Number(e.target.value))}
                  className="w-full h-2 bg-[#020B0A] rounded-lg appearance-none cursor-pointer accent-[#62F5B1]"
                />
                <div className="flex justify-between text-[11px] font-mono text-[#586b67]">
                  <span>50 tests (Small)</span>
                  <span>500 tests (Medium)</span>
                  <span>1500+ tests (Enterprise)</span>
                </div>
              </div>
            </div>

            {/* Right: Projected Savings */}
            <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#020B0A]/80 border border-[rgba(98,245,177,0.2)] p-4 text-center">
                <Clock className="w-5 h-5 text-[#62F5B1] mx-auto mb-2" />
                <div className="text-2xl font-mono font-bold text-[#62F5B1]">
                  {timeSavedPerRun}m
                </div>
                <div className="text-[11px] text-[#A9B8B5] mt-1">Saved Per CI Run</div>
              </div>

              <div className="rounded-2xl bg-[#020B0A]/80 border border-[rgba(98,245,177,0.2)] p-4 text-center">
                <TrendingUp className="w-5 h-5 text-[#24C98B] mx-auto mb-2" />
                <div className="text-2xl font-mono font-bold text-[#F5F7F6]">
                  {hoursSavedPerMonth}h
                </div>
                <div className="text-[11px] text-[#A9B8B5] mt-1">QA Hours / Month</div>
              </div>

              <div className="col-span-2 sm:col-span-1 rounded-2xl bg-[#020B0A]/80 border border-[rgba(98,245,177,0.3)] p-4 text-center shadow-[0_0_15px_rgba(98,245,177,0.15)]">
                <DollarSign className="w-5 h-5 text-[#62F5B1] mx-auto mb-2" />
                <div className="text-2xl font-mono font-bold text-neon-gradient">
                  ${costSavingsPerMonth.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#A9B8B5] mt-1">Monthly Saved</div>
              </div>
            </div>

          </div>
        </div>

        {/* Feature Comparison Table */}
        <div className="rounded-3xl bg-[#071C18]/80 backdrop-blur-xl border border-[rgba(98,245,177,0.25)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[rgba(98,245,177,0.15)] bg-[#04120f]/80 text-xs font-mono uppercase tracking-wider text-[#A9B8B5]">
                  <th className="p-4 sm:p-5">Capability / Architecture</th>
                  <th className="p-4 sm:p-5 text-[#e76f51]">Java Selenium (Legacy)</th>
                  <th className="p-4 sm:p-5 text-[#62F5B1]">Playwright via MigrateX</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(98,245,177,0.1)] text-xs sm:text-sm">
                {comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#092620]/40 transition-colors">
                    <td className="p-4 sm:p-5 font-semibold text-[#F5F7F6]">
                      {row.feature}
                    </td>
                    <td className="p-4 sm:p-5 text-[#A9B8B5]/80 flex items-center gap-2">
                      <X className="w-4 h-4 text-[#e76f51] shrink-0" />
                      <span>{row.selenium}</span>
                    </td>
                    <td className="p-4 sm:p-5 text-[#F5F7F6] font-medium">
                      <div className="flex items-center gap-2 text-[#62F5B1]">
                        <Check className="w-4 h-4 text-[#62F5B1] shrink-0" />
                        <span>{row.playwright}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
};
export default ComparisonBenchmark;
