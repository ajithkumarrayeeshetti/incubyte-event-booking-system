// Local event image mapping - maps event categories to local image assets
export const CATEGORY_IMAGES: Record<string, string> = {
  Concert: '/images/events/concert.webp',
  Music: '/images/events/music.webp',
  Sports: '/images/events/sports.webp',
  Theatre: '/images/events/theatre.webp',
  Conference: '/images/events/conference.webp',
  Comedy: '/images/events/comedy.webp',
  Workshop: '/images/events/workshop.webp',
  Webinar: '/images/events/default.webp',
  Default: '/images/events/default.webp',
};

export const HERO_IMAGES: Record<string, string> = {
  Concert: '/images/heroes/concert.webp',
  Music: '/images/heroes/music.webp',
  Sports: '/images/heroes/sports.webp',
  Theatre: '/images/heroes/theatre.webp',
  Conference: '/images/heroes/conference.webp',
  Comedy: '/images/heroes/comedy.webp',
  Workshop: '/images/heroes/workshop.webp',
  Webinar: '/images/heroes/default.webp',
  Default: '/images/heroes/default.webp',
};

export function getEventImage(category: string, customUrl?: string): string {
  if (customUrl) return customUrl;
  return CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Default;
}

export function getHeroImage(category: string, customUrl?: string): string {
  if (customUrl) return customUrl;
  return HERO_IMAGES[category] || HERO_IMAGES.Default;
}