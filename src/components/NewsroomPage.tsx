import { ArrowLeft } from 'lucide-react';
import type { UIStrings } from '../data/yfiData';
import type {
  GalleryItem,
  Language,
  NewsItem,
  SiteSettings,
} from '../utils/yfiLogic';
import { NewsAndGallerySection } from './NewsAndGallerySection';

interface NewsroomPageProps {
  t: UIStrings;
  lang: Language;
  news: NewsItem[];
  gallery: GalleryItem[];
  siteSettings: SiteSettings;
  onBackHome: () => void;
}

export function NewsroomPage({
  t,
  lang,
  news,
  gallery,
  siteSettings,
  onBackHome,
}: NewsroomPageProps) {
  return (
    <div className="min-h-[70vh] bg-white">
      {/* Deep Navy Editorial Newsroom Masthead */}
      <section className="border-b border-white/15 bg-[#071224] text-white">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-14 lg:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="hidden min-h-[38px] items-center gap-2 font-mono text-xs font-semibold tracking-[0.1em] text-[#DFB44A] uppercase transition-colors hover:text-white md:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'ha' ? 'Koma Babban Shafi' : 'Back to Home'}</span>
          </button>

          <div className="flex flex-col justify-between gap-4 md:mt-6 lg:flex-row lg:items-end lg:gap-6">
            <div>
              <p className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#DFB44A] uppercase sm:text-[11px]">
                {t.newsGalleryEyebrow}
              </p>
              <h1
                className="mt-2 font-display font-extrabold tracking-[-0.04em] text-white sm:mt-3"
                style={{
                  fontSize: 'clamp(1.85rem, 5vw, 4rem)',
                  lineHeight: 0.98,
                }}
              >
                {t.newsGalleryHeading}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:mt-3 sm:text-base">
                {t.newsGallerySubheading}
              </p>
            </div>

            <div className="grid grid-cols-2 divide-x divide-white/15 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] sm:rounded-none">
              <div className="px-4 py-3 sm:px-5 sm:py-3.5">
                <p className="font-display text-2xl font-black text-[#F5D072] tabular-nums">
                  {String(news.length).padStart(2, '0')}
                </p>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.08em] text-slate-300 uppercase">
                  {t.adminTabNews}
                </p>
              </div>
              <div className="px-4 py-3 sm:px-5 sm:py-3.5">
                <p className="font-display text-2xl font-black text-white tabular-nums">
                  {String(gallery.length).padStart(2, '0')}
                </p>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.08em] text-slate-300 uppercase">
                  {t.adminTabGallery}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <NewsAndGallerySection
        t={t}
        lang={lang}
        news={news}
        gallery={gallery}
        siteSettings={siteSettings}
        standalone
      />
    </div>
  );
}
