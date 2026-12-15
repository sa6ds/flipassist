export type UserBadge = {
  name: string;
  badgeClass: string;
  description: string;
};

const DAYS_PER_MONTH = 30;

/** Ordered from longest membership to shortest; the first match wins. */
const BADGE_TIERS: (UserBadge & { minMonths: number })[] = [
  {
    minMonths: 120,
    name: "IMMORTAL",
    badgeClass: "badge-immortal animate-cosmic",
    description: "A mythical being with cosmic powers, 10+ years of wisdom",
  },
  {
    minMonths: 84,
    name: "CELESTIAL",
    badgeClass: "badge-celestial animate-aurora",
    description: "Ascended to celestial status after 7+ years",
  },
  {
    minMonths: 60,
    name: "LEGENDARY",
    badgeClass: "badge-legendary animate-flames",
    description: "A true veteran blazing with 5+ years of glory",
  },
  {
    minMonths: 36,
    name: "MASTER",
    badgeClass: "badge-master animate-sparkle",
    description: "Mastered the craft over 3+ years",
  },
  {
    minMonths: 24,
    name: "VETERAN",
    badgeClass: "badge-veteran animate-shine",
    description: "Battle-hardened veteran of 2+ years",
  },
  {
    minMonths: 18,
    name: "EXPERT",
    badgeClass: "badge-expert animate-pulse",
    description: "Skilled expert with 1.5+ years of mastery",
  },
  {
    minMonths: 12,
    name: "PRO",
    badgeClass: "badge-pro animate-glow",
    description: "Professional with 1+ year of dedication",
  },
  {
    minMonths: 6,
    name: "INTERMEDIATE",
    badgeClass: "badge-intermediate animate-fade",
    description: "Rising star for 6+ months",
  },
  {
    minMonths: 3,
    name: "APPRENTICE",
    badgeClass: "badge-apprentice",
    description: "Dedicated learner for 3+ months",
  },
  {
    minMonths: 1,
    name: "BEGINNER",
    badgeClass: "badge-beginner",
    description: "Started their journey",
  },
  {
    minMonths: 0,
    name: "ROOKIE",
    badgeClass: "badge-rookie",
    description: "Fresh and ready to start",
  },
];

export const getUserBadge = (createdAt?: string): UserBadge => {
  const createdMs = createdAt ? new Date(createdAt).getTime() : Date.now();
  const months =
    (Date.now() - createdMs) / (1000 * 60 * 60 * 24 * DAYS_PER_MONTH);

  const { minMonths, ...badge } =
    BADGE_TIERS.find((tier) => months >= tier.minMonths) ??
    BADGE_TIERS[BADGE_TIERS.length - 1];
  return badge;
};
