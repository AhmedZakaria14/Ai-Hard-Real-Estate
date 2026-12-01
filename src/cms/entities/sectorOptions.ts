import type { SectorScope } from '../../types/businessEntities';

export const sectorOptions = [
  { value: 'group', ar: 'إدارة المجموعة', en: 'Group Administration' },
  { value: 'realestate', ar: 'العقارات', en: 'Real Estate' },
  { value: 'construction', ar: 'المقاولات', en: 'Construction' },
  { value: 'hvac', ar: 'صيانة التكييف', en: 'HVAC Maintenance' },
  { value: 'all', ar: 'كافة القطاعات', en: 'All Sectors' },
] as const satisfies ReadonlyArray<{ value: SectorScope; ar: string; en: string }>;
