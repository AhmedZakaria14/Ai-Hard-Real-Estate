import { hardAdminClient } from './hardAdminClient';
import { hardPublishableKey, hardSupabaseUrl } from './hardCatalog';
import { assertMediaReady } from '../mediaSaveGuard';

export type SectorSection =
  | { sector: 'portal'; key: 'landing' }
  | { sector: 'construction'; key: 'hero' | 'company' | 'stages' | 'offices' | 'services' }
  | { sector: 'realestate'; key: 'hero' | 'service_media' | 'property_types' | 'property_cities' | 'site_text' | 'page_media' | 'seo' | 'legal' }
  | { sector: 'hvac'; key: 'hero' | 'hours_contact' | 'booking_copy' | 'service_areas' | 'work_gallery' | 'gallery_categories' | 'maintenance_guide' | 'reviews' | 'faq' };

const refreshEvent = 'hard-sector-section-saved';

export async function readSectorSection<T>({ sector, key }: SectorSection, signal?: AbortSignal): Promise<T | null> {
  const params = new URLSearchParams({ sector: 'eq.' + sector, section_key: 'eq.' + key, select: 'body', limit: '1' });
  const response = await fetch(hardSupabaseUrl + '/rest/v1/hard_sector_sections?' + params, {
    headers: { apikey: hardPublishableKey }, cache: 'no-store', signal,
  });
  if (!response.ok) throw new Error('Could not load the sector section');
  const rows: { body: T }[] = await response.json();
  return rows[0]?.body ?? null;
}

export function subscribeSectorSection<T>(section: SectorSection, fallback: T, callback: (data: T) => void) {
  const controller = new AbortController();
  let generation = 0;
  async function refresh() {
    const request = ++generation;
    try {
      const data = await readSectorSection<T>(section, controller.signal);
      if (!controller.signal.aborted && request === generation) callback(data ?? fallback);
    } catch (error) {
      if (!controller.signal.aborted) console.warn('Could not load the database sector section', error);
    }
  }
  function onSaved(event: Event) {
    const changed = (event as CustomEvent<SectorSection>).detail;
    if (changed?.sector === section.sector && changed.key === section.key) void refresh();
  }
  function onStorage(event: StorageEvent) { if (event.key === refreshEvent) void refresh(); }
  window.addEventListener(refreshEvent, onSaved);
  window.addEventListener('focus', refresh);
  window.addEventListener('storage', onStorage);
  void refresh();
  return () => {
    controller.abort();
    window.removeEventListener(refreshEvent, onSaved);
    window.removeEventListener('focus', refresh);
    window.removeEventListener('storage', onStorage);
  };
}

export async function saveSectorSection({ sector, key }: SectorSection, body: object) {
  assertMediaReady();
  const { error } = await hardAdminClient.from('hard_sector_sections').upsert({
    sector, section_key: key, body, updated_at: new Date().toISOString(),
  }, { onConflict: 'sector,section_key' });
  if (error) throw error;
  notifySectorSectionSaved({ sector, key } as SectorSection);
}

export function notifySectorSectionSaved(section: SectorSection) {
  window.dispatchEvent(new CustomEvent(refreshEvent, { detail: section }));
  try { localStorage.setItem(refreshEvent, JSON.stringify({ ...section, at: Date.now() })); } catch { /* Refresh on focus remains available. */ }
}
