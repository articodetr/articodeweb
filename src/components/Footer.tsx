import { Mail, Phone } from 'lucide-react';
import { CubertoText } from '@/components/motion';
import { EvervaultBackground } from '@/components/ui/evervault-background';
import { TextHoverEffect } from '@/components/ui/hover-footer';
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button';
import { WhatsAppIcon } from '@/components/ui/team-01';
import type { Route } from '@/hooks/useRouter';
import { useLang } from '@/i18n';
import { LOGO_ASSETS } from '@/lib/imagePreload';
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_HREF,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  getWhatsAppUrl,
} from '@/data/contact';
import { useSectionTheme } from '@/theme';

export function Footer({
  navigate,
  onOpenContactPage,
  className = '',
}: {
  navigate: (r: Route) => void;
  onOpenContactPage?: () => void;
  className?: string;
}) {
  const year = new Date().getFullYear();
  const { lang, t } = useLang();
  const sectionTheme = useSectionTheme('footer');
  const whatsappUrl = getWhatsAppUrl(t.whatsapp.quickMessage);
  const whatsappLabel = lang === 'ar' ? 'واتساب' : 'WhatsApp';

  const navItems: {
    id: Route;
    code: string;
    label: string;
    pulse?: boolean;
  }[] = [
    { id: 'home', code: '01', label: t.nav.home },
    { id: 'expertise', code: '02', label: t.nav.expertise },
    { id: 'projects', code: '03', label: t.nav.projects },
    { id: 'about', code: '04', label: t.nav.about },
    { id: 'contact', code: '05', label: t.nav.contact, pulse: true },
  ];

  const handleOpenContact = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    if (onOpenContactPage) {
      onOpenContactPage();
    } else {
      navigate('contact');
    }
  };

  return (
    <footer
      data-section-theme={sectionTheme}
      className={`${
        sectionTheme === 'dark' ? 'dark' : ''
      } relative overflow-clip bg-[#FFFFFF] px-3 py-6 text-[#000000] transition-colors duration-300 dark:bg-[#000000] dark:text-[#FFFFFF] sm:px-6 sm:py-8 lg:px-8 lg:py-10 ${className}`}
    >
      {sectionTheme === 'dark' && (
        <EvervaultBackground
          tone="dark"
          spotRadius={170}
          anchor="section"
        />
      )}

      {/* HoverFooter Architectural Monochrome Shell */}
      <div className="container-x relative z-10 overflow-hidden rounded-3xl border border-black/15 bg-transparent dark:border-white/15">
        <div className="relative z-40 mx-auto max-w-7xl px-6 pt-10 pb-8 sm:px-10 sm:pt-12 sm:pb-10 lg:px-14 lg:pt-14 lg:pb-12">
          <div className="grid grid-cols-1 gap-10 pb-10 md:grid-cols-2 md:gap-10 lg:grid-cols-12 lg:gap-12 lg:pb-12">
            {/* Column 1: Brand Identity & Studio Description */}
            <div className="flex flex-col space-y-4 text-start lg:col-span-4">
              <a
                href="#home"
                onClick={(event) => {
                  event.preventDefault();
                  navigate('home');
                }}
                className="group inline-flex w-fit items-center gap-3"
              >
                <span className="flex h-10 w-auto shrink-0 items-center justify-center sm:h-11">
                  <picture className="contents">
                    <source type="image/webp" srcSet={LOGO_ASSETS.black.webp} />
                    <img
                      src={LOGO_ASSETS.black.png}
                      alt="ArtiCode"
                      width={44}
                      height={40}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03] dark:hidden"
                    />
                  </picture>
                  <picture className="contents">
                    <source type="image/webp" srcSet={LOGO_ASSETS.white.webp} />
                    <img
                      src={LOGO_ASSETS.white.png}
                      alt="ArtiCode"
                      width={44}
                      height={40}
                      loading="lazy"
                      decoding="async"
                      className="hidden h-full w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03] dark:block"
                    />
                  </picture>
                </span>
                <div className="flex flex-col text-start" dir="ltr">
                  <span className="font-display text-2xl font-extrabold leading-none tracking-[-0.035em] text-[#000000] dark:text-[#FFFFFF]">
                    Arti<span className="text-brand-gradient">Code</span>
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#000000] dark:text-[#FFFFFF]">
                    Systems &amp; AI
                  </span>
                </div>
              </a>

              <CubertoText
                as="p"
                duration={1.5}
                staggerAmount={0.48}
                className="max-w-sm font-sans text-sm leading-relaxed text-[#000000] rtl:leading-[1.78] rtl:tracking-normal dark:text-[#FFFFFF]"
              >
                {t.footer.blurb}
              </CubertoText>
            </div>

            {/* Column 2: Architectural Navigation Index */}
            <div className="text-start lg:col-span-2">
              <h4 className="mb-5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#000000] dark:text-[#FFFFFF] sm:mb-6">
                {t.footer.navigate}
              </h4>
              <ul className="space-y-3 text-sm">
                {navItems.map((l) => (
                  <li key={l.id} className="relative w-fit">
                    <a
                      href={`#${l.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        navigate(l.id);
                      }}
                      className="group inline-flex items-center gap-2.5 text-[#000000] transition-colors duration-200 hover:underline dark:text-[#FFFFFF]"
                    >
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] font-medium text-[#000000] transition-colors duration-200 dark:text-[#FFFFFF]"
                      >
                        {l.code}
                      </span>
                      <span className="font-semibold">{l.label}</span>
                    </a>
                    {l.pulse && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 -end-3.5 h-1.5 w-1.5 animate-pulse rounded-full bg-[#000000] dark:bg-[#FFFFFF]"
                      />
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Direct Contact Channels */}
            <div className="text-start lg:col-span-3">
              <h4 className="mb-5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#000000] dark:text-[#FFFFFF] sm:mb-6">
                {t.contact.directContact}
              </h4>
              <ul className="space-y-4 text-sm">
                <li>
                  <a
                    href={CONTACT_EMAIL_HREF}
                    aria-label={`${t.contact.emailLabel}: ${CONTACT_EMAIL}`}
                    className="group inline-flex items-center gap-3 text-[#000000] transition-colors duration-200 hover:underline dark:text-[#FFFFFF]"
                  >
                    <span className="saddah-btn saddah-btn-secondary h-8 w-8 shrink-0">
                      <Mail className="h-3.5 w-3.5" />
                    </span>
                    <bdi dir="ltr" className="font-mono text-xs font-medium sm:text-[13px]">
                      {CONTACT_EMAIL}
                    </bdi>
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT_PHONE_HREF}
                    aria-label={`${t.contact.phoneLabel}: ${CONTACT_PHONE_DISPLAY}`}
                    className="group inline-flex items-center gap-3 text-[#000000] transition-colors duration-200 hover:underline dark:text-[#FFFFFF]"
                  >
                    <span className="saddah-btn saddah-btn-secondary h-8 w-8 shrink-0">
                      <Phone className="h-3.5 w-3.5" />
                    </span>
                    <bdi
                      dir="ltr"
                      className="font-mono text-xs font-medium tabular-nums sm:text-[13px]"
                    >
                      {CONTACT_PHONE_DISPLAY}
                    </bdi>
                  </a>
                </li>
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t.whatsapp.chatOnWhatsApp}
                    className="group inline-flex items-center gap-3 text-[#000000] transition-colors duration-200 hover:underline dark:text-[#FFFFFF]"
                  >
                    <span className="saddah-btn saddah-btn-secondary h-8 w-8 shrink-0">
                      <WhatsAppIcon size={14} className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-semibold">{whatsappLabel}</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Start a Project Callout */}
            <div className="text-start lg:col-span-3">
              <h4 className="mb-5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#000000] dark:text-[#FFFFFF] sm:mb-6">
                {t.footer.startProject}
              </h4>
              <CubertoText
                as="p"
                duration={1.45}
                staggerAmount={0.45}
                className="text-sm leading-relaxed text-[#000000] dark:text-[#FFFFFF]"
              >
                {t.footer.startBlurb}
              </CubertoText>
              <a
                href="/contact"
                onClick={handleOpenContact}
                className="mt-5 inline-block w-full rounded-full focus-visible:outline-none sm:w-auto"
              >
                <InteractiveHoverButton
                  text={t.footer.getInTouch}
                  className="w-full px-5 py-2.5 text-xs sm:w-auto"
                />
              </a>
            </div>
          </div>

          <hr className="my-6 border-t border-black/15 dark:border-white/15 sm:my-8" />

          {/* Footer Bottom Bar: Direct Channels, Availability & Copyright */}
          <div className="flex flex-col items-center justify-between gap-4 text-xs text-[#000000] dark:text-[#FFFFFF] md:flex-row">
            {/* Quick Channel Icons */}
            <div className="flex items-center gap-3 text-[#000000] dark:text-[#FFFFFF]">
              <a
                href={CONTACT_EMAIL_HREF}
                aria-label={`${t.contact.emailLabel}: ${CONTACT_EMAIL}`}
                className="saddah-btn saddah-btn-secondary h-9 w-9 shrink-0"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={CONTACT_PHONE_HREF}
                aria-label={`${t.contact.phoneLabel}: ${CONTACT_PHONE_DISPLAY}`}
                className="saddah-btn saddah-btn-secondary h-9 w-9 shrink-0"
              >
                <Phone className="h-4 w-4" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.whatsapp.chatOnWhatsApp}
                className="saddah-btn saddah-btn-secondary h-9 w-9 shrink-0"
              >
                <WhatsAppIcon size={16} className="h-4 w-4" />
              </a>
              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-black/20 dark:bg-white/20"
              />
              <p className="inline-flex items-center gap-2 font-mono text-[11px]">
                <span className="inline-block h-2 w-2 rounded-full bg-[#000000] dark:bg-[#FFFFFF]" />
                <span>{t.footer.available}</span>
              </p>
            </div>

            {/* Copyright */}
            <p className="text-center font-mono text-[11px] md:text-end">
              &copy; {year} {t.footer.copyright}
            </p>
          </div>
        </div>

        {/* Interactive Monochrome SVG TextHoverEffect Signature */}
        <div
          dir="ltr"
          className="relative z-30 -mt-10 -mb-8 flex h-[9.5rem] w-full items-center justify-center sm:-mt-16 sm:-mb-12 sm:h-[14rem] lg:-mt-36 lg:-mb-24 lg:h-[24rem]"
        >
          <TextHoverEffect text="ARTICODE" className="z-30" />
        </div>
      </div>
    </footer>
  );
}
