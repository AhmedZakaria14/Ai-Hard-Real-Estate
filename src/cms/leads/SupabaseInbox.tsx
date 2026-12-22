import VisitBoard from './VisitBoard';
import type { CMSTab } from '../CMSLayout';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { Inbox, CalendarDays, RefreshCw, Archive, ArchiveRestore, Paperclip } from 'lucide-react';
import { downloadCsv, formatExportTimestamp } from '../../lib/csv';
import SupabaseDataExport from '../catalog/SupabaseDataExport';
import SupabaseOperations from './SupabaseOperations';
import { CMSCalculatorConfig } from '../calculators/CMSCalculatorConfig';
import SupabaseSectorSections from '../catalog/SupabaseSectorSections';
import { useEffect, useState } from 'react';
import type { Language } from '../../types';

import { CMSMediaLibrary } from '../components/CMSMediaLibrary';
import SupabaseArticleEditor from '../catalog/SupabaseArticleEditor';
import { hardAdminClient as client } from '../../lib/db/hardAdminClient';

const pageSize = 25;
const statusLabels = { new: 'جديد', contacted: 'تم التواصل', closed: 'مغلق' };

type PrivateAttachment = { id: string; backend: 'supabase'; fileName: string; storagePath: string };
function attachmentsFor(payload: Record<string, unknown>): PrivateAttachment[] {
  if (!Array.isArray(payload.attachments)) return [];
  return payload.attachments.filter((item): item is PrivateAttachment =>
    item?.backend === 'supabase' && typeof item.id === 'string' &&
    typeof item.fileName === 'string' && item.storagePath === 'submissions/' + item.id
  );
}

export type Submission = {
  visit_plan?: Record<string,string> | null;
  id: string;
  tracking_code: string;
  sector: string;
  form_type: string;
  received_at: string;
  archived_at: string | null;
  status: keyof typeof statusLabels;
  status_history: { at: string; from: keyof typeof statusLabels; to: keyof typeof statusLabels }[];
  payload: Record<string, unknown>;
};

function contactDetails(payload: Submission['payload']) {
  const details = payload.details as { subject?: unknown; inquiryTypeLabel?: { ar?: unknown } } | undefined;
  return {
    subject: typeof details?.subject === 'string' ? details.subject : '',
    inquiryType: typeof details?.inquiryTypeLabel?.ar === 'string' ? details.inquiryTypeLabel.ar : '',
  };
}

const sections = {
  requests: 'الطلبات',
  appointments: 'المواعيد والمعاينات',
  articles: 'المقالات المنشورة',
  projects: 'المشاريع العقارية',
  properties: 'العقارات',
  construction_projects: 'مشاريع الإنشاءات',
  hvac_services: 'خدمات التكييف',
  media: 'مكتبة الوسائط',
  calculators: 'حاسبات التكلفة والتقديرات',
  sector_sections: 'محتوى القطاعات',
  archive: 'أرشيف الطلبات',
  reports: 'التقارير',
  notifications: 'الإشعارات',
  backup: 'تصدير البيانات',
} as const;

export type OperationsSection = keyof typeof sections;

export function readOperationsSection(value: string | null): OperationsSection | null {
  return value && Object.hasOwn(sections, value) ? value as OperationsSection : null;
}

