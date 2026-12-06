import { byExportId, formatCsv, formatExportPrice } from '../../lib/csv';
import type { Property } from '../../types';
import { getLocalizedText, getPropertyAreaSqM } from '../../lib/utils';

const columns: [string, (property: Property) => string | number][] = [
  ['ID', (property) => property.exportReference ?? property.id],
  ['Title EN', (property) => getLocalizedText(property.title, 'en')],
  ['Title AR', (property) => getLocalizedText(property.title, 'ar')],
  ['Type', (property) => property.type],
  ['Status', (property) => property.status],
  ['Price SAR', (property) => formatExportPrice(property.price?.sar)],
  ['Rental Period', (property) => property.price?.period ?? ''],
  ['City EN', (property) => getLocalizedText(property.location.city, 'en')],
  ['City AR', (property) => getLocalizedText(property.location.city, 'ar')],
  ['District EN', (property) => getLocalizedText(property.location.area, 'en')],
  ['District AR', (property) => getLocalizedText(property.location.area, 'ar')],
  ['Bedrooms', (property) => property.bedrooms],
  ['Area SqM', getPropertyAreaSqM],
  ['Featured', (property) => property.featured ? 'Yes' : 'No'],
];

export function propertiesCSV(properties: Property[]): string {
  return formatCsv([
    columns.map(([name]) => name),
    ...[...properties].sort(byExportId).map((property) => columns.map(([, value]) => value(property))),
  ]);
}
