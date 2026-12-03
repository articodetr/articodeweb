import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Mail,
  Phone,
  ChevronDown,
  X,
} from 'lucide-react';
import { Reveal } from '@/components/motion';
import { WhatsAppIcon } from '@/components/ui/team-01';
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_HREF,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  getWhatsAppUrl,
} from '@/data/contact';
import { useLang } from '@/i18n';
import { EASE, EASE_OUT } from '@/lib/motionTokens';
import { useSectionTheme } from '@/theme';

type SelectedChannel = 'whatsapp' | 'email' | null;

interface InquiryPayload {
  name: string;
  email: string;
  company: string;
  projectType: string;
  message: string;
}

const PROJECT_TYPE_OPTIONS: Record<
  'en' | 'ar',
  { value: string; label: string }[]
> = {
  en: [
    {
      value: 'Website Design & Development',
      label: 'Website Design & Development',
    },
    { value: 'Web Application', label: 'Web Application' },
    { value: 'UI/UX Design', label: 'UI/UX Design' },
    { value: 'Branding', label: 'Branding' },
    { value: 'E-commerce', label: 'E-commerce' },
    { value: 'Other', label: 'Other' },
  ],
  ar: [
    {
      value: 'Website Design & Development',
      label: 'تصميم وتطوير المواقع الإلكترونية',
    },
    { value: 'Web Application', label: 'تطبيقات الويب' },
    { value: 'UI/UX Design', label: 'تصميم واجهات وتجربة المستخدم (UI/UX)' },
    { value: 'Branding', label: 'الهوية البصرية والعلامة التجارية' },
    { value: 'E-commerce', label: 'التجارة الإلكترونية' },
    { value: 'Other', label: 'أخرى' },
  ],
};

