import React, { useState } from 'react';
import { teamMembers, type TeamMember } from '../data/team';
import {
  Mail,
  Check,
  Copy,
  Terminal,
  ArrowRight,
  UserCheck,
} from 'lucide-react';

interface DevelopersPageProps {
  onNavigateToHome: () => void;
  onNavigateToAbout: () => void;
}

export const DevelopersPage: React.FC<DevelopersPageProps> = ({
  onNavigateToHome,
  onNavigateToAbout,
}) => {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopyEmail = (email: string) => {
    navigator.clipboard?.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => {
      setCopiedEmail(null);
    }, 2000);
  };

  return (
    <div className="relative min-h-screen text-[#F5F7F6] pt-28 pb-20 overflow-x-hidden">
      {/* Background Radial Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(98,245,177,0.08)_0%,transparent_100%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#071C18] border border-[rgba(98,245,177,0.3)] text-xs font-mono text-[#62F5B1] uppercase tracking-wider shadow-[0_0_15px_rgba(98,245,177,0.12)]">
            <Terminal className="w-3.5 h-3.5 text-[#62F5B1]" />
            <span>Engineering Team</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            Meet the <span className="text-neon-gradient">Developers</span>
          </h1>

          <p className="text-base sm:text-lg text-[#A9B8B5] leading-relaxed">
            The core development team building and maintaining MigrateX.
          </p>
        </div>

        {/* 2x2 Developers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {teamMembers.map((member) => (
            <DeveloperCard
              key={member.id}
              member={member}
              isCopied={copiedEmail === member.email}
              onCopyEmail={() => handleCopyEmail(member.email)}
            />
          ))}
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={onNavigateToHome}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-[rgba(98,245,177,0.4)] bg-transparent px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#62F5B1] hover:text-[#62F5B1] cursor-pointer"
          >
            <span>Back to Home</span>
          </button>
          <button
            onClick={onNavigateToAbout}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#62F5B1] px-7 py-3.5 text-sm font-bold text-[#010b09] shadow-[0_0_25px_rgba(98,245,177,0.4)] transition hover:brightness-110 cursor-pointer"
          >
            <span>Learn About the Platform</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface DeveloperCardProps {
  member: TeamMember;
  isCopied: boolean;
  onCopyEmail: () => void;
}

const DeveloperCard: React.FC<DeveloperCardProps> = ({
  member,
  isCopied,
  onCopyEmail,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  // Initials fallback
  const initials = member.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="rounded-3xl bg-[#071C18]/80 border border-[rgba(98,245,177,0.25)] p-8 flex flex-col items-center text-center justify-center hover:border-[#62F5B1]/70 hover:shadow-[0_15px_40px_rgba(98,245,177,0.18)] transition-all duration-300 group backdrop-blur-xl">
      {/* 1. Image */}
      <div className="relative w-44 h-44 sm:w-52 sm:h-52 mb-6">
        <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-[rgba(98,245,177,0.35)] shadow-[0_0_20px_rgba(98,245,177,0.15)] group-hover:border-[#62F5B1] group-hover:shadow-[0_0_30px_rgba(98,245,177,0.35)] transition-all duration-300 bg-[#020B0A] flex items-center justify-center">
          {member.avatarUrl && !imageFailed ? (
            <img
              src={member.avatarUrl}
              alt={member.name}
              onError={() => setImageFailed(true)}
              style={{ objectPosition: member.avatarPosition ?? 'center' }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#061e19] to-[#020b0a] text-[#62F5B1] font-mono text-3xl font-bold">
              <UserCheck className="w-10 h-10 mb-1 opacity-70" />
              <span>{initials}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Name */}
      <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-[#62F5B1] transition-colors mb-4 tracking-tight">
        {member.name}
      </h3>

      {/* 3. Email with copy action */}
      <div className="inline-flex items-center gap-2 max-w-full">
        <a
          href={`mailto:${member.email}`}
          className="inline-flex items-center gap-2 py-2 px-3.5 rounded-xl bg-[#020B0A]/90 border border-[rgba(98,245,177,0.3)] text-xs sm:text-sm font-mono text-[#A9B8B5] hover:text-[#62F5B1] hover:border-[#62F5B1] hover:shadow-[0_0_15px_rgba(98,245,177,0.2)] transition-all truncate"
          title={`Email ${member.name}`}
        >
          <Mail className="w-4 h-4 shrink-0 text-[#62F5B1]" />
          <span className="truncate">{member.email}</span>
        </a>

        <button
          onClick={onCopyEmail}
          className="p-2 rounded-xl bg-[#020B0A]/90 border border-[rgba(98,245,177,0.3)] text-[#A9B8B5] hover:text-[#62F5B1] hover:border-[#62F5B1] transition-all cursor-pointer shrink-0"
          title="Copy email to clipboard"
          aria-label="Copy email"
        >
          {isCopied ? (
            <Check className="w-4 h-4 text-[#62F5B1]" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};

export default DevelopersPage;
