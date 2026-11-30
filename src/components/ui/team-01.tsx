'use client';

import { motion } from 'motion/react';
import { Badge } from '@/components/ui/badge';
import { getTeam } from '@/data/content';

export const WhatsAppIcon = ({
  size = 16,
  className,
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12.031 2C6.506 2 2.023 6.479 2.021 12.004c0 1.764.46 3.486 1.335 5.004L2 22l5.122-1.343a9.97 9.97 0 0 0 4.905 1.287h.004c5.524 0 10.008-4.479 10.01-10.004A9.971 9.971 0 0 0 19.115 4.86 9.969 9.969 0 0 0 12.031 2Zm0 18.258h-.003a8.29 8.29 0 0 1-4.228-1.158l-.303-.18-3.144.824.839-3.065-.198-.314a8.273 8.273 0 0 1-1.275-4.427c.002-4.573 3.723-8.293 8.316-8.293a8.268 8.268 0 0 1 5.876 2.435 8.258 8.258 0 0 1 2.433 5.864c-.002 4.574-3.723 8.314-8.313 8.314Zm4.558-6.212c-.25-.125-1.477-.729-1.706-.812-.229-.084-.395-.125-.562.125-.166.25-.645.812-.791.979-.145.166-.291.187-.541.062-.25-.125-1.054-.389-2.008-1.239-.742-.662-1.243-1.48-1.389-1.73-.145-.25-.015-.385.11-.509.112-.112.25-.292.375-.438.124-.145.166-.25.249-.416.083-.167.042-.312-.021-.438-.062-.125-.562-1.353-.77-1.853-.203-.487-.409-.421-.562-.429l-.479-.008c-.166 0-.437.062-.666.312-.229.25-.874.854-.874 2.083s.895 2.416 1.02 2.582c.125.167 1.761 2.689 4.267 3.77.596.257 1.061.411 1.424.526.598.19 1.143.163 1.573.099.48-.072 1.477-.604 1.685-1.187.208-.583.208-1.083.146-1.187-.063-.104-.229-.167-.479-.292Z" />
  </svg>
);

export const LinkedinIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip-linkedin-team01)">
      <path
        d="M13.633 13.633h-2.37V9.92c0-.885-.017-2.025-1.234-2.025-1.235 0-1.424.965-1.424 1.96v3.778h-2.37V5.998H8.51v1.043h.031a2.5 2.5 0 0 1 2.246-1.233c2.403 0 2.846 1.58 2.846 3.637zM3.56 4.954a1.376 1.376 0 1 1 0-2.751 1.376 1.376 0 0 1 0 2.751m1.185 8.679H2.372V5.998h2.373zM14.815.001H1.18A1.17 1.17 0 0 0 0 1.154v13.691A1.17 1.17 0 0 0 1.18 16h13.635A1.17 1.17 0 0 0 16 14.845V1.153A1.17 1.17 0 0 0 14.815 0"
        fill="currentColor"
      />
    </g>
    <defs>
      <clipPath id="clip-linkedin-team01">
        <rect width="16" height="16" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const Team = () => {
  const members = getTeam('en');

  return (
    <section>
      <div className="py-8 sm:py-16 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-8 px-4 sm:px-6 md:gap-16 lg:px-16">
          <motion.div
            initial={{ y: -40, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.8,
              ease: [0.21, 0.47, 0.32, 0.98],
            }}
            className="mx-auto flex max-w-xl flex-col items-center justify-center gap-4 text-center"
          >
            <Badge variant="outline" className="h-auto px-3 py-1 text-sm">
              Team
            </Badge>
            <h2 className="text-3xl font-medium text-[#000000] dark:text-[#FFFFFF] md:text-5xl">
              Meet the creative minds behind our success
            </h2>
          </motion.div>

          <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {members.map((value, index) => (
              <motion.div
                key={value.initials}
                initial={{ y: 40, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.8,
                  delay: index * 0.1,
                  ease: [0.21, 0.47, 0.32, 0.98],
                }}
                className="group flex flex-col items-center justify-center gap-6"
              >
                {value.image ? (
                  <img
                    className="aspect-[4/5] h-full w-full object-cover transition-all duration-300 group-hover:grayscale"
                    src={value.image}
                    alt={value.name}
                  />
                ) : (
                  <div className="flex aspect-[4/5] w-full items-center justify-center border border-black/15 bg-[#FFFFFF] dark:border-white/15 dark:bg-[#000000]">
                    <span className="font-display text-4xl font-light text-[#000000] dark:text-[#FFFFFF]">
                      {value.initials}
                    </span>
                  </div>
                )}
                <div className="flex w-full flex-col items-center justify-center gap-4">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <h3 className="text-2xl font-medium text-[#000000] dark:text-[#FFFFFF]">
                      {value.name}
                    </h3>
                    <p className="text-sm font-normal text-[#000000] dark:text-[#FFFFFF]">
                      {value.role}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href="#contact"
                      className="rounded-full p-2 text-[#000000] hover:bg-black/10 dark:text-[#FFFFFF] dark:hover:bg-white/10"
                    >
                      <WhatsAppIcon size={16} />
                    </a>
                    <a
                      href="#contact"
                      className="rounded-full p-2 text-[#000000] hover:bg-black/10 dark:text-[#FFFFFF] dark:hover:bg-white/10"
                    >
                      <LinkedinIcon size={16} />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Team;
