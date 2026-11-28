import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { UIStrings } from '../data/yfiData';
import {
  VALID_NEWS_CATEGORIES,
  filterNewsItems,
  formatDeadlineDate,
  type GalleryItem,
  type Language,
  type NewsCategory,
  type NewsItem,
  type SiteSettings,
} from '../utils/yfiLogic';

interface NewsAndGallerySectionProps {
  t: UIStrings;
  lang: Language;
  news: NewsItem[];
  gallery: GalleryItem[];
  siteSettings: SiteSettings;
  standalone?: boolean;
  onOpenFullPage?: () => void;
}

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export function NewsAndGallerySection({
  t,
  lang,
  news,
  gallery,
  siteSettings,
  standalone = false,
  onOpenFullPage,
}: NewsAndGallerySectionProps) {
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [newsCategory, setNewsCategory] = useState<'All' | NewsCategory>('All');
  const [newsQuery, setNewsQuery] = useState('');

  const filteredNews = useMemo(
    () => filterNewsItems(news, newsQuery, newsCategory, lang),
    [news, newsQuery, newsCategory, lang]
  );

  const selectedPhoto =
    selectedPhotoIndex !== null ? gallery[selectedPhotoIndex] ?? null : null;

  useEffect(() => {
    if (!selectedNews && selectedPhotoIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedNews(null);
        setSelectedPhotoIndex(null);
      } else if (selectedPhotoIndex !== null && gallery.length > 1) {
        if (event.key === 'ArrowRight') {
          setSelectedPhotoIndex((prev) =>
            prev === null ? null : (prev + 1) % gallery.length
          );
        } else if (event.key === 'ArrowLeft') {
          setSelectedPhotoIndex((prev) =>
            prev === null ? null : (prev - 1 + gallery.length) % gallery.length
          );
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNews, selectedPhotoIndex, gallery.length]);

  return (
    <section
      id="updates"
      className={
        standalone
          ? 'bg-white py-10 sm:py-14'
          : 'scroll-mt-20 border-b border-[#071224]/15 bg-white py-16 sm:py-24'
      }
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Swiss Editorial Section Header */}
        {!standalone && (
          <div className="grid grid-cols-1 items-end gap-6 border-b border-[#071224]/20 pb-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#996D0F] uppercase">
                {t.newsGalleryEyebrow}
              </p>
              <h2
                className="mt-3 font-display font-extrabold tracking-[-0.04em] text-[#071224]"
                style={{
                  fontSize: 'clamp(2.1rem, 4.2vw, 3.5rem)',
                  lineHeight: 0.98,
                }}
              >
                {t.newsGalleryHeading}
              </h2>
              <p className="mt-3 max-w-2xl text-base text-slate-600 sm:text-lg">
                {t.newsGallerySubheading}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-4 lg:flex-col lg:items-end">
              <span className="font-mono text-xs font-semibold tracking-[0.1em] text-slate-500 uppercase tabular-nums">
                {String(news.length).padStart(2, '0')} {t.adminTabNews} ·{' '}
                {String(gallery.length).padStart(2, '0')} {t.adminTabGallery}
              </span>
              {onOpenFullPage && (
                <button
                  type="button"
                  onClick={onOpenFullPage}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#071224] px-4 py-2 font-display text-xs font-bold whitespace-nowrap text-white transition-colors hover:bg-[#132A4F] active:scale-[0.98]"
                >
                  <span>
                    {lang === 'ha' ? 'Buɗe Shafin Labarai' : 'Open Newsroom & Gallery'}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Row 1: Latest News (8 cols) + Live Site Updates Noticeboard (4 cols) */}
        <div className={`${standalone ? 'mt-2' : 'mt-10'} grid grid-cols-1 gap-8 lg:grid-cols-12`}>
          {/* News Editorial Column */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#071224]/15 pb-3">
              <h3 className="font-display text-sm font-extrabold tracking-[0.08em] text-[#071224] uppercase">
                {t.newsTabHeading}
              </h3>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                {String(filteredNews.length).padStart(2, '0')} /{' '}
                {String(news.length).padStart(2, '0')}
              </span>
            </div>

            {/* Compact News Category & Search Filter Bar */}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="no-scrollbar momentum-scroll -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
                {(['All', ...VALID_NEWS_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewsCategory(cat)}
                    aria-pressed={newsCategory === cat}
                    className={`min-h-[38px] shrink-0 rounded-full px-3.5 py-1.5 font-display text-xs font-bold whitespace-nowrap transition-all active:scale-95 sm:min-h-[34px] sm:rounded-none sm:px-3 sm:py-1 ${
                      newsCategory === cat
                        ? 'bg-[#071224] text-white'
                        : 'border border-[#071224]/15 bg-[#FAF9F6] text-slate-600 hover:border-[#071224] hover:text-[#071224]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-56">
                <label htmlFor="news-search-input" className="sr-only">
                  Search news updates
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 sm:left-3 sm:h-3.5 sm:w-3.5"
                  aria-hidden="true"
                />
                <input
                  id="news-search-input"
                  type="search"
                  value={newsQuery}
                  onChange={(e) => setNewsQuery(e.target.value)}
                  placeholder={lang === 'ha' ? 'Binciki labarai...' : 'Search news...'}
                  className="h-11 w-full rounded-2xl border border-[#071224]/20 bg-[#FAF9F6] pr-3 pl-10 text-base text-[#071224] placeholder:text-slate-400 focus:border-[#071224] focus:bg-white focus:outline-none sm:h-9 sm:rounded-none sm:pl-8 sm:text-xs"
                />
              </div>
            </div>

            {filteredNews.length === 0 ? (
              <div className="mt-6 border border-dashed border-[#071224]/25 bg-[#F3F1EB] p-8 text-center">
                <p className="text-sm text-slate-600">
                  {news.length === 0
                    ? 'No news articles published yet.'
                    : 'No news articles match this filter.'}
                </p>
                {(newsQuery || newsCategory !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewsQuery('');
                      setNewsCategory('All');
                    }}
                    className="mt-3 font-mono text-xs font-bold text-[#996D0F] uppercase hover:underline"
                  >
                    Reset news filters
                  </button>
                )}
              </div>
            ) : (
              <div
                data-testid="public-news-list"
                className="mt-2 divide-y divide-[#071224]/15 border-b border-[#071224]/15"
              >
                {filteredNews.map((item, idx) => {
                  const title =
                    lang === 'ha' && item.titleHa ? item.titleHa : item.title;
                  const summary =
                    lang === 'ha' && item.summaryHa ? item.summaryHa : item.summary;

                  return (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_LUXURY }}
                      className="group py-6 transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-slate-500">
                        <span className="font-bold text-[#996D0F] uppercase">
                          {item.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {formatDeadlineDate(item.date, lang)}
                        </span>
                      </div>

                      <h4 className="mt-2.5 font-display text-xl leading-snug font-extrabold tracking-[-0.02em] text-[#071224] transition-colors group-hover:text-[#132A4F] sm:text-2xl">
                        {title}
                      </h4>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                        {summary}
                      </p>

                      <button
                        type="button"
                        onClick={() => setSelectedNews(item)}
                        className="mt-4 inline-flex items-center gap-1.5 font-display text-xs font-bold tracking-[0.04em] text-[#071224] uppercase transition-colors hover:text-[#996D0F]"
                      >
                        <span>{t.readStory}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Site Updates Noticeboard Column */}
          <aside className="lg:col-span-4">
            <div className="h-full border border-[#071224]/20 bg-[#F3F1EB] p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-[#071224]/15 pb-3">
                <h3 className="font-display text-sm font-extrabold tracking-[0.08em] text-[#071224] uppercase">
                  {t.siteUpdatesHeading}
                </h3>
                <span className="font-mono text-[11px] font-semibold text-[#996D0F] uppercase">
                  LIVE
                </span>
              </div>

              {siteSettings.bannerEnabled && siteSettings.bannerMessage.trim() && (
                <div className="mt-5 border-l-2 border-[#C89524] bg-[#071224] p-4 text-white">
                  <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#DFB44A] uppercase">
                    {siteSettings.bannerTag || 'SITE UPDATE'}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed font-medium text-slate-100">
                    {siteSettings.bannerMessage}
                  </p>
                </div>
              )}

              <ul
                data-testid="public-site-updates-list"
                className="mt-5 divide-y divide-[#071224]/15"
              >
                {siteSettings.updates.map((upd) => (
                  <li key={upd.id} className="py-4 first:pt-1 last:pb-0">
                    <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {formatDeadlineDate(upd.date, lang)}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-[#071224]">
                      {upd.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                      {upd.message}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Row 2: Curated YFI Photo Gallery */}
        <div className="mt-16">
          <div className="flex items-center justify-between border-b border-[#071224]/20 pb-3">
            <h3 className="font-display text-sm font-extrabold tracking-[0.08em] text-[#071224] uppercase">
              {t.galleryTabHeading}
            </h3>
            <span className="font-mono text-[11px] text-slate-500 uppercase">
              19 NORTHERN STATES ARCHIVE
            </span>
          </div>

          {gallery.length === 0 ? (
            <p className="mt-6 border border-dashed border-[#071224]/25 bg-[#F3F1EB] p-8 text-center text-sm text-slate-600">
              No gallery photographs added yet.
            </p>
          ) : (
            <div
              data-testid="public-gallery-grid"
              className="no-scrollbar momentum-scroll -mx-4 mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
            >
              {gallery.map((item, idx) => {
                const title =
                  lang === 'ha' && item.titleHa ? item.titleHa : item.title;
                const caption =
                  lang === 'ha' && item.captionHa ? item.captionHa : item.caption;

                return (
                  <motion.figure
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_LUXURY }}
                    className="group flex w-[82vw] max-w-[320px] shrink-0 snap-center flex-col overflow-hidden rounded-2xl border border-[#071224]/18 bg-[#F3F1EB] transition-colors hover:border-[#071224] sm:w-auto sm:max-w-none sm:rounded-none"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedPhotoIndex(idx)}
                      aria-label={`View photograph: ${title}`}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#071224] text-left focus:outline-none"
                    >
                      <img
                        src={item.imageUrl}
                        alt={title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                    <figcaption className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-slate-500">
                          <span className="inline-flex items-center gap-1 text-[#996D0F] font-semibold">
                            <MapPin className="h-3 w-3" aria-hidden="true" />
                            {item.location}
                          </span>
                          <span className="tabular-nums">
                            {formatDeadlineDate(item.date, lang)}
                          </span>
                        </div>
                        <h4 className="mt-2 font-display text-lg font-extrabold tracking-tight text-[#071224]">
                          {title}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {caption}
                        </p>
                      </div>
                    </figcaption>
                  </motion.figure>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* News Article Reader Modal — Native Bottom Sheet on Mobile */}
      {selectedNews && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-reader-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#071326]/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedNews(null);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="pb-safe max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl"
          >
            <div className="mx-auto mt-3 mb-1 h-1.5 w-11 rounded-full bg-slate-300 sm:hidden" />
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 sm:py-5">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs text-slate-500">
                  <span className="font-bold text-[#996D0F] uppercase">
                    {selectedNews.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{formatDeadlineDate(selectedNews.date, lang)}</span>
                </p>
                <h3
                  id="news-reader-title"
                  className="mt-2 font-display text-xl font-extrabold text-[#071224] sm:text-2xl"
                >
                  {lang === 'ha' && selectedNews.titleHa
                    ? selectedNews.titleHa
                    : selectedNews.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label={t.closeLabel}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-[#071224]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-sm leading-relaxed text-slate-700 sm:p-6 sm:text-base">
              <p className="font-medium text-[#071224]">
                {lang === 'ha' && selectedNews.summaryHa
                  ? selectedNews.summaryHa
                  : selectedNews.summary}
              </p>
              <p>
                {lang === 'ha' && selectedNews.contentHa
                  ? selectedNews.contentHa
                  : selectedNews.content}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Photo Lightbox Modal with Prev/Next Navigation — Native Bottom Sheet on Mobile */}
      {selectedPhoto && selectedPhotoIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#040B17]/88 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedPhotoIndex(null);
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="pb-safe w-full max-w-3xl overflow-hidden rounded-t-3xl border border-white/15 bg-[#071224] text-white shadow-2xl sm:rounded-2xl"
          >
            <div className="relative aspect-[16/10] w-full bg-black">
              <img
                src={selectedPhoto.imageUrl}
                alt={
                  lang === 'ha' && selectedPhoto.titleHa
                    ? selectedPhoto.titleHa
                    : selectedPhoto.title
                }
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={() => setSelectedPhotoIndex(null)}
                aria-label={t.closeLabel}
                className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#071224]/80 text-white backdrop-blur-xs transition-colors hover:bg-[#C89524] hover:text-[#071224]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPhotoIndex(
                        (selectedPhotoIndex - 1 + gallery.length) % gallery.length
                      )
                    }
                    aria-label="Previous photograph"
                    className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#071224]/80 text-white backdrop-blur-xs transition-colors hover:bg-[#C89524] hover:text-[#071224]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedPhotoIndex((selectedPhotoIndex + 1) % gallery.length)
                    }
                    aria-label="Next photograph"
                    className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#071224]/80 text-white backdrop-blur-xs transition-colors hover:bg-[#C89524] hover:text-[#071224]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-xs text-[#DFB44A]">
                  {selectedPhoto.location} ·{' '}
                  {formatDeadlineDate(selectedPhoto.date, lang)}
                </p>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {String(selectedPhotoIndex + 1).padStart(2, '0')} /{' '}
                  {String(gallery.length).padStart(2, '0')}
                </span>
              </div>
              <h3
                id="gallery-lightbox-title"
                className="mt-1.5 font-display text-xl font-bold text-white"
              >
                {lang === 'ha' && selectedPhoto.titleHa
                  ? selectedPhoto.titleHa
                  : selectedPhoto.title}
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                {lang === 'ha' && selectedPhoto.captionHa
                  ? selectedPhoto.captionHa
                  : selectedPhoto.caption}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}