export function ContactPage({
  onBackHome,
}: {
  onBackHome?: () => void;
}) {
  const { lang, t } = useLang();
  const sectionTheme = useSectionTheme('contact');
  const prefersReducedMotion = !!useReducedMotion();
  const projectTypes = PROJECT_TYPE_OPTIONS[lang];

  const [isChannelModalOpen, setIsChannelModalOpen] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<SelectedChannel>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [form, setForm] = useState<InquiryPayload>({
    name: '',
    email: '',
    company: '',
    projectType: '',
    message: '',
  });

  const updateField = (key: keyof InquiryPayload, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    if (!isChannelModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsChannelModalOpen(false);
        submitButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isChannelModalOpen]);

  const handleCloseModal = () => {
    setIsChannelModalOpen(false);
    submitButtonRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedChannel(null);
    setIsChannelModalOpen(true);
  };

  const handleBackClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (onBackHome) {
      e.preventDefault();
      onBackHome();
    }
  };

  const trimmedName = form.name.trim();
  const trimmedEmail = form.email.trim();
  const trimmedCompany = form.company.trim();
  const trimmedProjectType = form.projectType.trim();
  const trimmedMessage = form.message.trim();

  const resolvedProjectTypeLabel =
    projectTypes.find((opt) => opt.value === trimmedProjectType)?.label ??
    trimmedProjectType;

  const hasInquiryDetails = Boolean(
    trimmedName ||
      trimmedEmail ||
      trimmedCompany ||
      trimmedProjectType ||
      trimmedMessage,
  );

  // Build prepared inquiry body from whatever details the customer has entered
  const preparedInquiryBody = (() => {
    if (!hasInquiryDetails) {
      return lang === 'ar'
        ? 'مرحباً فريق ArtiCode، أود مناقشة مشروع جديد مع فريقكم.'
        : 'Hello ArtiCode, I would like to discuss a new project with your team.';
    }

    if (lang === 'ar') {
      return [
        'مرحباً فريق ArtiCode،',
        '',
        'أود إرسال استفسار حول مشروع جديد:',
        trimmedName ? `الاسم: ${trimmedName}` : null,
        trimmedEmail ? `البريد الإلكتروني: ${trimmedEmail}` : null,
        trimmedCompany ? `الشركة / العلامة التجارية: ${trimmedCompany}` : null,
        resolvedProjectTypeLabel
          ? `نوع المشروع: ${resolvedProjectTypeLabel}`
          : null,
        trimmedMessage ? `\nتفاصيل المشروع:\n${trimmedMessage}` : null,
      ]
        .filter((line): line is string => line !== null)
        .join('\n');
    }

    return [
      'Hello ArtiCode,',
      '',
      'I would like to send a project inquiry:',
      trimmedName ? `Name: ${trimmedName}` : null,
      trimmedEmail ? `Email: ${trimmedEmail}` : null,
      trimmedCompany ? `Company / Brand: ${trimmedCompany}` : null,
      resolvedProjectTypeLabel
        ? `Project Type: ${resolvedProjectTypeLabel}`
        : null,
      trimmedMessage ? `\nProject Details:\n${trimmedMessage}` : null,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
  })();

  // Pre-filled mailto & WhatsApp URLs reusing configured project contact details
  const preparedMailtoHref = (() => {
    const subjectParts = [resolvedProjectTypeLabel, trimmedName].filter(Boolean);
    const subject =
      lang === 'ar'
        ? subjectParts.length > 0
          ? `استفسار مشروع ArtiCode — ${subjectParts.join(' — ')}`
          : 'استفسار مشروع — ArtiCode'
        : subjectParts.length > 0
          ? `ArtiCode Project Inquiry — ${subjectParts.join(' — ')}`
          : 'ArtiCode Project Inquiry';

    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(preparedInquiryBody)}`;
  })();

  const preparedWhatsAppHref = getWhatsAppUrl(preparedInquiryBody);

  const summaryItems = [
    trimmedProjectType
      ? {
          label: lang === 'ar' ? 'نوع المشروع' : 'Project',
          value: resolvedProjectTypeLabel,
        }
      : null,
    trimmedName
      ? {
          label: lang === 'ar' ? 'الاسم' : 'Name',
          value: trimmedName,
        }
      : null,
    trimmedEmail
      ? {
          label: lang === 'ar' ? 'البريد' : 'Email',
          value: trimmedEmail,
          ltr: true,
        }
      : null,
    trimmedCompany
      ? {
          label: lang === 'ar' ? 'الشركة' : 'Company',
          value: trimmedCompany,
        }
      : null,
  ].filter(
    (item): item is { label: string; value: string; ltr?: boolean } =>
      item !== null,
  );

  return (
    <section
      id="contact-page"
      data-section-theme={sectionTheme}
      className={`${
        sectionTheme === 'dark' ? 'dark' : ''
      } relative min-h-screen overflow-clip border-b border-black/15 bg-[#FFFFFF] pt-28 pb-28 text-[#000000] transition-colors duration-300 dark:border-white/15 dark:bg-[#000000] dark:text-[#FFFFFF] sm:pt-36 lg:pt-44 lg:pb-36`}
    >
      {/* Subtle Monochrome Atmospheric Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_18%_12%,rgba(0,0,0,0.03)_0%,transparent_72%)] dark:bg-[radial-gradient(ellipse_70%_55%_at_18%_12%,rgba(255,255,255,0.04)_0%,transparent_72%)]" />
        <div className="absolute inset-x-8 top-0 h-px bg-black/10 sm:inset-x-16 lg:inset-x-24 dark:bg-white/10" />
      </div>

      <div className="container-x relative z-10 max-w-[1240px]">
        {/* Top Navigation Row — Return to Homepage Link */}
        <Reveal y={10} duration={0.45} once>
          <div className="mb-12 flex items-center justify-between sm:mb-16">
            <a
              href="/"
              onClick={handleBackClick}
              className="group inline-flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors duration-200 hover:text-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] dark:text-[#FFFFFF] dark:hover:text-[#FFFFFF] dark:focus-visible:ring-white"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1"
                aria-hidden="true"
              />
              <span>
                {lang === 'ar' ? 'العودة إلى الرئيسية' : 'Back to home'}
              </span>
            </a>

            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#000000] dark:text-[#FFFFFF]">
              {lang === 'ar' ? 'تواصل معنا' : 'CONTACT'}
            </span>
          </div>
        </Reveal>

        {/* Monumental Cuberto-Inspired Hero Header */}
        <div className="max-w-4xl text-start">
          <Reveal y={20} duration={0.65} once>
            <h1
              data-cursor-invert="true"
              className="heading-hero text-balance font-display text-[clamp(2.65rem,6vw,5.35rem)] font-extrabold leading-[1.03] tracking-[-0.042em] text-[#000000] rtl:leading-[1.15] rtl:tracking-normal dark:text-[#FFFFFF]"
            >
              {lang === 'ar'
                ? 'لنتحدث عن مشروعك القادم.'
                : "Let's talk about your next project."}
            </h1>
          </Reveal>

          <Reveal y={16} delay={0.08} duration={0.65} once>
            <p className="mt-6 max-w-[54ch] font-sans text-[17px] font-normal leading-[1.65] tracking-[-0.012em] text-[#000000] rtl:leading-[1.78] rtl:tracking-normal dark:text-[#FFFFFF] sm:mt-8 sm:text-[19px]">
              {lang === 'ar'
                ? 'هل لديك فكرة، أو تحدٍ تقني، أو منتج يحتاج إلى اتجاه جديد؟ أخبرنا عنه. يسعدنا الاستماع إلى ما تبنيه.'
                : "Have an idea, a challenge, or a product that needs a new direction? Tell us about it. We'd love to hear what you're building."}
            </p>
          </Reveal>
        </div>

        {/* Open, Unboxed Cuberto Editorial Grid */}
        <div className="mt-16 grid grid-cols-1 gap-16 border-t border-black/15 pt-14 dark:border-white/15 sm:mt-20 sm:pt-16 lg:grid-cols-12 lg:items-start lg:gap-16 xl:gap-24">
          {/* PRIMARY COLUMN — Open Cuberto Minimalist Form Canvas */}
          <div className="lg:col-span-8">
            <Reveal y={18} delay={0.1} duration={0.65} once>
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-12 text-start sm:space-y-14"
              >
                  {/* Cuberto Interactive Pill Tag Selector + Synchronized Select for Project Type */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="inquiry-project-type"
                        className="font-sans text-[15px] font-medium tracking-[-0.01em] text-[#000000] dark:text-[#FFFFFF] sm:text-[17px]"
                      >
                        {lang === 'ar' ? 'نوع المشروع' : 'Project Type'}
                        <span
                          aria-hidden="true"
                          className="ms-1 text-[#000000] dark:text-[#FFFFFF]"
                        >
                          *
                        </span>
                      </label>
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#000000] dark:text-[#FFFFFF]">
                        {lang === 'ar'
                          ? 'أنا مهتم بـ...'
                          : "I'm interested in..."}
                      </span>
                    </div>

                    {/* Interactive Monochrome Pill Chips (Cuberto signature pattern) */}
                    <div
                      role="group"
                      aria-label={lang === 'ar' ? 'نوع المشروع' : 'Project Type'}
                      className="mt-5 flex flex-wrap gap-2.5 sm:gap-3"
                    >
                      {projectTypes.map((opt) => {
                        const isSelected = form.projectType === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() =>
                              updateField(
                                'projectType',
                                isSelected ? '' : opt.value,
                              )
                            }
                            className={`rounded-full border px-5 py-2.5 font-sans text-[14px] font-normal tracking-[-0.01em] transition-all duration-200 ease-out sm:px-6 sm:py-3 sm:text-[15px] ${
                              isSelected
                                ? 'border-[#000000] bg-[#000000] text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000]'
                                : 'border-black/25 bg-transparent text-[#000000] hover:border-[#000000] dark:border-white/25 dark:text-[#FFFFFF] dark:hover:border-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Synchronized Native Select Input with Minimalist Bottom Border */}
                    <div className="group relative mt-5">
                      <select
                        id="inquiry-project-type"
                        name="projectType"
                        value={form.projectType}
                        onChange={(e) =>
                          updateField('projectType', e.target.value)
                        }
                        aria-invalid={false}
                        className={`${cubertoUnderlineInputClass(
                          false,
                        )} appearance-none pe-9 ${
                          !form.projectType
                            ? 'text-[#000000] dark:text-[#FFFFFF]'
                            : ''
                        }`}
                      >
                        <option
                          value=""
                          className="bg-[#FFFFFF] text-[#000000] dark:bg-[#000000] dark:text-[#FFFFFF]"
                        >
                          {lang === 'ar'
                            ? 'اختر نوع المشروع'
                            : 'Select project type'}
                        </option>
                        {projectTypes.map((opt) => (
                          <option
                            key={opt.value}
                            value={opt.value}
                            className="bg-[#FFFFFF] text-[#000000] dark:bg-[#000000] dark:text-[#FFFFFF]"
                          >
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 end-1 h-4 w-4 -translate-y-1/2 text-[#000000] transition-transform duration-200 group-focus-within:text-[#000000] dark:text-[#FFFFFF] dark:group-focus-within:text-white"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#000000] transition-transform duration-300 ease-out group-focus-within:scale-x-100 rtl:origin-right dark:bg-[#FFFFFF]"
                      />
                    </div>
                  </div>

                  {/* Row 1: Full Name & Email Address (Cuberto Underline Inputs) */}
                  <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-10">
                    <FormField
                      id="inquiry-full-name"
                      label={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                      required
                    >
                      <div className="group relative">
                        <input
                          id="inquiry-full-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={form.name}
                          onChange={(e) => updateField('name', e.target.value)}
                          placeholder={
                            lang === 'ar' ? 'اسمك الكامل' : 'Your full name'
                          }
                          className={cubertoUnderlineInputClass(false)}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#000000] transition-transform duration-300 ease-out group-focus-within:scale-x-100 rtl:origin-right dark:bg-[#FFFFFF]"
                        />
                      </div>
                    </FormField>

                    <FormField
                      id="inquiry-email"
                      label={
                        lang === 'ar' ? 'البريد الإلكتروني' : 'Email Address'
                      }
                      required
                    >
                      <div className="group relative">
                        <input
                          id="inquiry-email"
                          name="email"
                          type="email"
                          dir="ltr"
                          autoComplete="email"
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="you@example.com"
                          className={cubertoUnderlineInputClass(false)}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#000000] transition-transform duration-300 ease-out group-focus-within:scale-x-100 dark:bg-[#FFFFFF]"
                        />
                      </div>
                    </FormField>
                  </div>

                  {/* Row 2: Company / Brand (Optional) */}
                  <FormField
                    id="inquiry-company"
                    label={
                      lang === 'ar'
                        ? 'الشركة / العلامة التجارية'
                        : 'Company / Brand'
                    }
                    optionalLabel={lang === 'ar' ? 'اختياري' : 'Optional'}
                  >
                    <div className="group relative">
                      <input
                        id="inquiry-company"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        value={form.company}
                        onChange={(e) => updateField('company', e.target.value)}
                        placeholder={
                          lang === 'ar'
                            ? 'اسم شركتك أو علامتك التجارية'
                            : 'Your company or brand name'
                        }
                        className={cubertoUnderlineInputClass(false)}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#000000] transition-transform duration-300 ease-out group-focus-within:scale-x-100 rtl:origin-right dark:bg-[#FFFFFF]"
                      />
                    </div>
                  </FormField>

                  {/* Row 3: Project Details (Minimalist Bottom-Border Textarea) */}
                  <FormField
                    id="inquiry-details"
                    label={lang === 'ar' ? 'تفاصيل المشروع' : 'Project Details'}
                    required
                  >
                    <div className="group relative">
                      <textarea
                        id="inquiry-details"
                        name="message"
                        rows={4}
                        value={form.message}
                        onChange={(e) => updateField('message', e.target.value)}
                        placeholder={
                          lang === 'ar'
                            ? 'أخبرنا عن فكرتك، وأهدافك، ومتطلباتك، وما الذي تطمح إلى تحقيقه...'
                            : 'Tell us about your idea, goals, requirements, and what you are looking to achieve...'
                        }
                        className={`${cubertoUnderlineInputClass(
                          false,
                        )} min-h-[120px] resize-y`}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-1.5 h-[1.5px] origin-left scale-x-0 bg-[#000000] transition-transform duration-300 ease-out group-focus-within:scale-x-100 rtl:origin-right dark:bg-[#FFFFFF]"
                      />
                    </div>
                  </FormField>

                  {/* Cuberto Signature Large Pill Submit Button */}
                  <div className="pt-2">
                    <button
                      ref={submitButtonRef}
                      type="submit"
                      aria-haspopup="dialog"
                      aria-expanded={isChannelModalOpen}
                      className="group relative inline-flex w-full items-center justify-center gap-3 overflow-hidden rounded-full border border-[#000000] bg-[#000000] px-10 py-5 font-sans text-[16px] font-semibold tracking-[-0.01em] text-[#FFFFFF] transition-all duration-300 ease-out hover:bg-transparent hover:text-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] sm:w-auto dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-transparent dark:hover:text-[#FFFFFF] dark:focus-visible:ring-[#FFFFFF] dark:focus-visible:ring-offset-[#000000]"
                    >
                      <span>
                        {lang === 'ar'
                          ? 'إرسال الاستفسار'
                          : 'Send your inquiry'}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </form>
            </Reveal>
          </div>

          {/* EDITORIAL SIDEBAR COLUMN — Direct Contact Details (Cuberto Typography & Hairline Dividers) */}
          <div className="lg:col-span-4 lg:ps-4">
            <Reveal y={18} delay={0.16} duration={0.65} once>
              <div className="flex flex-col text-start">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] dark:text-[#FFFFFF]">
                  {lang === 'ar' ? 'قنوات التواصل المباشر' : 'DIRECT CHANNELS'}
                </p>

                <dl className="mt-6 divide-y divide-black/15 border-t border-b border-black/15 dark:divide-white/15 dark:border-white/15">
                  {/* Official Email */}
                  <div className="py-6">
                    <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] dark:text-[#FFFFFF]">
                      {t.contact.emailLabel}
                    </dt>
                    <dd className="mt-2.5">
                      <a
                        href={CONTACT_EMAIL_HREF}
                        dir="ltr"
                        className="group inline-flex items-center gap-2.5 font-display text-[19px] font-normal tracking-[-0.02em] text-[#000000] transition-colors duration-200 hover:text-[#000000] dark:text-[#FFFFFF] dark:hover:text-[#FFFFFF] sm:text-[21px]"
                      >
                        <Mail className="h-4 w-4 shrink-0 text-[#000000] transition-colors group-hover:text-[#000000] dark:text-[#FFFFFF] dark:group-hover:text-white" />
                        <span className="border-b border-transparent pb-0.5 transition-colors duration-200 group-hover:border-current">
                          {CONTACT_EMAIL}
                        </span>
                      </a>
                    </dd>
                  </div>

                  {/* Official Phone */}
                  <div className="py-6">
                    <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] dark:text-[#FFFFFF]">
                      {t.contact.phoneLabel}
                    </dt>
                    <dd className="mt-2.5">
                      <a
                        href={CONTACT_PHONE_HREF}
                        dir="ltr"
                        className="group inline-flex items-center gap-2.5 font-display text-[19px] font-normal tabular-nums tracking-[-0.02em] text-[#000000] transition-colors duration-200 hover:text-[#000000] dark:text-[#FFFFFF] dark:hover:text-[#FFFFFF] sm:text-[21px]"
                      >
                        <Phone className="h-4 w-4 shrink-0 text-[#000000] transition-colors group-hover:text-[#000000] dark:text-[#FFFFFF] dark:group-hover:text-white" />
                        <span className="border-b border-transparent pb-0.5 transition-colors duration-200 group-hover:border-current">
                          {CONTACT_PHONE_DISPLAY}
                        </span>
                      </a>
                    </dd>
                  </div>

                  {/* Official WhatsApp Channel */}
                  <div className="py-6">
                    <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] dark:text-[#FFFFFF]">
                      {lang === 'ar' ? 'واتساب المباشر' : 'WhatsApp'}
                    </dt>
                    <dd className="mt-2.5">
                      <a
                        href={getWhatsAppUrl(t.whatsapp.quickMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2.5 font-display text-[18px] font-normal tracking-[-0.015em] text-[#000000] transition-colors duration-200 hover:text-[#000000] dark:text-[#FFFFFF] dark:hover:text-[#FFFFFF] sm:text-[20px]"
                      >
                        <WhatsAppIcon
                          size={17}
                          className="h-4 w-4 shrink-0 text-[#000000] transition-colors group-hover:text-[#000000] dark:text-[#FFFFFF] dark:group-hover:text-white"
                        />
                        <span className="border-b border-transparent pb-0.5 transition-colors duration-200 group-hover:border-current">
                          {t.whatsapp.chatOnWhatsApp}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#000000] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 dark:text-[#FFFFFF]" />
                      </a>
                    </dd>
                  </div>

                  {/* Studio Location & Response Window */}
                  <div className="py-6">
                    <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] dark:text-[#FFFFFF]">
                      {t.contact.studioLabel}
                    </dt>
                    <dd className="mt-2.5 font-sans text-[15px] leading-relaxed text-[#000000] dark:text-[#FFFFFF]">
                      {t.contact.studioValue}
                    </dd>
                  </div>
                </dl>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
      {/* Send Inquiry Channel Selection Modal (WhatsApp / Email) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isChannelModalOpen && (
              <motion.div
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                data-section-theme={sectionTheme}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.22,
                  ease: EASE_OUT,
                }}
                onClick={handleCloseModal}
                className={`${
                  sectionTheme === 'dark' ? 'dark' : ''
                } fixed inset-0 z-[130] flex items-center justify-center overscroll-contain bg-black/70 px-4 py-6 backdrop-blur-md sm:p-6`}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="inquiry-channel-modal-title"
                  aria-describedby="inquiry-channel-modal-desc"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.965, y: 14 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, scale: 1, y: 0 }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.98, y: 10 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.3,
                    ease: EASE,
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-[600px] overflow-hidden rounded-[26px] border border-[#000000] bg-[#FFFFFF] p-6 text-start text-[#000000] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.4)] dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:shadow-[0_36px_96px_-18px_rgba(0,0,0,0.95)] sm:rounded-[30px] sm:p-8 lg:p-9"
                >
                  {/* Subtle Architectural Corner Contours (matching ArtiCode modal language) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
                  >
                    <svg
                      viewBox="0 0 220 180"
                      fill="none"
                      className="absolute -top-3 -right-3 h-28 w-36 text-black/10 rtl:right-auto rtl:-left-3 rtl:-scale-x-100 dark:text-white/10 sm:h-36 sm:w-44"
                    >
                      <path
                        d="M44 0 C44 70, 102 124, 178 124 L220 124"
                        stroke="currentColor"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M20 0 C20 84, 88 148, 178 148 L220 148"
                        stroke="currentColor"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </div>

                  {/* Header Row + Clear Close Button */}
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <span className="inline-block font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-black/60 dark:text-white/60">
                        {lang === 'ar' ? 'اختر وسيلة الإرسال' : 'CHOOSE HOW TO SEND'}
                      </span>
                      <h2
                        id="inquiry-channel-modal-title"
                        className="mt-2 font-display text-[1.5rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#000000] rtl:leading-[1.22] rtl:tracking-normal dark:text-[#FFFFFF] sm:text-[1.85rem]"
                      >
                        {lang === 'ar'
                          ? 'كيف تفضل إرسال استفسارك؟'
                          : 'Send your inquiry'}
                      </h2>
                      <p
                        id="inquiry-channel-modal-desc"
                        className="mt-2 max-w-[44ch] font-sans text-[13.5px] leading-[1.6] text-black/70 dark:text-white/70 sm:text-[14.5px]"
                      >
                        {hasInquiryDetails
                          ? lang === 'ar'
                            ? 'تم تجهيز تفاصيل استفسارك تلقائياً. اختر القناة المناسبة للمراجعة والإرسال مباشرة.'
                            : 'Your inquiry details are ready. Choose your preferred channel to review and send directly.'
                          : lang === 'ar'
                            ? 'اختر قناة التواصل المفضلة لديك لبدء المحادثة مباشرة مع فريق ArtiCode.'
                            : 'Select your preferred channel to start the conversation directly with the ArtiCode team.'}
                      </p>
                    </div>

                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={handleCloseModal}
                      aria-label={lang === 'ar' ? 'إغلاق النافذة' : 'Close dialog'}
                      className="group/close inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#000000] bg-[#FFFFFF] text-[#000000] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#000000] hover:text-[#FFFFFF] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#FFFFFF] dark:hover:text-[#000000] dark:focus-visible:ring-[#FFFFFF] dark:focus-visible:ring-offset-[#000000]"
                    >
                      <X
                        className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/close:rotate-90 motion-reduce:transition-none"
                        strokeWidth={2}
                      />
                    </button>
                  </div>

                  {/* Compact Prepared Details Preview (shown when the customer entered form details) */}
                  {hasInquiryDetails && (
                    <div className="relative z-10 mt-5 rounded-2xl border border-black/15 bg-black/[0.03] px-4 py-3.5 dark:border-white/15 dark:bg-white/[0.04]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-black/60 dark:text-white/60">
                          {lang === 'ar' ? 'تفاصيل الاستفسار الجاهزة' : 'PREPARED INQUIRY'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-sans text-[11px] font-medium text-black/70 dark:text-white/70">
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                          {lang === 'ar' ? 'مجهّز تلقائياً' : 'Auto-filled'}
                        </span>
                      </div>

                      {summaryItems.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] leading-snug text-[#000000] dark:text-[#FFFFFF]">
                          {summaryItems.map((item) => (
                            <span key={item.label} className="inline-flex items-baseline gap-1.5">
                              <span className="text-black/55 dark:text-white/55">
                                {item.label}:
                              </span>
                              <span
                                dir={item.ltr ? 'ltr' : undefined}
                                className="font-medium"
                              >
                                {item.value}
                              </span>
                            </span>
                          ))}
                        </div>
                      )}

                      {trimmedMessage && (
                        <p className="mt-2 line-clamp-2 border-t border-black/10 pt-2 font-sans text-[12.5px] leading-[1.5] text-black/80 dark:border-white/10 dark:text-white/80">
                          {trimmedMessage}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Two Distinct Contact Channel Cards */}
                  <div className="relative z-10 mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                    {/* Option 1: WhatsApp */}
                    <a
                      href={preparedWhatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setSelectedChannel('whatsapp')}
                      data-inquiry-channel="whatsapp"
                      className="group/opt flex flex-col justify-between rounded-[20px] border border-[#000000] bg-[#000000] p-5 text-[#FFFFFF] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgba(0,0,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:shadow-[0_18px_36px_-14px_rgba(255,255,255,0.28)] dark:focus-visible:ring-[#FFFFFF] dark:focus-visible:ring-offset-[#000000]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-[#FFFFFF] transition-transform duration-300 group-hover/opt:scale-105 dark:bg-black/10 dark:text-[#000000]">
                          <WhatsAppIcon size={21} />
                        </span>
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-[#FFFFFF] transition-transform duration-300 group-hover/opt:translate-x-0.5 group-hover/opt:-translate-y-0.5 rtl:group-hover/opt:-translate-x-0.5 dark:border-black/20 dark:text-[#000000]">
                          <ArrowUpRight
                            className="h-4 w-4 rtl:-scale-x-100"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                      </div>

                      <div className="mt-6">
                        <p className="font-display text-[17px] font-bold leading-tight tracking-[-0.015em]">
                          {lang === 'ar'
                            ? 'إرسال عبر واتساب'
                            : 'Send via WhatsApp'}
                        </p>
                        <p
                          dir="ltr"
                          className="mt-1.5 font-mono text-[12px] tracking-[0.04em] text-white/75 rtl:text-right dark:text-black/70"
                        >
                          {CONTACT_PHONE_DISPLAY}
                        </p>
                        <p className="mt-2.5 font-sans text-[12.5px] leading-[1.45] text-white/75 dark:text-black/70">
                          {lang === 'ar'
                            ? 'يفتح واتساب برسالتك الجاهزة للمراجعة والإرسال الفوري.'
                            : 'Opens WhatsApp with your prepared message ready to review and send.'}
                        </p>
                      </div>
                    </a>

                    {/* Option 2: Email */}
                    <a
                      href={preparedMailtoHref}
                      onClick={() => setSelectedChannel('email')}
                      data-inquiry-channel="email"
                      className="group/opt flex flex-col justify-between rounded-[20px] border border-black/25 bg-[#FFFFFF] p-5 text-[#000000] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#000000] hover:shadow-[0_18px_36px_-16px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] dark:border-white/25 dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:border-[#FFFFFF] dark:hover:shadow-[0_18px_36px_-16px_rgba(255,255,255,0.18)] dark:focus-visible:ring-[#FFFFFF] dark:focus-visible:ring-offset-[#000000]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/15 bg-black/[0.04] text-[#000000] transition-all duration-300 group-hover/opt:scale-105 group-hover/opt:border-[#000000] group-hover/opt:bg-[#000000] group-hover/opt:text-[#FFFFFF] dark:border-white/20 dark:bg-white/[0.06] dark:text-[#FFFFFF] dark:group-hover/opt:border-[#FFFFFF] dark:group-hover/opt:bg-[#FFFFFF] dark:group-hover/opt:text-[#000000]">
                          <Mail className="h-5 w-5" strokeWidth={1.85} />
                        </span>
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/20 text-[#000000] transition-all duration-300 group-hover/opt:translate-x-0.5 group-hover/opt:-translate-y-0.5 group-hover/opt:border-[#000000] group-hover/opt:bg-[#000000] group-hover/opt:text-[#FFFFFF] rtl:group-hover/opt:-translate-x-0.5 dark:border-white/25 dark:text-[#FFFFFF] dark:group-hover/opt:border-[#FFFFFF] dark:group-hover/opt:bg-[#FFFFFF] dark:group-hover/opt:text-[#000000]">
                          <ArrowUpRight
                            className="h-4 w-4 rtl:-scale-x-100"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                      </div>

                      <div className="mt-6">
                        <p className="font-display text-[17px] font-bold leading-tight tracking-[-0.015em]">
                          {lang === 'ar'
                            ? 'إرسال عبر البريد الإلكتروني'
                            : 'Send via Email'}
                        </p>
                        <p
                          dir="ltr"
                          className="mt-1.5 truncate font-mono text-[12px] tracking-[0.02em] text-black/65 rtl:text-right dark:text-white/65"
                        >
                          {CONTACT_EMAIL}
                        </p>
                        <p className="mt-2.5 font-sans text-[12.5px] leading-[1.45] text-black/65 dark:text-white/65">
                          {lang === 'ar'
                            ? 'يفتح تطبيق البريد الإلكتروني مع تعبئة العنوان والموضوع والرسالة.'
                            : 'Opens your default mail app with recipient, subject, and details pre-filled.'}
                        </p>
                      </div>
                    </a>
                  </div>

                  {/* Subtle Confirmation Hint After Selecting a Channel */}
                  {selectedChannel && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="relative z-10 mt-4 flex items-center justify-between gap-3 border-t border-black/10 pt-3.5 text-[12.5px] text-black/75 dark:border-white/10 dark:text-white/75"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                        {selectedChannel === 'whatsapp'
                          ? lang === 'ar'
                            ? 'تم فتح واتساب — راجع رسالتك ثم اضغط إرسال.'
                            : 'WhatsApp opened — review your prepared message and press send.'
                          : lang === 'ar'
                            ? `تم فتح تطبيق البريد موجّهاً إلى ${CONTACT_EMAIL}.`
                            : `Email draft opened addressed to ${CONTACT_EMAIL}.`}
                      </span>
                      <button
                        type="button"
                        onClick={handleCloseModal}
                        className="shrink-0 font-medium text-[#000000] underline underline-offset-4 hover:opacity-75 dark:text-[#FFFFFF]"
                      >
                        {lang === 'ar' ? 'تم' : 'Done'}
                      </button>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}

function cubertoUnderlineInputClass(hasError: boolean): string {
  return [
    'w-full border-0 border-b bg-transparent px-0 py-4 font-sans text-[17px] font-normal tracking-[-0.01em] text-[#000000] placeholder:text-[#000000] transition-colors duration-200 focus:outline-none focus:ring-0 sm:text-[19px] dark:text-[#FFFFFF] dark:placeholder:text-[#FFFFFF]',
    hasError
      ? 'border-[#000000] dark:border-white'
      : 'border-black/25 hover:border-black/50 dark:border-white/25 dark:hover:border-white/50',
  ].join(' ');
}

function FormField({
  id,
  label,
  required,
  optionalLabel,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  optionalLabel?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="block">
      <div className="mb-1 flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="font-sans text-[14px] font-medium tracking-[-0.008em] text-[#000000] dark:text-[#FFFFFF] sm:text-[15px]"
        >
          {label}
          {required && (
            <span
              aria-hidden="true"
              className="ms-1 text-[#000000] dark:text-[#FFFFFF]"
            >
              *
            </span>
          )}
        </label>
        {optionalLabel && (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#000000] dark:text-[#FFFFFF]">
            {optionalLabel}
          </span>
        )}
      </div>
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 font-sans text-xs font-medium text-[#000000] dark:text-[#FFFFFF]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
