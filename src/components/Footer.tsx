import { Clock, MapPin, Phone } from 'lucide-react';
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  TIKTOK_HANDLE,
  TIKTOK_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
  WORKSHOP_ADDRESS,
} from '../data/catalog';
import { PageId } from '../types/navigation';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-[#041D3D] via-[#063168] to-[#0B519F] text-slate-100">
      {/* Ombak air mengalir di tepi atas footer */}
      <div className="pointer-events-none relative h-10 w-full overflow-hidden bg-[#F4FAFF] leading-none sm:h-14">
        <svg
          viewBox="0 0 2880 80"
          preserveAspectRatio="none"
          className="animate-wave-slow absolute bottom-0 left-0 h-full w-[200%]"
          aria-hidden="true"
        >
          <path
            d="M0,34 C360,6 1080,62 1440,34 C1800,6 2520,62 2880,34 L2880,80 L0,80 Z"
            fill="#0EA5E9"
            fillOpacity="0.28"
          />
        </svg>
        <svg
          viewBox="0 0 2880 80"
          preserveAspectRatio="none"
          className="animate-wave-medium absolute bottom-0 left-0 h-full w-[200%]"
          aria-hidden="true"
        >
          <path
            d="M0,48 C360,68 1080,26 1440,48 C1800,68 2520,26 2880,48 L2880,80 L0,80 Z"
            fill="#062B5C"
          />
        </svg>
      </div>

      <div className="safe-px safe-pb relative z-10 mx-auto max-w-7xl pb-12 pt-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/logo_17bc287d.jpeg"
                alt="Logo Kavana Kolam Terpal"
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-full object-cover bg-white ring-2 ring-[#38BDF8]/40 shrink-0 transition-transform duration-200 hover:scale-105"
              />
              <div className="font-title text-lg font-extrabold tracking-tight text-white">
                Kavana Terpal
              </div>
            </div>
            <p className="mt-3 max-w-sm font-sans text-sm font-normal leading-relaxed text-slate-300">
              Pusat produksi kolam terpal bulat, kotak, rangka besi wiremesh, dan terpal lembaran
              kualitas budidaya di Polokarto, Kabupaten Sukoharjo.
            </p>
          </div>

          <div className="space-y-2.5 font-sans text-sm font-normal text-slate-300">
            <div className="font-display font-bold text-white">Workshop Kavana Terpal</div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              <span>{WORKSHOP_ADDRESS}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              <span>Buka Senin – Sabtu, 08.00 – 17.00 WIB</span>
            </div>
          </div>

          <div className="space-y-2.5 font-sans text-sm font-normal text-slate-300">
            <div className="font-display font-bold text-white">
              Menu Halaman, Kontak &amp; Media Sosial
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
              <a
                href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                  'Halo Kavana Terpal, saya ingin konsultasi mengenai kolam terpal.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-display font-semibold tabular-nums text-white transition-all duration-150 hover:text-[#38BDF8] hover:translate-x-0.5 active:scale-95"
              >
                {WHATSAPP_DISPLAY}
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-all duration-150 hover:text-[#38BDF8] hover:-translate-y-0.5 active:scale-95"
              >
                <span>IG:</span>
                <span className="font-display font-medium text-white">{INSTAGRAM_HANDLE}</span>
              </a>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-all duration-150 hover:text-[#38BDF8] hover:-translate-y-0.5 active:scale-95"
              >
                <span>TikTok:</span>
                <span className="font-display font-medium text-white">{TIKTOK_HANDLE}</span>
              </a>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
              {(
                [
                  { id: 'beranda', label: 'Beranda' },
                  { id: 'produk', label: 'Produk' },
                  { id: 'kalkulator', label: 'Kalkulator' },
                  { id: 'artikel', label: 'Artikel' },
                  { id: 'tentang', label: 'Tentang Kami' },
                  { id: 'galeri', label: 'Galeri' },
                  { id: 'kontak', label: 'Kontak' },
                  { id: 'admin', label: 'Rekap Admin' },
                ] as { id: PageId; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="font-display text-sm font-medium text-slate-300 transition-all duration-150 hover:text-[#38BDF8] hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-sans font-normal">
            © {new Date().getFullYear()} Kavana Terpal – Kolam Terpal Sukoharjo &amp; Solo Raya.
          </span>
          <span className="font-editorial text-base tracking-[0.01em] text-[#BAE6FD]">
            Melayani eceran, grosir kelompok tani, dan proyek budidaya.
          </span>
        </div>
      </div>
    </footer>
  );
}

