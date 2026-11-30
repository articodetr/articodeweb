import { useEffect, useState } from 'react';
import { getWhatsAppUrl } from '@/data/contact';
import { useLang } from '@/i18n';
import { subscribeScrollProbe } from '@/lib/scrollProbe';
import { useTheme, type Theme } from '@/theme';

export function WhatsAppButton() {
  const { t } = useLang();
  const { theme: globalPolarity } = useTheme();
  const [visible, setVisible] = useState(false);
  const [surfaceTheme, setSurfaceTheme] = useState<Theme>('dark');

  useEffect(() => {
    return subscribeScrollProbe((snapshot) => {
      setVisible((prev) =>
        prev === snapshot.whatsappVisible ? prev : snapshot.whatsappVisible,
      );
      if (snapshot.whatsappTheme) {
        const nextTheme = snapshot.whatsappTheme;
        setSurfaceTheme((prev) => (prev === nextTheme ? prev : nextTheme));
      }
    });
  }, [globalPolarity]);

  const href = getWhatsAppUrl(t.whatsapp.quickMessage);

  return (
    <div
      className={`${
        surfaceTheme === 'dark' ? 'dark' : ''
      } fixed bottom-5 end-5 z-40 transition-all duration-200 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.whatsapp.chatOnWhatsApp}
        className="group flex h-12 w-12 items-center justify-center rounded-full border border-[#000000] bg-[#000000] text-[#FFFFFF] shadow-[0_10px_28px_rgba(0,0,0,0.2)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#000000] hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] dark:border-white/25 dark:bg-[#000000] dark:text-[#FFFFFF] dark:shadow-[0_12px_32px_rgba(0,0,0,0.65)] dark:hover:border-white dark:hover:bg-[#FFFFFF] dark:hover:text-[#000000] dark:focus-visible:ring-white"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-6 w-6 fill-current transition-transform duration-200 group-hover:scale-105"
        >
          <path d="M12.031 2C6.506 2 2.023 6.479 2.021 12.004c0 1.764.46 3.486 1.335 5.004L2 22l5.122-1.343a9.97 9.97 0 0 0 4.905 1.287h.004c5.524 0 10.008-4.479 10.01-10.004A9.971 9.971 0 0 0 19.115 4.86 9.969 9.969 0 0 0 12.031 2Zm0 18.258h-.003a8.29 8.29 0 0 1-4.228-1.158l-.303-.18-3.144.824.839-3.065-.198-.314a8.273 8.273 0 0 1-1.275-4.427c.002-4.573 3.723-8.293 8.316-8.293a8.268 8.268 0 0 1 5.876 2.435 8.258 8.258 0 0 1 2.433 5.864c-.002 4.574-3.723 8.314-8.313 8.314Zm4.558-6.212c-.25-.125-1.477-.729-1.706-.812-.229-.084-.395-.125-.562.125-.166.25-.645.812-.791.979-.145.166-.291.187-.541.062-.25-.125-1.054-.389-2.008-1.239-.742-.662-1.243-1.48-1.389-1.73-.145-.25-.015-.385.11-.509.112-.112.25-.292.375-.438.124-.145.166-.25.249-.416.083-.167.042-.312-.021-.438-.062-.125-.562-1.353-.77-1.853-.203-.487-.409-.421-.562-.429l-.479-.008c-.166 0-.437.062-.666.312-.229.25-.874.854-.874 2.083s.895 2.416 1.02 2.582c.125.167 1.761 2.689 4.267 3.77.596.257 1.061.411 1.424.526.598.19 1.143.163 1.573.099.48-.072 1.477-.604 1.685-1.187.208-.583.208-1.083.146-1.187-.063-.104-.229-.167-.479-.292Z" />
        </svg>
      </a>
    </div>
  );
}

