import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Sparkles, Terminal, Code2, Cpu } from 'lucide-react';

interface CodeTransformationProps {
  className?: string;
}

export const CodeTransformation: React.FC<CodeTransformationProps> = ({ className = '' }) => {
  const [copiedCard, setCopiedCard] = useState<'selenium' | 'playwright' | null>(null);

  const seleniumCode = `WebDriver driver = new ChromeDriver();

driver.findElement(By.id("login"))
       .click();`;

  const playwrightCode = `await page.locator('#login')
          .click();`;

  const handleCopy = (text: string, card: 'selenium' | 'playwright') => {
    navigator.clipboard.writeText(text);
    setCopiedCard(card);
    setTimeout(() => setCopiedCard(null), 2000);
  };

  return (
    <div className={`relative flex flex-col md:flex-row items-center justify-center gap-3 lg:gap-4 p-2 select-none ${className}`}>
      
      {/* 1. JAVA + SELENIUM CODE CARD */}
      <div className="w-full md:w-[280px] lg:w-[310px] xl:w-[330px] rounded-2xl bg-[#071C18]/90 backdrop-blur-xl border border-[rgba(98,245,177,0.22)] shadow-[0_12px_40px_-10px_rgba(2,11,10,0.9),0_0_20px_rgba(98,245,177,0.08)] transition-all duration-300 hover:border-[rgba(98,245,177,0.45)] hover:shadow-[0_15px_45px_rgba(98,245,177,0.18)] group">
        
        {/* Card Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(98,245,177,0.12)] bg-[#04120f]/60 rounded-t-2xl">
          <div className="flex items-center space-x-2">
            {/* Window Controls */}
            <div className="flex space-x-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]/70 group-hover:bg-[#ff5f56] transition-colors" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]/70 group-hover:bg-[#ffbd2e] transition-colors" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]/70 group-hover:bg-[#27c93f] transition-colors" />
            </div>
            
            <div className="h-3.5 w-px bg-[rgba(98,245,177,0.2)] mx-1" />
            
            {/* Title & Icon */}
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-[#F5F7F6]">
              <span className="text-[#e76f51] flex items-center">
                <Code2 className="w-3.5 h-3.5 mr-1" />
              </span>
              <span>Java + Selenium</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#A9B8B5]/60 bg-[#020B0A] px-1.5 py-0.5 rounded border border-[rgba(98,245,177,0.1)]">
              Legacy
            </span>
            <button
              onClick={() => handleCopy(seleniumCode, 'selenium')}
              aria-label="Copy Selenium snippet"
              className="text-[#A9B8B5] hover:text-[#62F5B1] transition-colors p-1"
            >
              {copiedCard === 'selenium' ? <Check className="w-3.5 h-3.5 text-[#62F5B1]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Code Content */}
        <div className="p-4 font-mono text-xs leading-relaxed overflow-x-auto text-[#A9B8B5]">
          <div className="text-[#586b67] text-[11px] mb-2">// 1. Initialize driver & locator</div>
          <div>
            <span className="text-[#62F5B1] font-semibold">WebDriver</span>{' '}
            <span className="text-[#F5F7F6]">driver</span>{' '}
            <span className="text-[#62F5B1]">=</span>{' '}
            <span className="text-[#62F5B1]">new</span>{' '}
            <span className="text-[#5eead4]">ChromeDriver</span>
            <span className="text-[#F5F7F6]">();</span>
          </div>
          <div className="mt-3">
            <span className="text-[#F5F7F6]">driver</span>
            <span className="text-[#24C98B]">.findElement</span>
            <span className="text-[#F5F7F6]">(</span>
            <span className="text-[#5eead4]">By</span>
            <span className="text-[#24C98B]">.id</span>
            <span className="text-[#F5F7F6]">(</span>
            <span className="text-[#a7f3d0]">"login"</span>
            <span className="text-[#F5F7F6]">))</span>
          </div>
          <div className="pl-7">
            <span className="text-[#24C98B]">.click</span>
            <span className="text-[#F5F7F6]">();</span>
          </div>
        </div>

        {/* Card Footer Tag */}
        <div className="px-4 py-2 border-t border-[rgba(98,245,177,0.08)] bg-[#020B0A]/40 rounded-b-2xl flex items-center justify-between text-[11px] text-[#A9B8B5]">
          <span className="flex items-center gap-1">
            <Terminal className="w-3 h-3 text-[#A9B8B5]/70" />
            <span>Selenium v4.x</span>
          </span>
          <span className="text-[#e76f51]/90 font-medium">Blocking Wait</span>
        </div>
      </div>

      {/* 2. GLOWING TRANSFORMATION CONNECTOR */}
      <div className="flex flex-col items-center justify-center my-1 md:my-0 z-20">
        <div className="relative group">
          {/* Outer glow ring */}
          <div className="absolute -inset-2 bg-gradient-to-r from-[#62F5B1] to-[#24C98B] rounded-full blur-md opacity-40 group-hover:opacity-75 animate-pulse transition-opacity duration-500" />
          
          <div className="relative w-11 h-11 md:w-12 md:h-12 rounded-full bg-[#071C18] border border-[#62F5B1] flex items-center justify-center shadow-[0_0_25px_rgba(98,245,177,0.5)] transform hover:scale-110 transition-transform">
            <Sparkles className="w-5 h-5 text-[#62F5B1] hidden md:block" />
            <ArrowRight className="w-5 h-5 text-[#62F5B1] block md:hidden" />
          </div>
        </div>
        
        <div className="mt-1.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#020B0A]/90 border border-[rgba(98,245,177,0.3)] shadow-[0_0_10px_rgba(98,245,177,0.2)]">
          <Cpu className="w-3 h-3 text-[#62F5B1] animate-pulse" />
          <span className="text-[10px] font-mono font-bold tracking-wider text-[#62F5B1]">
            AI AST
          </span>
        </div>
      </div>

      {/* 3. PLAYWRIGHT CODE CARD */}
      <div className="w-full md:w-[280px] lg:w-[310px] xl:w-[330px] rounded-2xl bg-[#071C18]/90 backdrop-blur-xl border border-[rgba(98,245,177,0.35)] shadow-[0_12px_40px_-10px_rgba(2,11,10,0.9),0_0_30px_rgba(98,245,177,0.15)] transition-all duration-300 hover:border-[#62F5B1] hover:shadow-[0_15px_50px_rgba(98,245,177,0.28)] group">
        
        {/* Card Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(98,245,177,0.15)] bg-[#04120f]/60 rounded-t-2xl">
          <div className="flex items-center space-x-2">
            {/* Window Controls */}
            <div className="flex space-x-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]/70 group-hover:bg-[#ff5f56] transition-colors" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]/70 group-hover:bg-[#ffbd2e] transition-colors" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]/70 group-hover:bg-[#27c93f] transition-colors" />
            </div>

            <div className="h-3.5 w-px bg-[rgba(98,245,177,0.2)] mx-1" />

            {/* Title & Icon */}
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-[#F5F7F6]">
              <span className="text-[#24C98B] flex items-center">
                <Sparkles className="w-3.5 h-3.5 mr-1" />
              </span>
              <span>Playwright</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#62F5B1] bg-[#020B0A] px-1.5 py-0.5 rounded border border-[#62F5B1]/40 shadow-[0_0_8px_rgba(98,245,177,0.2)]">
              Modern
            </span>
            <button
              onClick={() => handleCopy(playwrightCode, 'playwright')}
              aria-label="Copy Playwright snippet"
              className="text-[#A9B8B5] hover:text-[#62F5B1] transition-colors p-1"
            >
              {copiedCard === 'playwright' ? <Check className="w-3.5 h-3.5 text-[#62F5B1]" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Code Content */}
        <div className="p-4 font-mono text-xs leading-relaxed overflow-x-auto text-[#A9B8B5]">
          <div className="text-[#586b67] text-[11px] mb-2">// 2. Auto-waiting resilient action</div>
          <div>
            <span className="text-[#62F5B1] font-semibold">await</span>{' '}
            <span className="text-[#F5F7F6]">page</span>
            <span className="text-[#24C98B]">.locator</span>
            <span className="text-[#F5F7F6]">(</span>
            <span className="text-[#62F5B1] font-medium">'#login'</span>
            <span className="text-[#F5F7F6]">)</span>
          </div>
          <div className="pl-10 mt-1">
            <span className="text-[#24C98B]">.click</span>
            <span className="text-[#F5F7F6]">();</span>
          </div>
          <div className="mt-3 text-[#586b67] text-[10px] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#62F5B1] animate-ping" />
            <span>Smart auto-wait + zero flakiness</span>
          </div>
        </div>

        {/* Card Footer Tag */}
        <div className="px-4 py-2 border-t border-[rgba(98,245,177,0.1)] bg-[#020B0A]/40 rounded-b-2xl flex items-center justify-between text-[11px] text-[#A9B8B5]">
          <span className="flex items-center gap-1 text-[#62F5B1]">
            <Terminal className="w-3 h-3 text-[#62F5B1]" />
            <span>Playwright TS / Node</span>
          </span>
          <span className="text-[#62F5B1] font-semibold flex items-center gap-1">
            3.8x Faster
          </span>
        </div>
      </div>

    </div>
  );
};
export default CodeTransformation;
