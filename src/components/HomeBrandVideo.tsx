import {
  ArrowRight,
  Calculator,
  MapPin,
  Maximize2,
  MessageCircle,
  Minimize2,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { WHATSAPP_URL } from '../data/catalog';
import { PageId } from '../types/navigation';
import {
  COMMERCIAL_DURATION_MS,
  CommercialDirector,
  NARRATION_SEGMENTS,
} from './three/commercialDirector';

function formatTimecode(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function pickIndonesianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('id') && /google/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
    null
  );
}

interface HomeBrandVideoProps {
  onNavigate: (page: PageId) => void;
  variant?: 'beranda' | 'produk';
}

export function HomeBrandVideo({ onNavigate, variant = 'beranda' }: HomeBrandVideoProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [isPlaying, setIsPlaying] = useState(!shouldReduceMotion);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState(0);
  const [displayTimeMs, setDisplayTimeMs] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isTheaterExpanded, setIsTheaterExpanded] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const directorRef = useRef<CommercialDirector | null>(null);
  const timelineFillRef = useRef<HTMLDivElement | null>(null);
  const activeSegmentIdxRef = useRef(0);
  const lastSpokenIdxRef = useRef(-1);

  // Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const waterGainRef = useRef<GainNode | null>(null);
  const soundEnabledRef = useRef(false);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Preload browser speech voices list
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.getVoices();
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    lastSpokenIdxRef.current = -1;
  }, []);

  const speakSegment = useCallback((segIdx: number, forceSpeak = false) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!soundEnabledRef.current || !isPlayingRef.current) return;
    if (!forceSpeak && lastSpokenIdxRef.current === segIdx) return;

    const seg = NARRATION_SEGMENTS[segIdx];
    if (!seg) return;

    lastSpokenIdxRef.current = segIdx;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(seg.narrationText);
    utterance.lang = 'id-ID';
    utterance.rate = 1.06;
    utterance.pitch = 1.02;
    utterance.volume = 1.0;

    const idVoice = pickIndonesianVoice();
    if (idVoice) {
      utterance.voice = idVoice;
    }

    window.speechSynthesis.speak(utterance);
  }, []);

  const startOrResumeAmbientAudio = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        const ctx = new AudioCtx();
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.963 * b1 + white * 0.2965164;
          b2 = 0.57 * b2 + white * 1.0526913;
          output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 460;

        const gain = ctx.createGain();
        gain.gain.value = isPlayingRef.current ? 0.032 : 0.0;

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        whiteNoise.start();

        audioCtxRef.current = ctx;
        waterGainRef.current = gain;
      } else {
        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }
        if (waterGainRef.current) {
          waterGainRef.current.gain.setTargetAtTime(
            isPlayingRef.current ? 0.032 : 0,
            audioCtxRef.current.currentTime,
            0.2
          );
        }
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  const toggleSound = () => {
    if (!soundEnabled) {
      soundEnabledRef.current = true;
      setSoundEnabled(true);
      startOrResumeAmbientAudio();
      if (isPlayingRef.current) {
        speakSegment(activeSegmentIdxRef.current, true);
      }
    } else {
      soundEnabledRef.current = false;
      setSoundEnabled(false);
      stopSpeech();
      if (waterGainRef.current && audioCtxRef.current) {
        waterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.15);
      }
    }
  };

  const enableSoundAndPlayIfPaused = () => {
    if (!soundEnabled) {
      soundEnabledRef.current = true;
      setSoundEnabled(true);
      startOrResumeAmbientAudio();
    }
    if (!isPlaying) {
      isPlayingRef.current = true;
      setIsPlaying(true);
    }
    speakSegment(activeSegmentIdxRef.current, true);
  };

  useEffect(() => {
    if (audioCtxRef.current && waterGainRef.current) {
      waterGainRef.current.gain.setTargetAtTime(
        soundEnabled && isPlaying ? 0.032 : 0,
        audioCtxRef.current.currentTime,
        0.2
      );
    }
    if (!isPlaying || !soundEnabled) {
      stopSpeech();
    }
  }, [isPlaying, soundEnabled, stopSpeech]);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, [stopSpeech]);

  // Mount Three.js continuous single-take video engine
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const director = new CommercialDirector(
      mountEl,
      {
        onFrameUpdate: (timeMs, segIdx) => {
          if (timelineFillRef.current) {
            const ratio = Math.max(0, Math.min(1, timeMs / COMMERCIAL_DURATION_MS));
            timelineFillRef.current.style.transform = `scaleX(${ratio})`;
          }

          if (segIdx !== activeSegmentIdxRef.current) {
            activeSegmentIdxRef.current = segIdx;
            setActiveSegmentIdx(segIdx);
            if (soundEnabledRef.current && isPlayingRef.current) {
              speakSegment(segIdx, true);
            }
          }

          const roundedSec = Math.floor(timeMs / 1000) * 1000;
          setDisplayTimeMs((prev) => (prev === roundedSec ? prev : roundedSec));
        },
        onWebGLUnavailable: () => {
          setWebglUnavailable(true);
        },
      },
      !shouldReduceMotion,
      shouldReduceMotion
    );

    directorRef.current = director;

    return () => {
      director.dispose();
      directorRef.current = null;
    };
  }, [shouldReduceMotion, speakSegment]);

  useEffect(() => {
    directorRef.current?.setPlaying(isPlaying);
  }, [isPlaying]);

  const seekToMs = (targetMs: number) => {
    const clamped = Math.max(0, Math.min(COMMERCIAL_DURATION_MS - 10, targetMs));
    directorRef.current?.seekToMs(clamped);
    if (soundEnabledRef.current && isPlayingRef.current) {
      window.setTimeout(() => {
        speakSegment(activeSegmentIdxRef.current, true);
      }, 60);
    }
  };

  const handleScrubClick = (clientX: number, rect: DOMRect) => {
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seekToMs(ratio * COMMERCIAL_DURATION_MS);
  };

  const handlePlayPause = () => {
    const next = !isPlaying;
    isPlayingRef.current = next;
    setIsPlaying(next);
    if (next && soundEnabledRef.current) {
      startOrResumeAmbientAudio();
      speakSegment(activeSegmentIdxRef.current, true);
    } else if (!next) {
      stopSpeech();
    }
  };

  const currentSegment = NARRATION_SEGMENTS[activeSegmentIdx];
  const progressRatio = displayTimeMs / COMMERCIAL_DURATION_MS;
  const introBrandOpacity =
    displayTimeMs < 4600
      ? Math.max(0, Math.min(1, (displayTimeMs - 1100) / 800)) *
        (displayTimeMs > 3800 ? Math.max(0, 1 - (displayTimeMs - 3800) / 800) : 1)
      : 0;
  const outroBrandOpacity =
    displayTimeMs > 29600
      ? Math.max(0, Math.min(1, (displayTimeMs - 29600) / 1100))
      : 0;

  return (
    <section
      id={variant === 'beranda' ? 'video-profil' : 'video-produk-utama'}
      className={
        variant === 'beranda'
          ? 'relative overflow-hidden border-t border-[#BAE6FD] bg-gradient-to-b from-white via-[#F1F8FF] to-white py-14 sm:py-16'
          : 'mt-14 border-t border-[#BAE6FD] pt-12'
      }
    >
      <div
        className={
          variant === 'beranda'
            ? `relative z-10 mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
                isTheaterExpanded ? 'max-w-7xl' : 'max-w-6xl'
              }`
            : `mx-auto transition-all duration-300 ${isTheaterExpanded ? 'max-w-full' : 'max-w-6xl'}`
        }
      >
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            <p className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl cursor-default">
              {variant === 'beranda'
                ? 'Video Profil Utuh & Narasi Suara · Kavana Terpal'
                : 'Video Demo & Proses Lengkap · Kavana Terpal'}
            </p>
            <h2 className="water-title-flow mt-1 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl cursor-default">
              {variant === 'beranda'
                ? 'Satu Tayangan Utuh Dari Bahan Hingga Kolam Siap Panen'
                : 'Video Utuh Proses Perakitan, Bahan & Kualitas Air Kolam'}
            </h2>
          </div>

          <p className="copy-water-hover max-w-md font-sans text-sm font-normal leading-relaxed text-slate-600">
            Video satu alur utuh tanpa potongan yang dilengkapi suara penjelasan resmi di setiap
            tahap pembuatan kolam terpal.
          </p>
        </motion.div>

        {/* Bingkai Pemutar Video 3D Satu Alur Utuh 16:9 */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 overflow-hidden rounded-2xl border border-[#7CC4FA]/80 bg-[#EEF6FF] text-white shadow-[0_24px_48px_-18px_rgba(9,67,130,0.34)]"
        >
          {/* Layar WebGL Studio 16:9 */}
          <div className="relative aspect-video w-full overflow-hidden bg-[#EEF6FF]">
            {webglUnavailable ? (
              <img
                src="/src/assets/images/hero_kolam_outdoor_biru_1796188822116.jpg"
                alt="Kolam Terpal Bulat Biru Kavana Terpal"
                referrerPolicy="no-referrer"
                className="block h-full w-full object-cover"
              />
            ) : (
              <div
                ref={canvasMountRef}
                onClick={handlePlayPause}
                aria-label="Pemutar video utuh Kavana Terpal"
                className="h-full w-full cursor-pointer"
              />
            )}

            {/* Identitas Pembuka KAVANA (0 - 4.6 detik) */}
            {introBrandOpacity > 0.02 && (
              <div
                style={{ opacity: introBrandOpacity }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 transition-opacity duration-500 ease-out"
              >
                <div className="flex flex-col items-center rounded-2xl border border-[#BAE6FD] bg-white/95 px-7 py-5 text-center shadow-[0_18px_42px_-12px_rgba(6,42,86,0.28)] sm:px-10 sm:py-6">
                  <img
                    src="/assets/aistudio/logo_17bc287d.jpeg"
                    alt="Logo KAVANA Terpal"
                    className="h-14 w-14 rounded-xl border border-[#BAE6FD] object-cover shadow-xs sm:h-16 sm:w-16"
                  />
                  <span className="mt-3 font-display text-2xl font-extrabold tracking-[0.16em] text-[#062A56] sm:text-3xl">
                    KAVANA
                  </span>
                  <span className="mt-1 font-sans text-xs font-semibold uppercase tracking-[0.22em] text-[#0284C7] sm:text-sm">
                    Tarpaulin Fish Ponds · Sukoharjo
                  </span>
                </div>
              </div>
            )}

            {/* Identitas Penutup & Kontak KAVANA di Ruang Kanan Bersih */}
            {outroBrandOpacity > 0.02 && (
              <div
                style={{ opacity: outroBrandOpacity }}
                className="pointer-events-none absolute inset-y-0 right-0 flex w-full items-center justify-end p-5 sm:w-[48%] sm:p-8 lg:p-10 transition-opacity duration-500 ease-out"
              >
                <div className="pointer-events-auto w-full max-w-sm rounded-2xl border border-[#BAE6FD] bg-white/96 p-5 text-[#062A56] shadow-[0_20px_48px_-14px_rgba(6,42,86,0.26)] sm:p-6">
                  <div className="flex items-center gap-3.5">
                    <img
                      src="/assets/aistudio/logo_17bc287d.jpeg"
                      alt="Logo KAVANA Terpal"
                      className="h-12 w-12 shrink-0 rounded-xl border border-[#BAE6FD] object-cover"
                    />
                    <div>
                      <div className="font-display text-lg font-extrabold tracking-[0.1em] text-[#062A56] sm:text-xl">
                        KAVANA TERPAL
                      </div>
                      <div className="font-sans text-xs font-medium text-[#0284C7]">
                        Kolam Terpal Orchid &amp; Rangka Wiremesh
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-[#E2EEF9] pt-3.5 font-sans text-xs text-slate-700">
                    <div className="flex items-center gap-2 font-semibold text-[#062A56]">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                      <span className="tabular-nums">+62 831-9528-9724 (WhatsApp Resmi)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284C7]"
                        aria-hidden="true"
                      />
                      <span>
                        Desa Blimbing RT 02 RW 05, Kec. Polokarto, Kab. Sukoharjo, Jawa Tengah
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#094382] px-4 py-1.5 font-display text-xs font-semibold text-white hover:bg-[#0284C7] transition-colors"
                    >
                      <span>Konsultasi WA</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    {variant === 'beranda' && (
                      <button
                        type="button"
                        onClick={() => onNavigate('produk')}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-1.5 font-display text-xs font-semibold text-[#062A56] hover:bg-[#E0F2FE] transition-colors cursor-pointer"
                      >
                        <span>Katalog</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Ajakan Singkat Aktifkan Narasi Suara di Pojok Kiri Bawah bila Belum Aktif */}
            {!soundEnabled && (
              <button
                type="button"
                onClick={enableSoundAndPlayIfPaused}
                className="absolute bottom-4 left-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-[#BAE6FD] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] shadow-md hover:bg-[#E0F2FE] transition-colors cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Putar dengan Suara Penjelasan</span>
              </button>
            )}
          </div>

          {/* Bilah Kontrol Pemutar Video Utuh */}
          <div className="border-t border-white/15 bg-gradient-to-r from-[#041D3D] via-[#062E60] to-[#083B7A] px-4 py-3.5 sm:px-6">
            {/* Garis Waktu Kontinu Tanpa Pembatas Adegan */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Garis waktu video utuh Kavana Terpal"
              aria-valuemin={0}
              aria-valuemax={COMMERCIAL_DURATION_MS / 1000}
              aria-valuenow={Math.round(displayTimeMs / 1000)}
              onClick={(e) => handleScrubClick(e.clientX, e.currentTarget.getBoundingClientRect())}
              onKeyDown={(e) => {
                const cur = directorRef.current?.getCurrentMs() ?? 0;
                if (e.key === 'ArrowRight') seekToMs(cur + 2500);
                if (e.key === 'ArrowLeft') seekToMs(cur - 2500);
                if (e.key === ' ') {
                  e.preventDefault();
                  handlePlayPause();
                }
              }}
              className="group relative flex h-5 cursor-pointer items-center"
            >
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  ref={timelineFillRef}
                  style={{ transform: `scaleX(${progressRatio})` }}
                  className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#38BDF8] via-[#7DD3FC] to-[#FFFFFF]"
                />
              </div>
            </div>

            {/* Tombol Kontrol Pemutaran */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayPause}
                  aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
                  className="btn-water inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#0284C7] px-4 py-1.5 font-display text-xs font-semibold text-white hover:bg-[#0EA5E9] whitespace-nowrap cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Jeda</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Putar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    isPlayingRef.current = true;
                    setIsPlaying(true);
                    seekToMs(0);
                    if (soundEnabledRef.current) {
                      speakSegment(0, true);
                    }
                  }}
                  aria-label="Ulangi dari awal"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/10 px-3.5 font-display text-xs font-medium text-sky-100 hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ulangi</span>
                </button>

                <span className="ml-1 font-mono text-xs font-semibold tabular-nums text-[#BAE6FD]">
                  {formatTimecode(displayTimeMs)} / {formatTimecode(COMMERCIAL_DURATION_MS)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={soundEnabled ? 'Matikan suara narasi' : 'Aktifkan suara narasi'}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-display text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    soundEnabled
                      ? 'border-[#38BDF8] bg-[#0284C7]/50 text-white'
                      : 'border-white/25 bg-white/10 text-sky-100 hover:bg-white/20'
                  }`}
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                      <span>Suara Narasi Aktif</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-sky-200" aria-hidden="true" />
                      <span>Aktifkan Suara Narasi</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsTheaterExpanded((v) => !v)}
                  aria-label={isTheaterExpanded ? 'Ukuran normal' : 'Perbesar layar teater'}
                  className="hidden lg:inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-display text-xs font-semibold text-sky-100 hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isTheaterExpanded ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                      <span>Ukuran Normal</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                      <span>Mode Teater</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Teks Narasi Suara Langsung di Bawah Pemutar Video */}
          <div className="border-t border-white/15 bg-gradient-to-b from-[#062A56] to-[#083873] px-5 py-5 sm:px-8 sm:py-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 font-sans text-xs font-medium text-[#7DD3FC]">
                  <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="font-display font-bold uppercase tracking-wider">
                    Narasi Proses · {currentSegment.label}
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-base font-medium leading-relaxed text-white sm:text-lg">
                  &ldquo;{currentSegment.narrationText}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {variant === 'beranda' ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('produk')}
                    className="btn-water group inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-white px-5 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#E0F2FE] whitespace-nowrap cursor-pointer"
                  >
                    <span>Lihat Produk</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                ) : (
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-water inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-white px-5 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#E0F2FE] whitespace-nowrap cursor-pointer"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>Konsultasi via WhatsApp</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('kalkulator')}
                  className="btn-water inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-5 py-2 font-display text-xs font-semibold text-white hover:bg-white/20 whitespace-nowrap cursor-pointer"
                >
                  <Calculator className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
                  <span>Hitung Harga</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
