'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { inter, playfair } from '@/utils/Fonts';

const clipPathPolygon =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)';
const dropdownClip =
  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)';

function getLocalizedError(locale: string, messages: { en: string; zh: string; vi: string }) {
  if (locale === 'en') {
    return messages.en;
  }
  if (locale === 'zh') {
    return messages.zh;
  }
  return messages.vi;
}

/**
 * VIP concierge consultation inquiry form.
 *
 * @returns The concierge consultation inquiry form component.
 */
export function ContactForm() {
  const t = useTranslations('ContactPage');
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
        setSubmitError(
          getLocalizedError(locale, {
            en: 'Unable to submit your request right now. Please try again or call our hotline.',
            zh: '暂时无法提交您的请求，请稍后重试或致电我们的热线。',
            vi: 'Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc liên hệ trực tiếp hotline.',
          }),
        );
        return;
      }

      setIsSuccess(true);
    } catch {
      setSubmitError(
        getLocalizedError(locale, {
          en: 'Network error. Please check your connection and try again.',
          zh: '网络错误，请检查连接后重试。',
          vi: 'Lỗi kết nối mạng. Vui lòng kiểm tra đường truyền và thử lại.',
        }),
      );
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
          <div className="border-b border-[#0D2D40]/10 pb-6">
            <h2
              className={`text-2xl font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl ${playfair.className}`}
            >
              {t('form_card_title')}
            </h2>
            <p className={`mt-2 text-xs text-[#0D2D40]/72 sm:text-sm ${inter.className}`}>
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
                  className="flex h-16 w-16 items-center justify-center bg-[#8B7043] text-white"
                  style={{ clipPath: dropdownClip }}
                >
                  <svg
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3
                  className={`mt-6 text-xl font-medium tracking-tight text-[#151926] uppercase sm:text-2xl ${playfair.className}`}
                >
                  {t('success_title')}
                </h3>
                <p
                  className={`mt-3 max-w-md text-xs text-[#151926]/75 sm:text-sm ${inter.className}`}
                >
                  {t('success_desc')}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className={`mt-8 cursor-pointer px-8 py-3.5 text-[10px] font-bold tracking-[0.2em] text-white uppercase transition-colors duration-300 ${inter.className}`}
                  style={{ clipPath: dropdownClip, backgroundColor: '#151926' }}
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
                    className={`text-[9px] font-bold tracking-[0.2em] text-[#151926]/70 uppercase sm:text-[10px] ${inter.className}`}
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
                    className={`border-0 border-b border-[#14233C]/22 bg-transparent px-0 py-3 text-xs text-[#14233C] placeholder-[#14233C]/35 transition-colors focus:border-[#356963] focus:outline-none sm:text-sm ${inter.className}`}
                  />
                </div>

                {/* 2 Columns: Phone & Email */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="flex flex-col space-y-2">
                    <label
                      id="phone-label"
                      htmlFor="phone"
                      className={`text-[9px] font-bold tracking-[0.2em] text-[#151926]/70 uppercase sm:text-[10px] ${inter.className}`}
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
                      className={`border-0 border-b border-[#14233C]/22 bg-transparent px-0 py-3 text-xs text-[#14233C] placeholder-[#14233C]/35 transition-colors focus:border-[#356963] focus:outline-none sm:text-sm ${inter.className}`}
                    />
                  </div>

                  <div className="flex flex-col space-y-2">
                    <label
                      id="email-label"
                      htmlFor="email"
                      className={`text-[9px] font-bold tracking-[0.2em] text-[#151926]/70 uppercase sm:text-[10px] ${inter.className}`}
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
                      className={`border-0 border-b border-[#14233C]/22 bg-transparent px-0 py-3 text-xs text-[#14233C] placeholder-[#14233C]/35 transition-colors focus:border-[#356963] focus:outline-none sm:text-sm ${inter.className}`}
                    />
                  </div>
                </div>

                {/* Residence Typology Selection */}
                <div className="flex flex-col space-y-2">
                  <label
                    className={`text-[9px] font-bold tracking-[0.2em] text-[#151926]/70 uppercase sm:text-[10px] ${inter.className}`}
                  >
                    {t('interest_label')}
                  </label>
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
                          className={`cursor-pointer border px-3 py-2.5 text-center text-[9px] font-bold tracking-[0.1em] uppercase transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 sm:text-[10px] ${
                            isSelected
                              ? 'border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1]'
                              : 'border-[#0D2D40]/18 bg-white/65 text-[#0D2D40]/75 hover:border-[#4D9694]/65 hover:bg-white'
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
                    className={`text-[9px] font-bold tracking-[0.2em] text-[#151926]/70 uppercase sm:text-[10px] ${inter.className}`}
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
                    className={`border-0 border-b border-[#14233C]/22 bg-transparent px-0 py-3 text-xs text-[#14233C] placeholder-[#14233C]/35 transition-colors focus:border-[#356963] focus:outline-none sm:text-sm ${inter.className}`}
                  />
                </div>

                {/* Message */}
                <div className="flex flex-col space-y-2">
                  <label
                    id="message-label"
                    htmlFor="message"
                    className={`text-[9px] font-bold tracking-[0.2em] text-[#151926]/70 uppercase sm:text-[10px] ${inter.className}`}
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
                    className={`resize-none border-0 border-b border-[#14233C]/22 bg-transparent px-0 py-3 text-xs text-[#14233C] placeholder-[#14233C]/35 transition-colors focus:border-[#356963] focus:outline-none sm:text-sm ${inter.className}`}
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
                    className={`group relative flex w-full cursor-pointer items-center justify-center overflow-hidden border border-[#0D2D40] bg-[#0D2D40] py-4 text-[10px] font-bold tracking-[0.22em] text-[#F0EBE1] uppercase transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.985] disabled:opacity-50 sm:text-xs ${inter.className}`}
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
                    className={`mt-4 text-center text-[10px] leading-relaxed text-[#151926]/50 sm:text-xs ${inter.className}`}
                  >
                    {t('privacy_note')}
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
