'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useTranslation } from '../../stores/use-language-store';

const HERO_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_083109_283f3553-e28f-428b-a723-d639c617eb2b.mp4';
const FADE_DURATION_SECONDS = 0.5;
const RESTART_DELAY_MS = 100;

export function CinematicHero() {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animationFrameId = 0;
    let restartTimeoutId: ReturnType<typeof setTimeout> | undefined;

    const updateVideoOpacity = () => {
      const { currentTime, duration } = video;

      if (Number.isFinite(duration) && duration > 0) {
        const timeRemaining = duration - currentTime;
        let opacity = 1;

        if (currentTime < FADE_DURATION_SECONDS) {
          opacity = currentTime / FADE_DURATION_SECONDS;
        } else if (timeRemaining < FADE_DURATION_SECONDS) {
          opacity = Math.max(0, timeRemaining / FADE_DURATION_SECONDS);
        }

        video.style.opacity = String(Math.min(1, Math.max(0, opacity)));
      }

      animationFrameId = window.requestAnimationFrame(updateVideoOpacity);
    };

    const handleCanPlay = () => {
      if (reducedMotion.matches) {
        video.pause();
        video.style.opacity = '0';
        return;
      }

      void video.play().catch(() => {
        video.style.opacity = '0';
      });
    };

    const handleEnded = () => {
      video.style.opacity = '0';
      restartTimeoutId = setTimeout(() => {
        if (reducedMotion.matches) return;
        video.currentTime = 0;
        void video.play().catch(() => {
          video.style.opacity = '0';
        });
      }, RESTART_DELAY_MS);
    };

    const handleMotionPreferenceChange = () => {
      if (reducedMotion.matches) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
        video.pause();
        video.style.opacity = '0';
        return;
      }

      video.currentTime = 0;
      animationFrameId = window.requestAnimationFrame(updateVideoOpacity);
      void video.play().catch(() => {
        video.style.opacity = '0';
      });
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('ended', handleEnded);
    reducedMotion.addEventListener('change', handleMotionPreferenceChange);

    if (!reducedMotion.matches) {
      animationFrameId = window.requestAnimationFrame(updateVideoOpacity);
    } else {
      video.pause();
      video.style.opacity = '0';
    }

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      if (restartTimeoutId) clearTimeout(restartTimeoutId);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('ended', handleEnded);
      reducedMotion.removeEventListener('change', handleMotionPreferenceChange);
    };
  }, []);

  return (
    <section className="relative isolate min-h-[calc(100dvh-5rem)] w-full overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="absolute z-0 overflow-hidden bg-cover bg-center"
        style={{
          top: '300px',
          right: 0,
          bottom: 0,
          left: 0,
          backgroundImage: "url('/images/hero-runner-v1.png')",
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          preload="metadata"
          poster="/images/hero-runner-v1.png"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-0"
        >
          <source src={HERO_VIDEO_URL} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      </div>

      <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.16),rgba(255,255,255,0)_52%)]" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-5rem)] max-w-7xl flex-col items-center justify-center px-6 pb-40 pt-[calc(8rem-75px)] text-center">
        <h1 className="animate-fade-rise font-display max-w-7xl text-balance text-5xl font-normal leading-[1.03] tracking-normal text-foreground sm:text-7xl md:text-8xl">
          {t('home.heroTitleStart')}{' '}
          <em className="inline-block pb-1 text-foreground-secondary">{t('home.heroTitleEmphasis1')}</em>{' '}
          {t('home.heroTitleMiddle')}{' '}
          <em className="inline-block pb-1 text-foreground-secondary">{t('home.heroTitleEmphasis2')}</em>
        </h1>

        <p className="animate-fade-rise-delay mt-8 max-w-2xl text-balance text-base leading-relaxed text-foreground-secondary sm:text-lg">
          {t('home.heroDesc')}
        </p>

        <Link
          href="/products?isNew=true"
          className="animate-fade-rise-delay-2 mt-12 inline-flex min-h-14 items-center justify-center whitespace-nowrap rounded-full bg-primary px-14 py-5 text-base font-medium text-white transition-transform duration-200 ease-out hover:scale-[1.03] hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4 active:scale-[0.98]"
        >
          {t('home.shopNewArrivals')}
        </Link>
      </div>
    </section>
  );
}
