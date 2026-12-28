'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { AlizeSkyVoidMark } from '@/components/ui/AlizeBrandMotifs';
import { Link } from '@/libs/I18nNavigation';
import { inter, lexendPeta, playfair } from '@/utils/Fonts';
import { ALIZE_EASE, RevealHeading, RevealLabel, RevealParagraph } from './RevealText';

const INITIAL_FORM_STATE = {
  fullName: '',
  phone: '',
  email: '',
  website: '',
};

/**
 * Compact homepage consultation & price-list lead capture section integrated before Footer.
 * Submits directly to `/api/contact` with anti-bot honeypot and localized feedback.
 * @returns Editorial split-column lead capture section.
 */
export function HomeLeadSection() {
  const t = useTranslations('Index');
  const tContact = useTranslations('ContactPage');
  const locale = useLocale();

  const [typology, setTypology] = useState('3bed');
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const typologies = [
    { id: '2bed', label: tContact('typology_2bed') },
    { id: '3bed', label: tContact('typology_3bed') },
    { id: 'penthouse', label: t('home_lead_typology_duplex') },
    { id: 'sky_villa', label: t('home_lead_typology_sky_villa') },
  ];

  const benefits = [t('home_lead_benefit_1'), t('home_lead_benefit_2'), t('home_lead_benefit_3')];

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          phone: formData.phone,
          email: formData.email,
          typology,
          message: 'Homepage price list & floor plan inquiry',
          locale,
          website: formData.website,
        }),
      });

      if (!response.ok) {
        setSubmitError(t('home_lead_error'));
        return;
      }

      setIsSuccess(true);
    } catch {
      setSubmitError(t('home_lead_network_error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="register"
      data-nav-theme="dark"
      className="bg-textured-sand relative z-20 w-full scroll-mt-24 border-t border-[#0D2D40]/12 px-5 py-20 text-[#0D2D40] sm:px-8 md:py-28 lg:px-16"
    >
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Editorial Pitch */}
        <div className="flex flex-col items-start lg:col-span-5">
          <div className="mb-5 flex items-center gap-3">
            <AlizeSkyVoidMark tone="deepBlue" size={28} />
            <RevealLabel
              text={t('home_lead_eyebrow')}
              align="left"
              className={`text-[9.5px] font-semibold tracking-[0.16em] text-[#356963] uppercase md:text-[10.5px] ${lexendPeta.className}`}
            />
          </div>

          <RevealHeading
            as="h2"
            align="left"
            text={t('home_lead_title')}
            className={`text-2xl leading-[1.2] font-normal tracking-[0.02em] text-[#0D2D40] uppercase sm:text-3xl md:text-4xl lg:text-[42px] ${playfair.className}`}
          />

          <RevealParagraph
            text={t('home_lead_subtitle')}
            delay={0.18}
            className={`mt-5 text-sm leading-[1.85] font-light text-[#0D2D40]/80 md:text-[15px] ${inter.className}`}
          />

          <ul
            className={`mt-7 space-y-3 border-t border-[#0D2D40]/12 pt-6 text-xs font-medium text-[#0D2D40]/85 sm:text-[13.5px] ${inter.className}`}
          >
            {benefits.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#356963]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <Link
              href="/legal"
              prefetch={false}
              className={`inline-flex items-center gap-2 border-b border-[#0D2D40]/35 pb-1 text-[9.5px] font-semibold tracking-[0.14em] text-[#0D2D40] uppercase transition-colors hover:border-[#356963] hover:text-[#356963] ${lexendPeta.className}`}
            >
              <span>{t('view_legal_dossier')}</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/contact"
              prefetch={false}
              className={`inline-flex items-center gap-2 border-b border-[#0D2D40]/25 pb-1 text-[9.5px] font-semibold tracking-[0.14em] text-[#0D2D40]/75 uppercase transition-colors hover:border-[#356963] hover:text-[#356963] ${lexendPeta.className}`}
            >
              <span>{t('book_a_call_now')}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Right Compact Lead Form Card */}
        <div className="lg:col-span-7">
          <div className="border border-[#0D2D40]/14 bg-[#F8F5EE] p-6 shadow-[0_24px_60px_rgba(13,45,64,0.08)] sm:p-9 lg:p-11">
            <AnimatePresence mode="wait">
              {isSuccess ? (
                <motion.div
                  key="lead-success"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: ALIZE_EASE }}
                  className="flex flex-col items-center py-10 text-center"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#356963] text-[#F0EBE1]">
                    <svg
                      className="h-7 w-7"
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
                    className={`mt-5 text-xl font-normal tracking-[0.03em] text-[#0D2D40] uppercase sm:text-2xl ${playfair.className}`}
                  >
                    {tContact('success_title')}
                  </h3>
                  <p
                    className={`mt-2.5 max-w-md text-xs leading-relaxed text-[#0D2D40]/75 sm:text-sm ${inter.className}`}
                  >
                    {tContact('success_desc')}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSuccess(false);
                      setFormData(INITIAL_FORM_STATE);
                    }}
                    className={`mt-7 cursor-pointer rounded-full border border-[#0D2D40] px-7 py-2.5 text-[10px] font-semibold tracking-[0.16em] text-[#0D2D40] uppercase transition-colors hover:bg-[#0D2D40] hover:text-[#F0EBE1] ${inter.className}`}
                  >
                    {tContact('send_another')}
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="lead-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="flex flex-col space-y-6"
                >
                  {/* Hidden honeypot field for bot filtering */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={formData.website}
                    onChange={(e) => {
                      setFormData({ ...formData, website: e.target.value });
                    }}
                    className="hidden"
                  />

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="flex flex-col space-y-2">
                      <label
                        id="home-lead-name-label"
                        htmlFor="home-lead-name"
                        className={`text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                      >
                        {tContact('full_name_label')} <span className="text-[#356963]">*</span>
                      </label>
                      <input
                        id="home-lead-name"
                        aria-labelledby="home-lead-name-label"
                        type="text"
                        required
                        minLength={2}
                        value={formData.fullName}
                        onChange={(e) => {
                          setFormData({ ...formData, fullName: e.target.value });
                        }}
                        placeholder={tContact('full_name_placeholder')}
                        className={`border-0 border-b border-[#0D2D40]/25 bg-transparent px-1 py-2.5 text-sm text-[#0D2D40] transition-colors placeholder:text-[#0D2D40]/55 focus:border-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
                      />
                    </div>

                    <div className="flex flex-col space-y-2">
                      <label
                        id="home-lead-phone-label"
                        htmlFor="home-lead-phone"
                        className={`text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                      >
                        {tContact('phone_label')} <span className="text-[#356963]">*</span>
                      </label>
                      <input
                        id="home-lead-phone"
                        aria-labelledby="home-lead-phone-label"
                        type="tel"
                        required
                        minLength={7}
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                        }}
                        placeholder={tContact('phone_placeholder')}
                        className={`border-0 border-b border-[#0D2D40]/25 bg-transparent px-1 py-2.5 text-sm text-[#0D2D40] transition-colors placeholder:text-[#0D2D40]/55 focus:border-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2">
                    <label
                      id="home-lead-email-label"
                      htmlFor="home-lead-email"
                      className={`text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                    >
                      {t('home_lead_email_optional')}
                    </label>
                    <input
                      id="home-lead-email"
                      aria-labelledby="home-lead-email-label"
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                      }}
                      placeholder={tContact('email_placeholder')}
                      className={`border-0 border-b border-[#0D2D40]/25 bg-transparent px-1 py-2.5 text-sm text-[#0D2D40] transition-colors placeholder:text-[#0D2D40]/55 focus:border-[#356963] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#356963] ${inter.className}`}
                    />
                  </div>

                  {/* Typology Quick Select */}
                  <div className="flex flex-col space-y-2.5">
                    <span
                      className={`text-[11px] font-bold tracking-[0.14em] text-[#0D2D40]/80 uppercase ${inter.className}`}
                    >
                      {tContact('interest_label')}
                    </span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {typologies.map((item) => {
                        const isSelected = typology === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setTypology(item.id);
                            }}
                            className={`flex min-h-[44px] cursor-pointer items-center justify-center border px-3 py-2.5 text-center text-[11px] font-semibold tracking-[0.06em] uppercase transition-all duration-300 active:scale-95 ${
                              isSelected
                                ? 'border-[#0D2D40] bg-[#0D2D40] text-[#F0EBE1]'
                                : 'border-[#0D2D40]/20 bg-white/80 text-[#0D2D40]/80 hover:border-[#356963] hover:bg-white'
                            } ${inter.className}`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {submitError && (
                    <p
                      role="alert"
                      className={`border border-red-700/20 bg-red-50/80 px-4 py-2.5 text-xs text-red-800 ${inter.className}`}
                    >
                      {submitError}
                    </p>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full cursor-pointer rounded-full border border-[#0D2D40] bg-[#0D2D40] px-6 py-4 text-[10px] font-semibold tracking-[0.18em] text-[#F0EBE1] uppercase transition-all duration-400 hover:border-[#356963] hover:bg-[#356963] active:scale-[0.99] disabled:opacity-50 sm:text-[11px] ${lexendPeta.className}`}
                    >
                      {isSubmitting ? tContact('submitting_button') : t('home_lead_submit')}
                    </button>
                    <p
                      className={`mt-3 text-center text-xs leading-relaxed text-[#0D2D40]/75 ${inter.className}`}
                    >
                      {tContact('privacy_note')}{' '}
                      <Link
                        href="/privacy"
                        prefetch={false}
                        className="font-semibold text-[#356963] underline decoration-[#356963]/50 underline-offset-4 transition-colors hover:text-[#0D2D40]"
                      >
                        {t('privacy_policy')}
                      </Link>
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
