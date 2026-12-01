import { Bath, Bed, Building2, CalendarDays, Camera, Car, CheckCircle2, Dumbbell, Fence, Maximize, ReceiptText, ShieldCheck, Snowflake, Trees, Wallet, Waves } from 'lucide-react';

import type { Property, PropertyFactKey } from '../../types';
import { getPropertyAreaSqM } from '../../lib/utils';

export const propertySpecificationIcons = {
  check: { Icon: CheckCircle2, ar: 'علامة تحقق', en: 'Check mark' },
  pool: { Icon: Waves, ar: 'مسبح', en: 'Pool' },
  gym: { Icon: Dumbbell, ar: 'صالة رياضية', en: 'Gym' },
  bed: { Icon: Bed, ar: 'غرف النوم', en: 'Bedrooms' },
  bath: { Icon: Bath, ar: 'دورات المياه', en: 'Bathrooms' },
  area: { Icon: Maximize, ar: 'المساحة', en: 'Area' },
  parking: { Icon: Car, ar: 'مواقف السيارات', en: 'Parking' },
  balcony: { Icon: Fence, ar: 'شرفة', en: 'Balcony' },
  garden: { Icon: Trees, ar: 'حديقة', en: 'Garden' },
  building: { Icon: Building2, ar: 'مبنى', en: 'Building' },
  security: { Icon: ShieldCheck, ar: 'أمن وحراسة', en: 'Security' },
  cooling: { Icon: Snowflake, ar: 'تكييف', en: 'Air conditioning' },
  surveillance: { Icon: Camera, ar: 'كاميرا مراقبة', en: 'Security camera' },
  duration: { Icon: CalendarDays, ar: 'المدة', en: 'Duration' },
  investment: { Icon: Wallet, ar: 'مبلغ الاستثمار', en: 'Investment amount' },
  installments: { Icon: ReceiptText, ar: 'طريقة الدفعات', en: 'Payment terms' },
};

export const propertyFactIcons = {
  bedrooms: propertySpecificationIcons.bed,
  bathrooms: propertySpecificationIcons.bath,
  area: propertySpecificationIcons.area,
  parking: propertySpecificationIcons.parking,
};

export function showsPropertyFact(property: Property, key: PropertyFactKey): boolean {
  const value = key === 'area' ? getPropertyAreaSqM(property) : key === 'parking' ? property.features?.parkingSpaces : property[key];
  return !property.features?.hiddenFacts?.includes(key) && typeof value === 'number' && value > 0;
}
