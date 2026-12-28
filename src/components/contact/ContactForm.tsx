'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/libs/I18nNavigation';
import { inter, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';
const dropdownClip =
  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)';

/**
 * VIP concierge consultation inquiry form.
 *
 * @returns The concierge consultation inquiry form component.
 */
export function ContactForm() {
  const t = useTranslations('ContactPage');
  const tIndex = useTranslations('Index');
  const locale = useLocale();

  const [selectedTypology, setSelectedTypology] = useState<string>('all');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    preferredTime: '',
    message: '',
  });

  const typologies = [
    { id: 'all', label: t('typology_all') },
    { id: '2bed', label: t('typology_2bed') },
    { id: '3bed', label: t('typology_3bed') },
    { id: 'penthouse', label: t('typology_penthouse') },
  ];

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          typology: selectedTypology,
          locale,
        }),
      });

      if (!response.ok) {
        setSubmitError(tIndex('home_lead_error'));
        return;
      }

      setIsSuccess(true);
    } catch {
      setSubmitError(tIndex('home_lead_network_error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setFormData({
      fullName: '',
      phone: '',
      email: '',
      preferredTime: '',
      message: '',
    });
    setSelectedTypology('all');
  };

  return (
    <div className="w-full drop-shadow-md filter">
      <div className="bg-[#0D2D40]/14 p-[1px]" style={{ clipPath: clipPathPolygon }}>
        <div
          className="flex flex-col bg-[#F8F5EE] p-6 sm:p-10 lg:p-12"
          style={{ clipPath: clipPathPolygon }}
        >
          {/* Card Header */}
          <div className="border-b border-[#0D2D40]/12 pb-6">
            <h2
              className={`text-2xl font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl ${playfair.className}`}
            >
              {t('form_card_title')}
            </h2>
            <p className={`mt-2 text-xs text-[#0D2D40]/75 sm:text-sm ${inter.className}`}>
              {t('form_card_subtitle')}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div
                  className="flex h-16 w-16 items-center justify-center bg-[#356963] text-[#F0EBE1]"
                  style={{ clipPath: dropdownClip }}
                >
                  <svg
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3
                  className={`mt-6 text-xl font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-2xl ${playfair.className}`}
                >
                  {t('success_title')}
                </h3>
                <p
                  className={`mt-3 max-w-md text-xs text-[#0D2D40]/80 sm:text-sm ${inter.className}`}
                >
                  {t('success_desc')}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className={`mt-8 min-h-[44px] cursor-pointer bg-[#0D2D40] px-8 py-3.5 text-[11px] font-bold tracking-[0.18em] text-[#F0EBE1] uppercase transition-colors duration-300 hover:bg-[#356963] ${inter.className}`}
                  style={{ clipPath: dropdownClip }}
                >
                  {t('send_another')}
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmit}
                className="mt-8 flex flex-col space-y-6"
              >
                {/* Full Name */}
                <div className="flex flex-col space-y-2">
                  <label
                    id="fullName-label"
                    htmlFor="fullName"
                    className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                  >
                    {t('full_name_label')} <span className="text-[#356963]">*</span>
                  </label>
                  <input
                    id="fullName"
                    aria-labelledby="fullName-label"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => {
                      setFormData({ ...formData, fullName: e.target.value });
                    }}
                    placeholder={t('full_name_placeholder')}
                    className={`border-0 border-b border-[#0D2D40]/25 bg-transparent px-1 py-3 text-sm text-[#0D2D40] placeholder-[#0D2D40]/55 transition-colors focus:border-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
                  />
                </div>

                {/* 2 Columns: Phone & Email */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="flex flex-col space-y-2">
                    <label
                      id="phone-label"
                      htmlFor="phone"
                      className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                    >
                      {t('phone_label')} <span className="text-[#356963]">*</span>
                    </label>
                    <input
                      id="phone"
                      aria-labelledby="phone-label"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                      }}
                      placeholder={t('phone_placeholder')}
                      className={`border-0 border-b border-[#0D2D40]/25 bg-transparent px-1 py-3 text-sm text-[#0D2D40] placeholder-[#0D2D40]/55 transition-colors focus:border-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
                    />
                  </div>

                  <div className="flex flex-col space-y-2">
                    <label
                      id="email-label"
                      htmlFor="email"
                      className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                    >
                      {t('email_label')} <span className="text-[#356963]">*</span>
                    </label>
                    <input
                      id="email"
                      aria-labelledby="email-label"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                      }}
                      placeholder={t('email_placeholder')}
                      className={`border-0 border-b border-[#0D2D40]/25 bg-transparent px-1 py-3 text-sm text-[#0D2D40] placeholder-[#0D2D40]/55 transition-colors focus:border-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
                    />
                  </div>
                </div>

                {/* Residence Typology Selection */}
                <div className="flex flex-col space-y-2">
                  <span
                    className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                  >
                    {t('interest_label')}
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {typologies.map((item) => {
                      const isSelected = selectedTypology === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedTypology(item.id);
                          }}
                          className={`flex min-h-[44px] cursor-pointer items-center justify-center border px-3 py-2.5 text-center text-[11px] font-bold tracking-[0.06em] uppercase transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 ${
                            isSelected
                              ? 'border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1]'
                              : 'border-[#0D2D40]/20 bg-white/80 text-[#0D2D40]/80 hover:border-[#356963] hover:bg-white'
                          } ${inter.className}`}
                          style={{ clipPath: dropdownClip }}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preferred Contact Time */}
                <div className="flex flex-col space-y-2">
                  <label
                    id="preferredTime-label"
                    htmlFor="preferredTime"
                    className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                  >
                    {t('preferred_time_label')}
                  </label>
                  <input
                    id="preferredTime"
                    aria-labelledby="preferredTime-label"
                    type="text"
                    value={formData.preferredTime}
                    onChange={(e) => {
                      setFormData({ ...formData, preferredTime: e.target.value });
                    }}
                    placeholder={t('preferred_time_placeholder')}
                    className={`border-0 border-b border-[#0D2D40]/25 bg-transparent px-1 py-3 text-sm text-[#0D2D40] placeholder-[#0D2D40]/55 transition-colors focus:border-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
                  />
                </div>

                {/* Message */}
                <div className="flex flex-col space-y-2">
                  <label
                    id="message-label"
                    htmlFor="message"
                    className={`text-[11px] font-bold tracking-[0.16em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                  >
                    {t('message_label')}
                  </label>
                  <textarea
                    id="message"
                    aria-labelledby="message-label"
                    rows={3}
                    value={formData.message}
                    onChange={(e) => {
                      setFormData({ ...formData, message: e.target.value });
                    }}
                    placeholder={t('message_placeholder')}
                    className={`resize-none border-0 border-b border-[#0D2D40]/25 bg-transparent px-1 py-3 text-sm text-[#0D2D40] placeholder-[#0D2D40]/55 transition-colors focus:border-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
                  />
                </div>

                {/* Submit button & Privacy */}
                <div className="pt-2">
                  {submitError && (
                    <p
                      role="alert"
                      className={`mb-4 border border-red-700/20 bg-red-50/80 px-4 py-2.5 text-xs text-red-800 ${inter.className}`}
                    >
                      {submitError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`group relative flex min-h-[48px] w-full cursor-pointer items-center justify-center overflow-hidden border border-[#0D2D40] bg-[#0D2D40] py-4 text-[11px] font-bold tracking-[0.2em] text-[#F0EBE1] uppercase transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.985] disabled:opacity-50 sm:text-xs ${inter.className}`}
                    style={{ clipPath: dropdownClip }}
                  >
                    <span className="relative z-10 transition-colors duration-500 group-hover:text-white">
                      {isSubmitting ? t('submitting_button') : t('submit_button')}
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-0 translate-y-full rounded-t-[100%] bg-[#356963] transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0 group-hover:rounded-none"
                    />
                  </button>

                  <p
                    className={`mt-4 text-center text-xs leading-relaxed text-[#0D2D40]/75 ${inter.className}`}
                  >
                    {t('privacy_note')}{' '}
                    <Link
                      href="/privacy"
                      prefetch={false}
                      className="font-semibold text-[#356963] underline decoration-[#356963]/50 underline-offset-4 transition-colors hover:text-[#0D2D40]"
                    >
                      {tIndex('privacy_policy')}
                    </Link>
                  </p>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
