import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ListChecks,
  MessageCircle,
  Search,
  ShoppingBag,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARTICLES, Article, ArticleCategory } from '../data/articles';
import { WHATSAPP_URL } from '../data/catalog';
import { PageId } from '../types/navigation';

interface ArticlesPageProps {
  onNavigate: (page: PageId) => void;
}

const ARTICLE_CATEGORIES: ArticleCategory[] = [
  'Semua',
  'Bahan & Ketebalan',
  'Ukuran & Persiapan',
  'Perawatan & Pemasangan',
];

export function ArticlesPage({ onNavigate }: ArticlesPageProps) {
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const activeArticle: Article | null = useMemo(
    () => ARTICLES.find((a) => a.id === selectedArticleId) ?? null,
    [selectedArticleId]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARTICLES.filter((art) => {
      const catMatch = selectedCategory === 'Semua' || art.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  // Reading progress indicator bar on article reader view
  useEffect(() => {
    if (!activeArticle) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollMax = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / scrollMax));
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${ratio})`;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeArticle]);

  const openArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (activeArticle) {
    const currentIndex = ARTICLES.findIndex((a) => a.id === activeArticle.id);
    const prevArticle = currentIndex > 0 ? ARTICLES[currentIndex - 1] : null;
    const nextArticle = currentIndex < ARTICLES.length - 1 ? ARTICLES[currentIndex + 1] : null;
    const otherArticles = ARTICLES.filter((a) => a.id !== activeArticle.id);

    return (
      <article className="bg-water-surface pb-16">
        {/* Reading depth progress bar */}
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-0 z-50 h-1 bg-[#BAE6FD]/40 pointer-events-none"
        >
          <div
            ref={progressFillRef}
            style={{ transform: 'scaleX(0)' }}
            className="h-full w-full origin-left bg-gradient-to-r from-[#094382] via-[#0284C7] to-[#38BDF8]"
          />
        </div>

        <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8">
          {/* Top Reader Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#BAE6FD] pb-5">
            <button
              type="button"
              onClick={() => {
                setSelectedArticleId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="btn-water inline-flex min-h-10 items-center gap-2 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>Kembali ke Daftar Artikel</span>
            </button>

            <div className="flex flex-wrap items-center gap-2 font-sans text-xs font-medium text-slate-600 tabular-nums">
              <span className="font-display font-bold text-[#094382]">
                Artikel {activeArticle.indexLabel} / 0{ARTICLES.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeArticle.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeArticle.readTime}</span>
            </div>
          </div>

          {/* Editorial Masthead & Hero Figure */}
          <header className="mx-auto mt-8 max-w-4xl">
            <div className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
              {activeArticle.publishedLabel}
            </div>
            <h1
              className="water-title-flow mt-2 text-3xl font-extrabold leading-[1.15] tracking-[-0.02em] sm:text-4xl lg:text-[2.65rem]"
              style={{ textWrap: 'balance' }}
            >
              {activeArticle.title}
            </h1>
            <p className="mt-3 font-sans text-base font-normal leading-relaxed text-slate-700 sm:text-lg">
              {activeArticle.excerpt}
            </p>

            <figure className="mt-7">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#96C3F0] bg-[#E8F2FC] shadow-sm">
                {!failedImages[activeArticle.id] ? (
                  <img
                    src={activeArticle.image}
                    alt={activeArticle.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [activeArticle.id]: true }))
                    }
                    className="h-full w-full object-cover contrast-[1.04] saturate-[1.08]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-center font-display text-lg font-semibold text-[#062A56]">
                    {activeArticle.shortTitle}
                  </div>
                )}
              </div>
              <figcaption className="mt-2.5 font-editorial text-sm italic text-slate-600">
                {activeArticle.imageCaption}
              </figcaption>
            </figure>
          </header>

          {/* Asymmetric 2-Column Reading Canvas (8 Main Body / 4 Sticky Margin Rail) */}
          <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Main Reading Column */}
            <div className="lg:col-span-8">
              <div className="max-w-prose space-y-6 font-sans text-[1.025rem] font-normal leading-[1.82] text-slate-800">
                {activeArticle.introParagraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-editorial first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.88] first-letter:text-[#094382]'
                        : undefined
                    }
                  >
                    {para}
                  </p>
                ))}

                {/* Numbered Sections */}
                <div className="space-y-8 border-t border-[#CBE3FA] pt-7">
                  {activeArticle.sections.map((section) => (
                    <section key={section.id} id={section.id} className="scroll-mt-24">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-sm font-bold tabular-nums text-[#0284C7]">
                          0{section.number}.
                        </span>
                        <h2 className="water-heading-sharp font-display text-xl font-bold tracking-tight sm:text-2xl">
                          {section.title}
                        </h2>
                      </div>

                      <div className="mt-2.5 space-y-3">
                        {section.paragraphs.map((p, pIdx) => (
                          <p key={pIdx}>{p}</p>
                        ))}

                        {section.subItems && (
                          <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            {section.subItems.map((sub) => (
                              <div
                                key={sub.subtitle}
                                className="rounded-xl border border-[#BAE6FD] bg-white p-4 shadow-xs"
                              >
                                <h3 className="font-display text-base font-bold text-[#062A56]">
                                  {sub.subtitle}
                                </h3>
                                <p className="mt-1.5 font-sans text-sm leading-relaxed text-slate-700">
                                  {sub.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {section.bullets && (
                          <ul className="mt-2 grid grid-cols-1 gap-2 rounded-xl border border-[#CBE3FA] bg-white/90 p-4 sm:grid-cols-2">
                            {section.bullets.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-center gap-2 font-sans text-sm font-medium text-[#062A56]"
                              >
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0 text-[#0284C7]"
                                  aria-hidden="true"
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {section.afterNote && (
                          <p className="font-sans text-sm italic text-slate-600">
                            {section.afterNote}
                          </p>
                        )}
                      </div>
                    </section>
                  ))}
                </div>

                {/* Extra Checklist / Mistakes Block */}
                {activeArticle.extraBlock && (
                  <div
                    className={`rounded-2xl border p-6 ${
                      activeArticle.extraBlock.variant === 'warning'
                        ? 'border-amber-200 bg-amber-50/70'
                        : 'border-[#96C3F0] bg-[#F5FAFF]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {activeArticle.extraBlock.variant === 'warning' ? (
                        <AlertTriangle
                          className="h-5 w-5 shrink-0 text-amber-700"
                          aria-hidden="true"
                        />
                      ) : (
                        <ListChecks
                          className="h-5 w-5 shrink-0 text-[#094382]"
                          aria-hidden="true"
                        />
                      )}
                      <h2 className="font-display text-lg font-bold text-[#062A56]">
                        {activeArticle.extraBlock.title}
                      </h2>
                    </div>

                    {activeArticle.extraBlock.intro && (
                      <p className="mt-2 font-sans text-sm text-slate-700">
                        {activeArticle.extraBlock.intro}
                      </p>
                    )}

                    <ul className="mt-3.5 space-y-2">
                      {activeArticle.extraBlock.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 font-sans text-sm leading-relaxed text-[#062A56]"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                              activeArticle.extraBlock?.variant === 'warning'
                                ? 'bg-amber-700'
                                : 'bg-[#0284C7]'
                            }`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Kesimpulan & Editorial Pull Quote */}
                <div className="border-y border-[#96C3F0] py-6 space-y-3">
                  <div className="font-display text-xs font-bold uppercase tracking-widest text-[#0284C7]">
                    Kesimpulan
                  </div>
                  {activeArticle.conclusionParagraphs.map((para, idx) => (
                    <p key={idx} className="font-sans text-base leading-relaxed text-slate-800">
                      {para}
                    </p>
                  ))}
                  <p className="pt-2 font-editorial text-xl italic leading-snug text-[#094382] sm:text-2xl">
                    “{activeArticle.ctaLine}”
                  </p>
                </div>

                {/* Next / Prev Article Navigation */}
                <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                  {prevArticle ? (
                    <button
                      type="button"
                      onClick={() => openArticle(prevArticle.id)}
                      className="group flex flex-col rounded-xl border border-[#BAE6FD] bg-white p-4 text-left hover:border-[#0284C7] hover:bg-[#F5FAFF] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1 font-display text-xs font-semibold text-[#0284C7]">
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Artikel Sebelumnya</span>
                      </span>
                      <span className="mt-1 font-display text-sm font-bold text-[#062A56] group-hover:text-[#094382]">
                        {prevArticle.shortTitle}
                      </span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextArticle && (
                    <button
                      type="button"
                      onClick={() => openArticle(nextArticle.id)}
                      className="group flex flex-col items-end rounded-xl border border-[#BAE6FD] bg-white p-4 text-right hover:border-[#0284C7] hover:bg-[#F5FAFF] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1 font-display text-xs font-semibold text-[#0284C7]">
                        <span>Artikel Berikutnya</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="mt-1 font-display text-sm font-bold text-[#062A56] group-hover:text-[#094382]">
                        {nextArticle.shortTitle}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Margin Sidebar Rail */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-5">
                {/* Daftar Isi Artikel */}
                <div className="rounded-2xl border border-[#B8D6F5] bg-white p-5 shadow-xs">
                  <div className="font-display text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                    Daftar Isi Artikel
                  </div>
                  <nav aria-label="Daftar isi artikel" className="mt-3 space-y-1.5">
                    {activeArticle.sections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className="flex w-full items-baseline gap-2.5 rounded-lg px-2.5 py-1.5 text-left font-sans text-xs font-medium text-slate-700 hover:bg-[#EBF6FF] hover:text-[#094382] cursor-pointer"
                      >
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-[#0284C7]">
                          0{sec.number}
                        </span>
                        <span>{sec.title}</span>
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Layanan Terkait Kavana Collection */}
                <div className="rounded-2xl border border-[#7CC4FA] bg-gradient-to-br from-[#062A56] via-[#094382] to-[#0284C7] p-5 text-white shadow-sm">
                  <div className="font-display text-xs font-bold uppercase tracking-wider text-[#7DD3FC]">
                    Kavana Collection
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-white">
                    Siap Pilih Kolam Terpal yang Tepat?
                  </h3>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-sky-100/90">
                    Bandingkan bahan A8 hingga Orchid, hitung kebutuhan ukuran, atau konsultasi
                    langsung dengan tim workshop Sukoharjo.
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(activeArticle.recommendedAction.targetPage)}
                      className="btn-water inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#E0F2FE] cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                      <span>{activeArticle.recommendedAction.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('kalkulator')}
                      className="btn-water inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 font-display text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
                    >
                      <Calculator className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                      <span>Buka Kalkulator Harga</span>
                    </button>
                    <a
                      href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                        `Halo Kavana Collection, saya baru membaca artikel "${activeArticle.title}" dan ingin konsultasi pilihan kolam terpal.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-water inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 font-display text-xs font-semibold text-white hover:bg-white/20"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                      <span>Konsultasi via WhatsApp</span>
                    </a>
                  </div>
                </div>

                {/* Artikel Lainnya */}
                <div className="rounded-2xl border border-[#B8D6F5] bg-white p-5 shadow-xs">
                  <div className="font-display text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                    Artikel Lainnya
                  </div>
                  <div className="mt-3 divide-y divide-slate-100">
                    {otherArticles.map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => openArticle(art.id)}
                        className="group flex w-full items-start gap-3 py-2.5 text-left first:pt-0 last:pb-0 cursor-pointer"
                      >
                        <span className="font-mono text-xs font-bold tabular-nums text-[#0284C7]">
                          {art.indexLabel}
                        </span>
                        <span className="font-display text-xs font-semibold leading-snug text-[#062A56] group-hover:text-[#0284C7]">
                          {art.shortTitle}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>
    );
  }

  // Editorial Front-Page Index View
  const leadArticle = filteredArticles[0] ?? null;
  const secondaryArticles = filteredArticles.slice(1);

  return (
    <section className="bg-water-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default"
            >
              Artikel &amp; Panduan Budidaya · Kavana Collection
            </motion.p>
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="water-title-flow mt-1.5 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl cursor-default"
            >
              Panduan Lengkap Kolam Terpal &amp; Budidaya Ikan
            </motion.h1>
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="copy-water-hover mt-2 font-sans text-base font-normal leading-relaxed text-slate-700"
            >
              Kumpulan artikel terstruktur mengenai pemilihan bahan terpal A8 hingga Orchid,
              penentuan ukuran, perawatan rutin, keuntungan usaha, hingga panduan pemasangan pemula.
            </motion.p>
          </div>

          <div className="font-sans text-xs font-medium text-slate-600 tabular-nums shrink-0">
            5 Panduan Pilihan · Siap Dibaca Lengkap
          </div>
        </div>

        {/* Category Filter Tabs & Search */}
        <div className="mt-8 flex flex-col gap-3 border-y border-[#BAE6FD] py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {ARTICLE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-10 rounded-full px-4 py-1.5 font-display text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#094382] to-[#0284C7] text-white shadow-xs'
                      : 'border border-[#B8D6F5] bg-white text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari topik artikel..."
              aria-label="Cari topik artikel"
              className="min-h-10 w-full rounded-full border border-[#A8CEF5] bg-white pl-10 pr-4 font-sans text-sm text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
            />
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#BAE6FD] bg-white p-10 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-[#0284C7]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-[#062A56]">
              Artikel tidak ditemukan
            </h2>
            <p className="mt-1 font-sans text-sm text-slate-600">
              Coba hapus kata kunci pencarian atau pilih semua kategori artikel.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setSearchQuery('');
              }}
              className="btn-water mt-4 min-h-10 rounded-full bg-[#094382] px-5 py-2 font-display text-xs font-semibold text-white cursor-pointer"
            >
              Tampilkan Semua Artikel
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-10">
            {/* Tier 1: Lead Editorial Story */}
            {leadArticle && (
              <motion.article
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-2xl border border-[#BAE6FD] bg-white shadow-sm"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
                  <div className="aspect-[16/9] bg-[#E8F2FC] lg:col-span-7 lg:aspect-auto">
                    {!failedImages[leadArticle.id] ? (
                      <img
                        src={leadArticle.image}
                        alt={leadArticle.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [leadArticle.id]: true }))
                        }
                        className="h-full w-full object-cover contrast-[1.04] saturate-[1.08]"
                      />
                    ) : (
                      <div className="flex h-full min-h-[260px] items-center justify-center p-6 text-center font-display text-lg font-semibold text-[#062A56]">
                        {leadArticle.shortTitle}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-sans text-xs text-slate-600 tabular-nums">
                        <span className="font-mono font-bold text-[#0284C7]">
                          {leadArticle.indexLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#094382]">{leadArticle.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{leadArticle.readTime}</span>
                      </div>

                      <h2
                        className="water-heading-sharp mt-3 font-display text-2xl font-bold leading-snug tracking-tight"
                        style={{ textWrap: 'balance' }}
                      >
                        {leadArticle.title}
                      </h2>

                      <p className="copy-water-hover mt-3 font-sans text-sm leading-relaxed text-slate-600 sm:text-base">
                        {leadArticle.excerpt}
                      </p>

                      <p className="mt-3 font-editorial text-sm italic text-slate-500">
                        {leadArticle.imageCaption}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-sky-100 pt-5">
                      <button
                        type="button"
                        onClick={() => openArticle(leadArticle.id)}
                        className="btn-water group inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-2.5 font-display text-xs font-semibold text-white shadow-sm cursor-pointer"
                      >
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                        <span>Baca Artikel Lengkap</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            )}

            {/* Tier 2: Secondary Article Grid */}
            {secondaryArticles.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {secondaryArticles.map((art, idx) => (
                  <motion.article
                    key={art.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.42,
                      delay: shouldReduceMotion ? 0 : idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#BAE6FD] bg-white shadow-xs transition-colors hover:border-[#38BDF8] hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => openArticle(art.id)}
                      className="flex flex-1 flex-col text-left cursor-pointer"
                    >
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#E8F2FC]">
                        {!failedImages[art.id] ? (
                          <img
                            src={art.image}
                            alt={art.imageAlt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [art.id]: true }))
                            }
                            className="h-full w-full object-cover contrast-[1.04] saturate-[1.08] transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center p-6 text-center font-display text-base font-semibold text-[#062A56]">
                            {art.shortTitle}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-sans text-xs text-slate-600 tabular-nums">
                            <span className="font-mono font-bold text-[#0284C7]">
                              {art.indexLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#094382]">{art.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{art.readTime}</span>
                          </div>

                          <h2
                            className="water-heading-sharp mt-2 font-display text-xl font-bold leading-snug tracking-tight"
                            style={{ textWrap: 'balance' }}
                          >
                            {art.title}
                          </h2>

                          <p className="copy-water-hover mt-2 font-sans text-sm leading-relaxed text-slate-600">
                            {art.excerpt}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-sky-100 pt-4">
                          <span className="font-editorial text-xs italic text-slate-500">
                            {art.sections.length} pokok bahasan
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-[#094382] group-hover:text-[#0284C7]">
                            <span>Baca Selengkapnya</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </div>
                    </button>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
