'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Monitor, Smartphone, ZoomIn } from 'lucide-react';
import { ImageLightbox } from '@/components/ImageLightbox';
import type { ProjectImageLayout } from '@/types/portfolio';

export interface CarouselSlide {
  src: string;
  alt: string;
  label?: string;
  layout?: ProjectImageLayout;
}

interface ProjectCarouselProps {
  title: string;
  slides: CarouselSlide[];
}

function slideLayout(slide: CarouselSlide): ProjectImageLayout {
  return slide.layout ?? 'desktop';
}

export function ProjectCarousel({ title, slides }: ProjectCarouselProps) {
  const baseId = useId();
  const pointerStart = useRef<{ x: number; y: number; id: number } | null>(null);
  const didSwipe = useRef(false);
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const desktopSlides = useMemo(
    () => slides.filter((slide) => slideLayout(slide) === 'desktop'),
    [slides],
  );
  const mobileSlides = useMemo(
    () => slides.filter((slide) => slideLayout(slide) === 'mobile'),
    [slides],
  );
  const hasDesktop = desktopSlides.length > 0;
  const hasMobile = mobileSlides.length > 0;
  const hasBoth = hasDesktop && hasMobile;

  const [layout, setLayout] = useState<ProjectImageLayout>(hasDesktop ? 'desktop' : 'mobile');

  useEffect(() => {
    if (!hasBoth) return;
    if (window.matchMedia('(max-width: 767px)').matches) {
      setLayout('mobile');
    }
  }, [hasBoth]);

  const activeSlides = layout === 'mobile' && hasMobile ? mobileSlides : hasDesktop ? desktopSlides : mobileSlides;
  const count = activeSlides.length;
  const isPhone = layout === 'mobile' && hasMobile;
  const current = activeSlides[index] ?? activeSlides[0];

  const goTo = useCallback(
    (next: number) => {
      if (!count) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  const changeLayout = (nextLayout: ProjectImageLayout) => {
    if (nextLayout === layout) return;
    const label = current?.label;
    const nextSlides = nextLayout === 'mobile' ? mobileSlides : desktopSlides;
    const match = label ? nextSlides.findIndex((slide) => slide.label === label) : 0;
    setLayout(nextLayout);
    setIndex(match >= 0 ? match : 0);
  };

  if (!count || !current) return null;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerStart.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    didSwipe.current = true;
    if (dx < 0) next();
    else prev();
  };

  const openLightbox = () => {
    if (didSwipe.current) {
      didSwipe.current = false;
      return;
    }
    setLightboxOpen(true);
  };

  return (
    <div
      role="region"
      aria-roledescription="carrossel"
      aria-label={`Capturas de tela de ${title}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          e.stopPropagation();
          prev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          next();
        } else if (e.key === 'Home') {
          e.preventDefault();
          e.stopPropagation();
          goTo(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          e.stopPropagation();
          goTo(count - 1);
        } else if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
          e.preventDefault();
          setLightboxOpen(true);
        }
      }}
      className="relative outline-none focus-visible:ring-2 focus-visible:ring-sky-500/70 focus-visible:ring-inset touch-pan-y"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {hasBoth && (
        <div className="relative flex items-center justify-center px-12 sm:px-14 pt-3 pb-2 bg-[#0a0a0a]">
          <div
            role="group"
            aria-label="Ver capturas no computador ou no celular"
            className="inline-flex p-0.5 rounded-full border border-slate-700 bg-slate-900/90"
          >
            <button
              type="button"
              aria-pressed={layout === 'desktop'}
              onClick={() => changeLayout('desktop')}
              className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                layout === 'desktop' ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              Computador
            </button>
            <button
              type="button"
              aria-pressed={layout === 'mobile'}
              onClick={() => changeLayout('mobile')}
              className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                layout === 'mobile' ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              Celular
            </button>
          </div>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Ampliar captura"
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 min-h-11 px-2 rounded-full text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Ampliar</span>
          </button>
        </div>
      )}

      <div
        className={`group/slide relative w-full bg-slate-900/80 overflow-hidden cursor-zoom-in touch-pan-y ${
          isPhone ? 'aspect-[3/4] md:aspect-[3/2]' : 'aspect-[3/2]'
        }`}
        onPointerDown={(e) => {
          e.stopPropagation();
          onPointerDown(e);
        }}
        onPointerMove={(e) => e.stopPropagation()}
        onPointerUp={(e) => {
          e.stopPropagation();
          onPointerUp(e);
        }}
        onPointerCancel={(e) => {
          e.stopPropagation();
          pointerStart.current = null;
        }}
        onClick={openLightbox}
        title="Clique para ampliar"
      >
        {activeSlides.map((slide, i) => (
          <div
            key={slide.src}
            id={`${baseId}-slide-${i}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${count}${slide.label ? `: ${slide.label}` : ''}${
              isPhone ? ' (celular)' : hasBoth ? ' (computador)' : ''
            }`}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none ${
              i === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {isPhone ? (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-slate-900 to-black px-3 pt-3 pb-10 md:py-4 md:pb-10">
                <div className="relative h-full aspect-[390/844] rounded-[1.35rem] md:rounded-[1.6rem] bg-black p-[3px] shadow-[0_10px_30px_rgba(0,0,0,0.55)] ring-1 ring-white/15">
                  <div className="relative h-full w-full overflow-hidden rounded-[1.15rem] md:rounded-[1.35rem]">
                    <Image
                      src={slide.src}
                      alt={i === index ? slide.alt : ''}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 768px) 55vw, 22vw"
                      quality={75}
                      priority={i === 0}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <Image
                src={slide.src}
                alt={i === index ? slide.alt : ''}
                fill
                className="object-cover object-top"
                sizes="(max-width: 768px) 100vw, 50vw"
                quality={75}
                priority={i === 0}
              />
            )}
          </div>
        ))}

        {!isPhone && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />}

        {!isPhone && (
          <div className="pointer-events-none absolute top-2 left-2 z-10 flex items-center gap-1.5 rounded-full bg-black/55 text-white px-2 py-1 border border-white/10 opacity-90 md:opacity-0 md:group-hover/slide:opacity-100 transition-opacity">
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-[11px] font-medium">Ampliar</span>
          </div>
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Imagem anterior"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/55 text-white hover:bg-black/75 border border-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Próxima imagem"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/55 text-white hover:bg-black/75 border border-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-2 z-10 flex flex-col items-center gap-1.5 pointer-events-none">
          {current.label && (
            <p className="text-[11px] font-medium text-white/95 bg-black/45 px-2 py-0.5 rounded-md" aria-live="polite">
              {current.label}
              <span className="sr-only">{` (${index + 1} de ${count})`}</span>
            </p>
          )}
          <div className="flex items-center gap-1.5 pointer-events-auto" role="tablist" aria-label="Escolher captura">
            {activeSlides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Ir para ${slide.label ?? `imagem ${i + 1}`}`}
                aria-controls={`${baseId}-slide-${i}`}
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  i === index ? 'w-5 bg-sky-400' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {lightboxOpen && (
        <ImageLightbox
          title={title}
          slides={activeSlides}
          index={index}
          onIndexChange={setIndex}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
