import { Download, FolderClock, ShieldCheck, Sparkles } from 'lucide-react';
import type { Dict, Lang } from '../i18n';

interface TopBarProps {
  lang: Lang;
  t: Dict;
  onLangChange: (lang: Lang) => void;
  onLoadSample: () => void;
  onDownloadPdf: () => void;
  onToggleHistory: () => void;
  savedCount: number;
  isExporting: boolean;
}

export function TopBar({
  lang,
  t,
  onLangChange,
  onLoadSample,
  onDownloadPdf,
  onToggleHistory,
  savedCount,
  isExporting,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-12 border-b border-white/10 bg-[#09090b]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-2 px-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 font-mono text-xs font-bold text-emerald-300">
            D
          </div>
          <div className="leading-tight">
            <div className="text-xs font-bold tracking-tight text-[#F3F5F8]">{t.appName}</div>
            <div className="text-[10px] text-[#9AA4B2]">{t.appSubtitle}</div>
          </div>
        </div>

        <div
          data-testid="privacy-badge"
          className="hidden items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 sm:flex"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <ShieldCheck className="h-3 w-3" />
          <span>{t.privacyBadge}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-lg border border-white/10 bg-[#111216] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              data-testid="lang-tr"
              aria-pressed={lang === 'tr'}
              onClick={() => onLangChange('tr')}
              className={`rounded-md px-1.5 py-0.5 font-semibold transition ${
                lang === 'tr' ? 'bg-emerald-500/20 text-emerald-300' : 'text-[#9AA4B2] hover:text-white'
              }`}
            >
              TR
            </button>
            <button
              type="button"
              data-testid="lang-en"
              aria-pressed={lang === 'en'}
              onClick={() => onLangChange('en')}
              className={`rounded-md px-1.5 py-0.5 font-semibold transition ${
                lang === 'en' ? 'bg-emerald-500/20 text-emerald-300' : 'text-[#9AA4B2] hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            data-testid="btn-sample"
            onClick={onLoadSample}
            className="flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/12 px-2 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/20"
          >
            <Sparkles className="h-3 w-3" />
            <span>{t.sampleBtn}</span>
          </button>

          <button
            type="button"
            data-testid="btn-history"
            onClick={onToggleHistory}
            className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#111216] px-2 py-1 text-[11px] font-medium text-[#CBD5E1] transition hover:border-white/25 hover:text-white"
          >
            <FolderClock className="h-3 w-3 text-emerald-400" />
            <span>{t.historyBtn}</span>
            {savedCount > 0 && (
              <span className="rounded bg-emerald-500/20 px-1 font-mono text-[10px] text-emerald-300">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            data-testid="btn-download-pdf"
            disabled={isExporting}
            onClick={onDownloadPdf}
            className="flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-[#04150E] transition hover:bg-emerald-400 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isExporting ? t.generatingPdf : t.downloadPdf}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
