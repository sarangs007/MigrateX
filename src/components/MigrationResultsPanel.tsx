import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  FileCode2,
  Hash,
  LoaderCircle,
  Sparkles,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import {
  getMigrationStatusMeta,
  type MigrationRecord,
} from '../lib/api';

interface MigrationResultsPanelProps {
  migration: MigrationRecord | null;
  isMigrating: boolean;
  migratingFileName?: string;
  error: string;
  isAuthError?: boolean;
  onRelogin?: () => void;
  onDismiss?: () => void;
  onDismissError?: () => void;
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return timestamp;
  return date.toLocaleString();
}

export function MigrationResultsPanel({
  migration,
  isMigrating,
  migratingFileName,
  error,
  isAuthError = false,
  onRelogin,
  onDismiss,
  onDismissError,
}: MigrationResultsPanelProps) {
  const [copiedTarget, setCopiedTarget] = useState<'source' | 'converted' | null>(null);
  const [copyError, setCopyError] = useState('');

  if (!isMigrating && !error && !migration) {
    return null;
  }

  const handleCopy = async (text: string, target: 'source' | 'converted') => {
    setCopyError('');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((current) => (current === target ? null : current));
      }, 2000);
    } catch {
      setCopyError('Unable to copy to clipboard. Please select and copy the code manually.');
    }
  };

  const statusMeta = migration
    ? getMigrationStatusMeta(migration.status, migration.warnings.length)
    : null;

  return (
    <section
      aria-label="Migration results"
      className="mt-8 overflow-hidden rounded-2xl border border-[rgba(98,245,177,0.28)] bg-[#061513]/90 shadow-[0_20px_50px_rgba(2,11,10,0.65)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(98,245,177,0.16)] bg-[#04120f]/80 px-6 py-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#62F5B1]/30 bg-[#071C18] text-[#62F5B1]">
            {isMigrating ? (
              <LoaderCircle className="h-5 w-5 animate-spin" />
            ) : (
              <Sparkles className="h-5 w-5" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#F5F7F6]">
              Migration results
              {migration && (
                <span className="ml-2 font-mono text-sm font-normal text-[#A9B8B5]">
                  / {migration.fileName}
                </span>
              )}
            </h2>
            <p className="text-xs text-[#A9B8B5]">
              Selenium Java → Playwright Java (rule-based conversion)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!isMigrating && statusMeta && migration && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${statusMeta.badgeClass}`}
            >
              {migration.status === 'failed' ? (
                <XCircle className="h-3.5 w-3.5" />
              ) : statusMeta.needsReview ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {statusMeta.label}
            </span>
          )}
          {onDismiss && !isMigrating && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close migration results"
              className="rounded-lg border border-white/10 p-2 text-[#A9B8B5] transition-colors hover:border-[#62F5B1]/40 hover:text-[#F5F7F6]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mx-6 my-5 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-red-400/35 bg-red-950/30 px-4 py-3.5 text-sm text-red-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
            <span>{error}</span>
          </div>
          <div className="flex items-center gap-2">
            {isAuthError && onRelogin && (
              <button
                type="button"
                onClick={onRelogin}
                className="rounded-lg border border-red-300/40 bg-red-900/40 px-3 py-1.5 text-xs font-semibold text-red-100 hover:bg-red-900/60"
              >
                Log in again
              </button>
            )}
            {onDismissError && (
              <button
                type="button"
                onClick={onDismissError}
                className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-red-200 hover:bg-white/5"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      {isMigrating && (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <LoaderCircle className="h-9 w-9 animate-spin text-[#62F5B1]" />
          <p className="text-base font-medium text-[#F5F7F6]">
            Migrating {migratingFileName || 'selected file'} to Playwright Java...
          </p>
          <p className="text-sm text-[#A9B8B5]">
            Sending only this file to the MigrateX backend API and saving the record.
          </p>
        </div>
      )}

      {!isMigrating && migration && (
        <>
          {copyError && (
            <p
              role="alert"
              className="mx-6 mt-4 rounded-xl border border-amber-400/30 bg-amber-950/30 px-4 py-2.5 text-xs text-amber-200"
            >
              {copyError}
            </p>
          )}

          <div className="grid grid-cols-1 divide-y divide-[rgba(98,245,177,0.14)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            {/* LEFT: Original Selenium Java code */}
            <div className="flex flex-col bg-[#020B0A]/55">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-2">
                  <FileCode2 className="h-4 w-4 shrink-0 text-[#e76f51]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#e76f51]">
                    Original Selenium Java
                  </span>
                  <span
                    className="truncate font-mono text-xs text-[#A9B8B5]"
                    title={migration.fileName}
                  >
                    ({migration.fileName})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(migration.sourceCode, 'source')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[rgba(98,245,177,0.22)] bg-[#071C18] px-3 py-1.5 text-xs font-medium text-[#A9B8B5] transition-colors hover:border-[#62F5B1] hover:text-[#62F5B1]"
                >
                  {copiedTarget === 'source' ? (
                    <Check className="h-3.5 w-3.5 text-[#62F5B1]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedTarget === 'source' ? 'Copied' : 'Copy source'}
                </button>
              </div>
              <pre className="max-h-[520px] min-h-[260px] flex-1 overflow-auto p-5 font-mono text-xs leading-6 text-[#A9B8B5] sm:text-sm sm:leading-7">
                <code>{migration.sourceCode}</code>
              </pre>
            </div>

            {/* RIGHT: Converted Playwright Java code */}
            <div className="flex flex-col bg-[#041410]/65">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(98,245,177,0.12)] px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#62F5B1]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#62F5B1]">
                    Converted Playwright Java
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(migration.convertedCode, 'converted')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[rgba(98,245,177,0.3)] bg-[#020B0A] px-3 py-1.5 text-xs font-medium text-[#62F5B1] transition-colors hover:bg-[#0b2621]"
                >
                  {copiedTarget === 'converted' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedTarget === 'converted' ? 'Copied' : 'Copy converted code'}
                </button>
              </div>
              <pre className="max-h-[520px] min-h-[260px] flex-1 overflow-auto p-5 font-mono text-xs leading-6 text-[#F5F7F6] sm:text-sm sm:leading-7">
                <code>{migration.convertedCode}</code>
              </pre>
            </div>
          </div>

          {/* Metadata, Mappings & Warnings */}
          <div className="space-y-5 border-t border-[rgba(98,245,177,0.16)] bg-[#020B0A]/75 p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[rgba(98,245,177,0.14)] bg-[#071C18]/80 p-4">
                <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#586b67]">
                  Migration status
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                    migration.status === 'failed'
                      ? 'text-red-300'
                      : statusMeta?.needsReview
                        ? 'text-amber-200'
                        : 'text-[#62F5B1]'
                  }`}
                >
                  {migration.status === 'failed' ? (
                    <XCircle className="h-4 w-4" />
                  ) : statusMeta?.needsReview ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span className="capitalize">{migration.status}</span>
                  {statusMeta?.needsReview && (
                    <span className="text-xs font-normal text-amber-200/80">
                      (needs review)
                    </span>
                  )}
                </span>
              </div>

              <div className="rounded-xl border border-[rgba(98,245,177,0.14)] bg-[#071C18]/80 p-4">
                <span className="mb-1.5 flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[#586b67]">
                  <Hash className="h-3 w-3" />
                  Migration ID
                </span>
                <span className="block break-all font-mono text-xs text-[#F5F7F6] sm:text-sm">
                  {migration.id}
                </span>
              </div>

              <div className="rounded-xl border border-[rgba(98,245,177,0.14)] bg-[#071C18]/80 p-4">
                <span className="mb-1.5 flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[#586b67]">
                  <Clock3 className="h-3 w-3" />
                  Timestamp
                </span>
                <span className="block text-sm text-[#F5F7F6]">
                  {formatTimestamp(migration.createdAt)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Mappings Used */}
              <div className="rounded-xl border border-[rgba(98,245,177,0.14)] bg-[#071C18]/60 p-4">
                <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#62F5B1]">
                  Mappings used ({migration.mappingsUsed.length})
                </h3>
                {migration.mappingsUsed.length > 0 ? (
                  <ul className="space-y-2">
                    {migration.mappingsUsed.map((mapping, index) => (
                      <li
                        key={`${mapping}-${index}`}
                        className="flex items-start gap-2 rounded-lg border border-white/5 bg-[#020B0A]/60 px-3 py-2 font-mono text-xs text-[#d0e1dc]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#62F5B1]" />
                        <span>{mapping}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#A9B8B5]">
                    No supported Selenium mappings were applied to this file.
                  </p>
                )}
              </div>

              {/* Warnings & Manual Intervention */}
              <div
                className={`rounded-xl border p-4 ${
                  migration.warnings.length > 0
                    ? 'border-amber-400/35 bg-amber-950/20'
                    : 'border-[rgba(98,245,177,0.14)] bg-[#071C18]/60'
                }`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3
                    className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                      migration.warnings.length > 0 ? 'text-amber-300' : 'text-[#62F5B1]'
                    }`}
                  >
                    Warnings ({migration.warnings.length})
                  </h3>
                  {migration.warnings.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-950/50 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
                      <Wrench className="h-3 w-3" />
                      Manual intervention recommended
                    </span>
                  )}
                </div>

                {migration.warnings.length > 0 ? (
                  <ul className="space-y-2">
                    {migration.warnings.map((warning, index) => (
                      <li
                        key={`${warning}-${index}`}
                        className="flex items-start gap-2 rounded-lg border border-amber-400/20 bg-[#020B0A]/50 px-3 py-2 text-xs text-amber-200"
                      >
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#A9B8B5]">
                    No warnings returned by the backend. Review the generated Playwright Java code before running it in your test suite.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
