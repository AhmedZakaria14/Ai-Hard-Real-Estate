import { MapPin, Phone, Mail } from 'lucide-react';
import type { Language } from '../../types';
import type { OfficeLocation } from '../../types/businessEntities';
import { usePublishedCompanyContent } from './PublishedCompanyContent';
import { LocalizedValue } from './LocalizedValue';
import { ManagedImg } from './ManagedElements';

export function SectorOffices({ language, sector }: { language: Language; sector: 'construction' | 'hvac' | 'group' }) {
  const { offices } = usePublishedCompanyContent();
  const matching = offices.filter(office =>
    office.status === 'published' && (office.sector === sector || office.sector === 'all')
  );
  if (!matching.length) return null;
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <OfficeDirectory language={language} publishedOffices={matching} />
    </div>
  );
}

export function OfficeDirectory({ publishedOffices, language }: { publishedOffices: OfficeLocation[]; language: Language }) {
  if (!publishedOffices.length) return null;
  return (
    <section className="space-y-6" aria-labelledby="published-offices">
      <div className="flex items-center gap-2">
        <MapPin className="h-5 w-5 text-blue-600" aria-hidden="true" />
        <h3 id="published-offices" className="text-2xl sm:text-3xl font-bold text-black font-display-serif">
          {language === 'ar' ? 'فروع ومقرات هارد' : 'HARD Offices'}
        </h3>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {publishedOffices.map((office) => (
          <article key={office.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
            {office.image && (
              <div className="aspect-16/7 bg-slate-100">
                <ManagedImg loading="lazy" copyScope="officeDirectory" src={office.image}
                  alt={office.name[language]} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              </div>
            )}
            <div className="p-5 space-y-3">
              <div>
                <h4 className="text-base font-bold text-black"><LocalizedValue value={office.name[language]} /></h4>
                <p className="text-xs text-slate-500"><LocalizedValue value={office.city[language]} /></p>
              </div>
              <div className="flex items-start gap-2 text-xs text-slate-600">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span><LocalizedValue value={office.address[language]} /></span>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-700">
                {office.phone && <a href={`tel:${office.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-blue-700"><Phone className="h-3.5 w-3.5" /> <bdi>{office.phone}</bdi></a>}
                {office.email && <a href={`mailto:${office.email}`} className="inline-flex items-center gap-1.5 hover:text-blue-700"><Mail className="h-3.5 w-3.5" /> {office.email}</a>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
