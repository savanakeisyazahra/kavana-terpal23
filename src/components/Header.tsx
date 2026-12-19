import { Menu, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WHATSAPP_NUMBER } from '../data/catalog';
import { PageId } from '../types/navigation';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'produk', label: 'Produk' },
  { id: 'artikel', label: 'Artikel' },
  { id: 'tentang', label: 'Tentang Kami' },
  { id: 'galeri', label: 'Galeri' },
  { id: 'kontak', label: 'Kontak' },
];

export function Header({ activePage, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    const onResizeOrRotate = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResizeOrRotate, { passive: true });
    window.addEventListener('orientationchange', onResizeOrRotate, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResizeOrRotate);
      window.removeEventListener('orientationchange', onResizeOrRotate);
    };
  }, []);

  const isTransparentHeroHeader = activePage === 'beranda' && !scrolled && !mobileOpen;

  const handleNavClick = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header
      className={`${
        activePage === 'beranda' ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } safe-pt z-40 transition-all duration-300 ${
        isTransparentHeroHeader
          ? 'border-b border-transparent bg-transparent'
          : 'border-b border-[#7CC4FA]/50 bg-gradient-to-r from-[#EBF5FF]/92 via-[#DCF0FF]/92 to-[#E8F6FF]/92 backdrop-blur-md shadow-sm shadow-[#094382]/5'
      }`}
    >
      <div className="header-bar-responsive safe-px mx-auto flex max-w-7xl items-center justify-between gap-3 py-3 sm:gap-5 sm:py-3.5 lg:gap-8">
        {/* Zone 1: Brand Emblem + Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('beranda')}
          className="group flex items-center gap-2 sm:gap-3 text-[#062A56] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#094382] rounded-sm transition-transform duration-150 active:scale-95"
        >
          <img
            src="/assets/aistudio/logo_17bc287d.jpeg"
            alt="Logo Kavana Kolam Terpal"
            referrerPolicy="no-referrer"
            className="h-9 w-9 sm:h-11 sm:w-11 rounded-full object-cover bg-white ring-2 ring-[#7CC4FA]/70 shadow-xs shrink-0 transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-title text-base sm:text-xl font-extrabold tracking-tight text-[#062A56] transition-colors duration-200 group-hover:text-[#0284C7]">
            Kavana Terpal
          </span>
        </button>

        {/* Zone 2: Clean page switcher links adapted for tablet & desktop */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-4 lg:gap-7 font-display text-[13px] lg:text-sm font-medium tracking-[0.01em] text-[#062A56]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activePage === item.id ||
              (item.id === 'produk' && activePage === 'kalkulator');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`nav-water-link py-1.5 font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-[#094382]' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Chat WhatsApp) */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              'Halo Kavana Terpal, saya ingin konsultasi dan pesan kolam terpal.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-water inline-flex min-h-10 items-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-3.5 sm:px-5 py-2 font-display text-xs sm:text-sm font-semibold text-white shadow-sm shadow-[#094382]/25 hover:shadow-md hover:shadow-[#0284C7]/30 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#094382] focus-visible:ring-offset-2"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Chat WhatsApp</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#96C3F0] bg-white/90 text-[#062A56] hover:bg-white md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="safe-px max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-[#B8D6F5] bg-white py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {[
              { id: 'beranda' as PageId, label: 'Beranda' },
              { id: 'produk' as PageId, label: 'Produk & Katalog' },
              { id: 'kalkulator' as PageId, label: 'Kalkulator Ukuran' },
              { id: 'artikel' as PageId, label: 'Artikel & Panduan' },
              { id: 'tentang' as PageId, label: 'Tentang Kami' },
              { id: 'galeri' as PageId, label: 'Galeri' },
              { id: 'kontak' as PageId, label: 'Kontak' },
            ].map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex min-h-11 w-full items-center rounded-md px-3 text-left font-display text-sm font-medium tracking-[0.01em] cursor-pointer ${
                    isActive
                      ? 'bg-[#DCEEFF] text-[#094382]'
                      : 'text-[#062A56] hover:bg-[#E6F1FD]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
