'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Inter, Playfair_Display } from 'next/font/google';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Link, useRouter } from '@/libs/I18nNavigation';

const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600'],
  display: 'swap',
});

const INITIAL_COUNTDOWN_SECONDS = 8;

/**
 * Renders the luxury localized 404 error page matching Alizé Residence design language.
 * @returns 404 page React element.
 */
export default function NotFoundPage() {
  const t = useTranslations('NotFoundPage');
  const router = useRouter();
  const [countdown, setCountdown] = useState(INITIAL_COUNTDOWN_SECONDS);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = t('meta_title');
    }
  }, [t]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (!isPaused) {
      if (countdown <= 0) {
        router.replace('/');
      } else {
        timer = setTimeout(() => {
          setCountdown((prev) => prev - 1);
        }, 1000);
      }
    }

    return () => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    };
  }, [countdown, isPaused, router]);

  return (
    <main
      className={`${inter.className} relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-[#0A1926] px-4 py-6 text-[#151926] select-none sm:px-8 sm:py-10`}
    >
      {/* Background Decorative Ocean & Sand Atmosphere */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Soft Golden Sand Ambient Glow */}
        <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[#E0AC87]/15 blur-[130px]" />

        {/* Deep Mediterranean Blue Central Glow */}
        <div className="absolute top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0D2D40] blur-[110px]" />

        {/* Bottom Ambient Glow */}
        <div className="absolute -bottom-40 left-1/2 h-[450px] w-[700px] -translate-x-1/2 rounded-full bg-[#E0AC87]/10 blur-[150px]" />

        {/* Fine Architectural Grid Texture */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Header Bar: Brand Logo & Navigation */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex w-full max-w-6xl items-center justify-between pt-2"
      >
        <Link
          href="/"
          prefetch={false}
          aria-label="Alizé Residence Home"
          className="group inline-flex items-center gap-3 transition-opacity duration-300 hover:opacity-85"
        >
          <Image
            src="/logo-alize.png"
            alt="Alizé Residence"
            width={72}
            height={144}
            priority
            style={{ height: 'auto' }}
            className="h-auto w-9 max-w-[36px] object-contain sm:w-11 sm:max-w-[44px] md:w-12 md:max-w-[48px]"
          />
          <div className="flex flex-col text-left">
            <span
              className={`${playfair.className} text-base font-medium tracking-[0.24em] text-[#FAF8F5] sm:text-lg`}
            >
              ALIZÉ
            </span>
            <span className="text-[9px] tracking-[0.3em] text-[#C5B49C] uppercase">
              Residence Da Nang
            </span>
          </div>
        </Link>

        {/* Navigation Quick Links */}
        <nav className="flex items-center gap-4 text-[11px] font-medium tracking-[0.2em] uppercase sm:gap-8 sm:text-xs">
          <Link href="/" className="text-[#FAF8F5]/70 transition-colors hover:text-[#E0AC87]">
            Trang chủ
          </Link>
          <Link
            href="/apartments"
            className="text-[#FAF8F5]/70 transition-colors hover:text-[#E0AC87]"
          >
            Căn hộ
          </Link>
          <Link
            href="/contact"
            className="hidden text-[#FAF8F5]/70 transition-colors hover:text-[#E0AC87] sm:inline-block"
          >
            Liên hệ
          </Link>
        </nav>
      </motion.header>

      {/* Center Content: Luxury Alizé Sand Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 my-auto flex w-full max-w-xl flex-col items-center py-6"
      >
        {/* Signature Alizé Sand Card */}
        <div className="bg-sand-card relative flex w-full flex-col items-center rounded-2xl border border-[#D9CEBD]/90 p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:p-10 md:p-12">
          {/* Inner Decorative Chamfered Border */}
          <div
            className="pointer-events-none absolute inset-3 bg-[#C5B49C]/40 sm:inset-4"
            style={{
              clipPath:
                'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)',
            }}
          >
            <div
              className="bg-sand-card absolute inset-[1px]"
              style={{
                clipPath:
                  'polygon(15px 0, calc(100% - 15px) 0, 100% 15px, 100% calc(100% - 15px), calc(100% - 15px) 100%, 15px 100%, 0 calc(100% - 15px), 0 15px)',
              }}
            />
          </div>

          {/* Card Content Container */}
          <div className="relative z-10 flex w-full flex-col items-center">
            {/* Top Subtitle Pill */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C5B49C] bg-[#EBD0B3]/30 px-3.5 py-1 text-[10px] font-semibold tracking-[0.22em] text-[#7D5C2C] uppercase sm:text-[11px]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7D5C2C]" />
              <span>{t('subtitle')}</span>
            </div>

            {/* Stylized 404 Hero Number */}
            <h1
              className={`${playfair.className} text-7xl font-semibold tracking-[0.14em] text-[#151926] sm:text-8xl md:text-9xl`}
            >
              {t('code')}
            </h1>

            {/* Decorative Divider */}
            <div className="my-3 flex items-center justify-center gap-3">
              <div className="h-px w-12 bg-[#C8BEAE] sm:w-16" />
              <span className="text-[10px] text-[#7D5C2C]">◆</span>
              <div className="h-px w-12 bg-[#C8BEAE] sm:w-16" />
            </div>

            {/* Main Title */}
            <h2
              className={`${playfair.className} mb-3 text-2xl font-semibold tracking-wide text-[#151926] uppercase sm:text-3xl`}
            >
              {t('title')}
            </h2>

            {/* Description */}
            <p className="max-w-md text-xs leading-relaxed font-normal text-[#52483B] sm:text-sm">
              {t('description')}
            </p>

            {/* Auto Redirect Ticker */}
            <button
              type="button"
              onClick={() => {
                setIsPaused((prev) => !prev);
              }}
              className="mt-6 flex cursor-pointer items-center gap-3 rounded-full border border-[#D9CEBD] bg-[#EBE4D8]/60 px-4 py-2 transition-colors hover:bg-[#EBE4D8]"
              title={isPaused ? 'Nhấn để tiếp tục đếm ngược' : 'Nhấn để tạm dừng đếm ngược'}
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 36 36">
                  <path
                    className="text-[#C5B49C]/40"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#7D5C2C] transition-all duration-1000 ease-linear"
                    strokeDasharray={`${(countdown / INITIAL_COUNTDOWN_SECONDS) * 100}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span
                  className={`${playfair.className} absolute text-[10px] font-bold text-[#7D5C2C]`}
                >
                  {countdown}
                </span>
              </span>
              <span className="text-[11px] font-medium tracking-wider text-[#665B4C] uppercase">
                {t('redirecting_in', { seconds: countdown })}
              </span>
            </button>

            {/* Action Buttons */}
            <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/"
                prefetch={false}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#151926] bg-[#151926] px-7 py-3 text-xs font-semibold tracking-[0.2em] text-[#FAF8F5] uppercase transition-all duration-300 hover:bg-[#2D3346] hover:shadow-lg active:scale-[0.98]"
              >
                <span>{t('redirect_now')}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M2.91663 7H11.0833M11.0833 7L7.00002 2.91666M11.0833 7L7.00002 11.0833"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>

              <Link
                href="/apartments"
                prefetch={false}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C5B49C] bg-transparent px-6 py-3 text-xs font-semibold tracking-[0.2em] text-[#151926] uppercase transition-all duration-300 hover:border-[#151926] hover:bg-[#151926]/5 active:scale-[0.98]"
              >
                <span>CĂN HỘ MỞ BÁN</span>
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Footer Branding */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="relative z-10 flex flex-col items-center gap-1 pb-2 text-center"
      >
        <p className="text-[10px] tracking-[0.28em] text-[#C5B49C] uppercase sm:text-[11px]">
          Alizé Residence • Mỹ Khê Beach, Da Nang
        </p>
      </motion.footer>
    </main>
  );
}
