export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ")
}

export interface GlassCardDataItem {
  id: number;
  title: string;
  description: string;
  color: string;
}

export const cardData: GlassCardDataItem[] = [
  {
    id: 1,
    title: 'YCA Birmingham',
    description:
      'The official platform of the Yemeni Community Association in Birmingham — programmes, events, and legal support services for the community.',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  {
    id: 2,
    title: 'Owis Al-Qarni Waqf',
    description:
      "The digital home of an endowment foundation building sustainable investment vehicles and partner programmes that serve Yemen's development.",
    color: 'rgba(229, 229, 229, 0.8)',
  },
  {
    id: 3,
    title: 'Niola Lounge',
    description:
      'The online presence of a Nile-view lounge in Zamalek, Cairo — coffee, shisha, and an atmosphere worth the visit.',
    color: 'rgba(212, 212, 212, 0.8)',
  },
  {
    id: 4,
    title: 'LQMAH Cafe & Bakery',
    description:
      'A bilingual site for a specialty coffee cafe and bakery in Melvindale, Michigan — menu, atmosphere, and community in two languages.',
    color: 'rgba(240, 240, 240, 0.8)',
  },
  {
    id: 5,
    title: 'Beckah Exchange',
    description:
      "A community marketplace for pre-owned and donated items with live auctions — every purchase supports the Beckah Foundation's mission.",
    color: 'rgba(255, 255, 255, 0.8)',
  },
];