export default function OperationsWorkspace({ initialSection, adminEmail, language, navigate }: {
  initialSection: OperationsSection;
  navigate?: (tab: CMSTab) => void;
  adminEmail: string;
  language: Language;
}) {
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [rows, setRows] = useState<Submission[]>([]);
  const [view, setView] = useState(initialSection);
  const [page, setPage] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const isAppointments = view === 'appointments';
  const isArchive = view === 'archive';
  const isIntake = view === 'requests' || isAppointments || isArchive;
  function intakeQuery() {
    const query = client.from('hard_form_submissions')
      .select('id,tracking_code,sector,form_type,received_at,payload,status,status_history,archived_at,visit_plan')
      .neq('form_type', 'newsletter_signup');
    if (isArchive) query.not('archived_at', 'is', null);
    else query.is('archived_at', null);
    if (isAppointments) query.or('form_type.eq.book_viewing,and(form_type.eq.hvac_service,payload->details->>date.not.is.null)');
    return query.order('received_at', { ascending: false }).order('id');
  }

  useEffect(() => {
    if (!isIntake) {
      setBusy(false);
      setRows([]);
      return;
    }
    const controller = new AbortController();
    setBusy(true);
    setError('');
    setRows([]);
    const load = async () => {
      try {
        const size = isAppointments ? 100 : pageSize;
        const batch: Submission[] = [];
        for (let offset = page * size; ; offset += size) {
          const { data, error } = await intakeQuery().range(offset, offset + size - 1).abortSignal(controller.signal);
          if (controller.signal.aborted) return;
          if (error) throw error;
          batch.push(...(data ?? []));
          if (!isAppointments || !data || data.length < size) break;
        }
        setRows(batch);
      } catch {
        if (!controller.signal.aborted) setError('تعذر تحميل الطلبات. حاول مرة أخرى.');
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [isAppointments, isArchive, isIntake, page, refresh]);

  async function exportRequests() {
    if (exporting || !isIntake) return;
    setError('');
    setExporting(true);
    try {
      const { data: identity, error: authError } = await client.auth.getUser();
      if (authError || identity.user?.app_metadata.hard_role !== 'superadmin') throw new Error('Administrator required');
      const entries: Submission[] = [];
      const limit = 100;
      for (let offset = 0; ; offset += limit) {
        const { data, error: readError } = await intakeQuery().range(offset, offset + limit - 1);
        if (readError) throw readError;
        entries.push(...(data ?? []));
        if ((data?.length ?? 0) < limit) break;
      }
      if (!entries.length) {
        setError('لا توجد طلبات في هذا القسم للتصدير.');
        return;
      }
      const headers = ['Tracking Code', 'Sector', 'Form', 'Received At (Asia/Riyadh)', 'Status', 'Name', 'Email', 'Phone', 'Subject', 'Inquiry Type', 'Message'];
      const filename = isAppointments ? 'HARD_Appointments_' : 'HARD_Requests_';
      downloadCsv(filename + new Date().toISOString().slice(0, 10) + '.csv', [headers,
        ...entries.map((row) => [row.tracking_code, row.sector, row.form_type, formatExportTimestamp(row.received_at), row.status,
          row.payload.name ?? '', row.payload.email ?? '', row.payload.phone ?? '', contactDetails(row.payload).subject, contactDetails(row.payload).inquiryType, row.payload.message ?? ''])]);
    } catch {
      setError('تعذّر تصدير الطلبات. حاول مرة أخرى.');
    } finally {
      setExporting(false);
    }
  }

  async function downloadAttachment(attachment: PrivateAttachment) {
    setError('');
    const safeName = attachment.fileName.replace(/[\/:*?"<>|]/g, '_');
    const { data, error: fileError } = await client.storage.from('hard-form-attachments')
      .download(attachment.storagePath);
    if (fileError || !data) {
      setError('تعذر فتح المرفق الخاص.');
      return;
    }
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeName;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }

  async function archiveRequest(id: string, archive: boolean) {
    setBusy(true);
    setError('');
    try {
      const { error: archiveError } = await client.from('hard_form_submissions')
        .update({ archived_at: archive ? new Date().toISOString() : null })
        .eq('id', id).select('id').single();
      if (archiveError) throw archiveError;
      setRefresh((value) => value + 1);
    } catch {
      setError('تعذر تغيير حالة الأرشفة.');
    } finally {
      setBusy(false);
    }
  }

  async function updateStatus(id: string, status: Submission['status']) {
    setBusy(true);
    setError('');
    try {
      const { data, error: updateError } = await client.from('hard_form_submissions')
        .update({ status }).eq('id', id).select('id,status,status_history').single();
      if (updateError) throw updateError;
      setRows((current) => current.map((row) => row.id === id ? { ...row, ...data } : row));
    } catch {
      setError('تعذر حفظ حالة الطلب.');
    } finally {
      setBusy(false);
    }
  }

  const renderRequest = (row: Submission) => <article key={row.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-extrabold text-slate-900">{String(row.payload.name || row.tracking_code)}</h2>
        <p><bdi>{row.tracking_code} · {row.sector} · {row.form_type}</bdi></p>
        <p><bdi>{new Date(row.received_at).toLocaleString('ar-SA-u-nu-latn')} · {String(row.payload.email || '')} · {String(row.payload.phone || '')}</bdi></p>
        {contactDetails(row.payload).subject && <p>الموضوع · {contactDetails(row.payload).subject}</p>}
        {contactDetails(row.payload).inquiryType && <p>نوع الاستفسار · {contactDetails(row.payload).inquiryType}</p>}
        {typeof row.payload.message === 'string' && <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">{row.payload.message}</p>}
        {attachmentsFor(row.payload).map((attachment) => (
          <button key={attachment.id} type="button" className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-40"
            onClick={() => void downloadAttachment(attachment)}><Paperclip className="h-3.5 w-3.5" />تنزيل {attachment.fileName}</button>
        ))}
        <label className="block">الحالة{' '}
          <SearchableSelect value={row.status} disabled={busy} onChange={(event) => void updateStatus(row.id, event.target.value as Submission['status'])} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none">
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </SearchableSelect>
        </label>
        <button type="button" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-40"
          onClick={() => void archiveRequest(row.id, !isArchive)}>{isArchive ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}{isArchive ? 'استعادة إلى الطلبات' : 'نقل إلى الأرشيف'}</button>
        {row.status_history.length > 0 && <details>
          <summary>سجل تغييرات الحالة</summary>
          <ul>{row.status_history.map((change, index) => <li key={index}>{new Date(change.at).toLocaleString('ar-SA-u-nu-latn')} · {statusLabels[change.from]} ← {statusLabels[change.to]}</li>)}</ul>
        </details>}
      </article>;

  return <section dir="rtl" className="space-y-5 text-slate-900">
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-red-700">{error}</p>}
    {isAppointments && <VisitBoard rows={rows} busy={busy} ar={language==='ar'} refresh={()=>setRefresh(v=>v+1)} renderRequest={renderRequest} navigate={navigate} error={error} />}
    <details key={'operations-nav-' + view} open={!isAppointments}>
      <summary className="cursor-pointer text-sm font-semibold py-2">{language==='ar'?'أقسام العمليات':'Operations'}</summary>
    {!isAppointments && <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          {isAppointments ? <CalendarDays className="h-5 w-5" /> : <Inbox className="h-5 w-5" />}
        </span>
        <h2 className="text-lg font-extrabold text-slate-900">{sections[view]}</h2>
      </div>
    </div>}

    <nav aria-label="أقسام العمليات" className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
      {(Object.keys(sections) as OperationsSection[]).map((section) => (
        <button
          key={section}
          type="button"
          aria-pressed={view === section}
          onClick={() => {
            setPage(0);
            setError('');
            setView(section);
          }}
          className={`rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${view === section ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
        >
          {sections[section]}
        </button>
      ))}
    </nav>
    {!isAppointments && (isIntake || view === 'reports' || view === 'notifications') && (
      <button type="button" onClick={() => setRefresh((value) => value + 1)} disabled={busy}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold"><RefreshCw className="me-2 inline h-4 w-4" />تحديث</button>
    )}
    </details>
      {view === 'backup' ? <SupabaseDataExport /> : view === 'reports' || view === 'notifications' ? <SupabaseOperations key={view} section={view} refresh={refresh} /> : view === 'calculators' ? <CMSCalculatorConfig language={language} adminEmail={adminEmail} /> : view === 'sector_sections' ? <SupabaseSectorSections /> : view === 'media' ? <CMSMediaLibrary language={language} /> : view !== 'requests' && view !== 'appointments' && view !== 'archive' ? <SupabaseArticleEditor key={view} client={client} collection={view === 'articles' ? 'blog_posts' : view} /> : <>
      {view === 'requests' && <details className="rounded-lg border border-blue-200 bg-blue-50/60 p-4 text-sm">
        <summary className="cursor-pointer font-semibold text-blue-900">أين تظهر الطلبات المرسلة من الموقع؟</summary>
        <div className="mt-2 space-y-2 leading-6 text-slate-700">
          <p>كل النماذج العامة تُحفظ في <code>hard_form_submissions</code> وتظهر هنا برقم المتابعة نفسه الذي يراه العميل، مثل LST وINQ وCST وHVAC.</p>
          <p>استخدم رقم المتابعة لمطابقة الطلب، ثم غيّر حالته إلى «تم التواصل» أو «مغلق». المرفقات الخاصة تظهر داخل بطاقة الطلب ويمكن تنزيلها للمسؤول المصرح له.</p>
          <p>تُحفظ الرسالة في لوحة التحكم. إرسال نسخة إلى البريد الإلكتروني المسجّل غير مفعّل حاليًا.</p>
          <p>طلبات حجز المعاينة ذات الموعد تظهر كذلك في تبويب «المواعيد والمعاينات»، والطلبات القديمة يمكن نقلها إلى الأرشيف أو استعادتها.</p>
        </div>
      </details>}
      {isAppointments && <details className="rounded-lg border p-4 text-sm">
        <summary className="cursor-pointer font-semibold">طريقة اختبار حجز المعاينة</summary>
        <ol className="mt-2 list-decimal space-y-2 ps-5">
          <li>افتح صفحة عقار منشور واختر حجز معاينة.</li>
          <li>أكمل النموذج ببيانات اختبار، وحدد الموعد وأرسل الطلب. انسخ رقم المتابعة.</li>
          <li>افتح المواعيد والمعاينات في لوحة الإدارة واضغط تحديث. طابق رقم المتابعة مع الطلب الجديد.</li>
          <li>أرشف الطلب التجريبي بعد المراجعة.</li>
        </ol>
      </details>}
      <button type="button" disabled={busy || exporting} onClick={() => void exportRequests()} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors disabled:opacity-40">
        {exporting ? 'جارٍ إعداد الملف…' : isAppointments ? 'تصدير المواعيد CSV' : 'تصدير الطلبات CSV'}
      </button>
      {!isAppointments && <>{busy ? <p role="status">جارٍ تحميل الطلبات…</p> : !error && rows.length === 0 && <p className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center text-sm text-slate-500">لا توجد طلبات في هذه الصفحة.</p>}
      {rows.map((row) => renderRequest(row))}
      <nav aria-label="صفحات الطلبات" className="flex gap-3">
        <button disabled={busy || page === 0} onClick={() => setPage((value) => value - 1)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors disabled:opacity-40 disabled:opacity-40">السابق</button>
        <button disabled={busy || rows.length < pageSize} onClick={() => setPage((value) => value + 1)} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors disabled:opacity-40 disabled:opacity-40">التالي</button>
      </nav></>}
      </>}
  </section>;
}
