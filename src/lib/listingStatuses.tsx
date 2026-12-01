import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Language, ListingStatus, Property } from '../types';
import { hardPublishableKey, hardSupabaseUrl } from './db/hardCatalog';

export type ListingStatusOption = {
  id: ListingStatus;
  name_ar: string;
  name_en: string;
  active: boolean;
};

export const fixedListingStatuses: ListingStatusOption[] = [
  { id: 'for-sale', name_ar: 'للبيع', name_en: 'For Sale', active: true },
  { id: 'for-rent', name_ar: 'للإيجار', name_en: 'For Rent', active: true },
  { id: 'off-plan', name_ar: 'على الخارطة', name_en: 'Off-Plan', active: true },
  { id: 'exclusive', name_ar: 'حصري', name_en: 'Exclusive', active: true },
  { id: 'new-launch', name_ar: 'إطلاق جديد', name_en: 'New Launch', active: true },
];

export function parseListingStatus(value: string): ListingStatus | 'all' {
  if (fixedListingStatuses.some(({ id }) => id === value) || /^custom-[a-z0-9][a-z0-9-]{0,47}$/.test(value)) {
    return value as ListingStatus;
  }
  return 'all';
}

export function listingStatusLabel(id: string, language: Language, statuses = fixedListingStatuses) {
  const option = statuses.find((item) => item.id === id);
  return option ? option[language === 'ar' ? 'name_ar' : 'name_en'] : id;
}

export function listingStatusFilters(statuses: ListingStatusOption[], properties: Property[]) {
  const used = new Set(properties.map(({ status }) => status));
  return statuses.filter(({ id, active }) => active || used.has(id));
}

const eventName = 'hard-listing-statuses-saved';
export function notifyListingStatusesSaved() {
  window.dispatchEvent(new Event(eventName));
}

const ListingStatusesContext = createContext({ statuses: fixedListingStatuses, ready: false, error: false });

export function ListingStatusesProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState({ statuses: fixedListingStatuses, ready: false, error: false });
  useEffect(() => {
    let request: AbortController | undefined;
    async function refresh() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const url = hardSupabaseUrl + '/rest/v1/hard_listing_statuses?select=id,name_ar,name_en,active&order=created_at.asc,id.asc';
        const response = await fetch(url, {
          headers: { apikey: hardPublishableKey }, cache: 'no-store', signal: controller.signal,
        });
        if (!response.ok) throw new Error('Could not load listing statuses');
        const records: ListingStatusOption[] = await response.json();
        const statuses = fixedListingStatuses.map((option) => records.find(({ id }) => id === option.id) ?? option);
        statuses.push(...records.filter(({ id }) => id.startsWith('custom-')));
        if (!controller.signal.aborted) setData({ statuses, ready: true, error: false });
      } catch {
        if (!controller.signal.aborted) setData((previous) => ({ ...previous, error: true }));
      }
    }
    void refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener(eventName, refresh);
    return () => {
      request?.abort();
      window.removeEventListener('focus', refresh);
      window.removeEventListener(eventName, refresh);
    };
  }, []);
  return <ListingStatusesContext.Provider value={data}>{children}</ListingStatusesContext.Provider>;
}

export function useListingStatuses() {
  return useContext(ListingStatusesContext);
}
