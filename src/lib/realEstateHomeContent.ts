import type { ServiceDetail } from '../types';
import { mockServices } from '../data/mockData';

export const realEstateHeroSection = { sector: 'realestate', key: 'hero' } as const;
export const realEstateServiceMediaSection = { sector: 'realestate', key: 'service_media' } as const;

export const defaultRealEstateHero = {
  bgImageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2200&q=90',
};

export type ServiceMedia = Record<string, Partial<ServiceDetail> & { bgImageUrl: string; stats: { value: string; label?: { ar: string; en: string } }[] }>;

export const defaultRealEstateServiceMedia: ServiceMedia = Object.fromEntries(
  mockServices.map((service) => [
    service.id,
    { ...service, bgImageUrl: service.image, stats: service.stats },
  ]),
);

export function newRealEstateService(id: string): ServiceDetail & { bgImageUrl: string } {
  return {
    id, slug: id, tag: { ar: '', en: '' }, title: { ar: '', en: '' },
    subtitle: { ar: '', en: '' }, description: { ar: '', en: '' }, image: '', bgImageUrl: '',
    stats: Array.from({ length: 3 }, () => ({ value: '', label: { ar: '', en: '' } })),
    features: [],
    actionType: 'contact', actionText: { ar: 'اتصل بنا', en: 'Contact us' },
  };
}

export function resolveRealEstateServices(media: ServiceMedia) {
  return [...new Set([...Object.keys(defaultRealEstateServiceMedia), ...Object.keys(media)])].map((id) => {
    const base = mockServices.find((service) => service.id === id) ?? newRealEstateService(id);
    const record = media[id];
    const savedStats = record?.stats ?? [];
    const stats = Array.from({ length: Math.max(base.stats.length, savedStats.length) }, (_, index) => {
      const saved = savedStats[index];
      const fallback = base.stats[index];
      return { value: saved?.value ?? fallback?.value ?? '', label: saved?.label ?? fallback?.label ?? { ar: '', en: '' } };
    });
    return { ...base, ...record, id, stats };
  });
}

export function publicRealEstateImage(value: unknown, fallback: string) {
  if (typeof value !== 'string' || /[\\\s]|\/object\/sign\//i.test(value)) return fallback;
  return /^(https:\/\/|\/(?!\/))/i.test(value) ? value : fallback;
}
