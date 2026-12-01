import { useState, type FormEvent } from 'react';
import type { Language } from '../../types';
import { hardAdminClient } from '../../lib/db/hardAdminClient';
import { notifyListingStatusesSaved, useListingStatuses, type ListingStatusOption } from '../../lib/listingStatuses';

export function CMSListingStatuses({ language }: { language: Language }) {
  const ar = language === 'ar';
  const { statuses, ready, error } = useListingStatuses();
  const [editing, setEditing] = useState<ListingStatusOption>();
  const [arabic, setArabic] = useState('');
  const [english, setEnglish] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2';
  const protectedStatus = editing?.id === 'for-sale' || editing?.id === 'for-rent';

  function select(option?: ListingStatusOption) {
    setEditing(option);
    setArabic(option?.name_ar ?? '');
    setEnglish(option?.name_en ?? '');
    setMessage('');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !arabic.trim() || !english.trim()) return;
    setBusy(true);
    setMessage('');
    try {
      const names = { name_ar: arabic.trim(), name_en: english.trim() };
      const result = editing
        ? await hardAdminClient.from('hard_listing_statuses').update(names).eq('id', editing.id).select('id').single()
        : await hardAdminClient.from('hard_listing_statuses').insert({ id: 'custom-' + crypto.randomUUID(), ...names }).select('id').single();
      if (result.error) throw result.error;
      select();
      notifyListingStatusesSaved();
      setMessage(ar ? 'تم حفظ الحالة ونشرها.' : 'Listing status saved and published.');
    } catch {
      setMessage(ar ? 'تعذر حفظ حالة العرض.' : 'Could not save the listing status.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive() {
    if (busy || !editing || protectedStatus) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await hardAdminClient.from('hard_listing_statuses')
        .update({ active: !editing.active }).eq('id', editing.id).select('id').single();
      if (result.error) throw result.error;
      select();
      notifyListingStatusesSaved();
      setMessage(ar ? 'تم تحديث إتاحة الحالة.' : 'The status availability was updated.');
    } catch {
      setMessage(ar ? 'تعذر تحديث إتاحة الحالة.' : 'Could not update status availability.');
    } finally {
      setBusy(false);
    }
  }

  return <details className="rounded-xl border bg-white p-5 text-sm">
    <summary className="cursor-pointer font-bold">{ar ? 'إدارة حالات عرض العقارات' : 'Manage property listing statuses'}</summary>
    <p className="my-3 text-slate-600">{ar
      ? 'أضف حالة أو غيّر اسمها بالعربية والإنجليزية. إيقاف الحالة يمنع استخدامها في عقارات جديدة ويحفظها للعقارات المرتبطة بها. يمكن تعديل اسم البيع والإيجار، وهما متاحان دائمًا في بحث الرئيسية.'
      : 'Add a status or rename it in Arabic and English. Archiving prevents new assignments while keeping existing listings intact. Sale and rent can be renamed and remain available in home search.'}</p>
    {error && <p role="alert">{ar ? 'تعذر تحميل الحالات. حاول إعادة تحميل الصفحة.' : 'Could not load statuses. Reload to try again.'}</p>}
    {ready && !error && <>
      <label className="block space-y-1">
        <span>{ar ? 'الحالة' : 'Status'}</span>
        <select className={field} value={editing?.id ?? ''} disabled={busy}
          onChange={(event) => select(statuses.find(({ id }) => id === event.target.value))}>
          <option value="">{ar ? 'إضافة حالة جديدة' : 'Add a new status'}</option>
          {statuses.map((option) => <option key={option.id} value={option.id}>
            {ar ? option.name_ar : option.name_en}{option.active ? '' : ar ? ' (متوقفة)' : ' (archived)'}
          </option>)}
        </select>
      </label>
      <form onSubmit={save} className="mt-3 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1"><span>{ar ? 'الاسم بالعربية' : 'Arabic name'}</span>
            <input className={field} value={arabic} onChange={(event) => setArabic(event.target.value)} required maxLength={60} dir="rtl" />
          </label>
          <label className="block space-y-1"><span>{ar ? 'الاسم بالإنجليزية' : 'English name'}</span>
            <input className={field} value={english} onChange={(event) => setEnglish(event.target.value)} required maxLength={60} dir="ltr" />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className="rounded-lg bg-hard-gradient px-3 py-2 font-semibold text-white">
            {editing ? (ar ? 'حفظ التعديل' : 'Save changes') : (ar ? 'إضافة ونشر' : 'Add and publish')}
          </button>
          {editing && !protectedStatus && <button type="button" disabled={busy} onClick={toggleActive} className="rounded-lg border px-3 py-2">
            {editing.active ? (ar ? 'إيقاف الحالة' : 'Archive status') : (ar ? 'إعادة التفعيل' : 'Reactivate status')}
          </button>}
        </div>
      </form>
    </>}
    {message && <p role="status" className="mt-3">{message}</p>}
  </details>;
}
