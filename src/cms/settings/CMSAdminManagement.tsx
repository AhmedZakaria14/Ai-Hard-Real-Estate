import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { hardAdminClient } from '../../lib/db/hardAdminClient';
import type { Language } from '../../types';

type Admin = { id: string; email: string; name: string; confirmed: boolean; canRemove?: boolean };

export function CMSAdminManagement({ language }: { language: Language }) {
  const ar = language === 'ar';
  const [users, setUsers] = useState<Admin[]>([]);
  const [editing, setEditing] = useState<Admin | null>(null);
  const [busy, setBusy] = useState(true);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await hardAdminClient.functions.invoke<{ users: Admin[] }>('hard-admin-users', {
      body: { action: 'list' },
    });
    if (error || !data) throw error ?? Error('Missing response');
    setUsers(data.users);
  }, []);

  useEffect(() => {
    void load().catch(() => setNotice(ar ? 'تعذر تحميل المستخدمين.' : 'Could not load administrators.')).finally(() => setBusy(false));
  }, [load, ar]);

  async function change(body: object, success: string) {
    if (busy) return;
    setBusy(true);
    setNotice('');
    try {
      const { data, error } = await hardAdminClient.functions.invoke<{ ok: boolean }>('hard-admin-users', { body });
      if (error || !data?.ok) throw error ?? Error('Operation failed');
      setEditing(null);
      setNotice(success);
      await load();
    } catch {
      setNotice(ar ? 'تعذر إكمال العملية. حدّث القائمة قبل المحاولة مرة أخرى.' : 'The operation could not be confirmed. Refresh the list before retrying.');
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get('name') ?? '');
    if (editing) await change({ action: 'rename', id: editing.id, name }, ar ? 'حُفظ الاسم.' : 'Name saved.');
    else {
      const email = String(fields.get('email') ?? '');
      if (!window.confirm(ar ? 'إرسال دعوة بصلاحيات مدير كامل إلى ' + email + '؟' : 'Invite ' + email + ' as a full administrator?')) return;
      await change({ action: 'invite', name, email }, ar ? 'أُرسلت الدعوة.' : 'Invitation sent.');
    }
  }

  return <section className="space-y-4 rounded-xl border bg-white p-5">
    <h2 className="text-lg font-bold">{ar ? 'حسابات إدارة هارد' : 'HARD administrator accounts'}</h2>
    <p className="text-sm text-slate-600">{ar
      ? 'يمكن دعوة أكثر من مدير. أدخل الاسم والبريد لإرسال دعوة، ويعيّن المدير كلمة مروره من رابط الدعوة. يُرسل رابط الاستعادة إلى البريد الظاهر بجانب الحساب المختار.'
      : 'You can invite multiple administrators. Enter a name and email to send an invitation. Each administrator sets their password via the invitation, and recovery goes to the email shown for the selected account.'}</p>
    {notice && <p role="status">{notice}</p>}
    <ul className="space-y-3">
      {users.map((user) => <li key={user.id} className="flex flex-wrap items-center gap-3 border-b pb-3">
        <span>{user.name || user.email}</span>
        <span dir="ltr">{user.email}</span>
        {!user.confirmed && <span>{ar ? 'بانتظار قبول الدعوة' : 'Invitation pending'}</span>}
        <button className="rounded border px-2 py-1" type="button" disabled={busy} onClick={() => setEditing(user)}>{ar ? 'تعديل الاسم' : 'Edit name'}</button>
        <button className="rounded border px-2 py-1" type="button" disabled={busy || !user.confirmed} onClick={() => {
          if (window.confirm(ar ? 'إرسال رابط استعادة كلمة المرور إلى ' + user.email + '؟' : 'Send a recovery link to ' + user.email + '?')) {
            void change({ action: 'reset', id: user.id }, ar ? 'أُرسل رابط الاستعادة.' : 'Recovery link sent.');
          }
        }}>{ar ? 'استعادة كلمة المرور' : 'Send password recovery'}</button>
        {user.canRemove && <button type="button" disabled={busy} className="rounded border border-red-700 px-3 py-1 text-red-800" onClick={() => {
          if (window.confirm(ar ? 'حذف حساب المدير ' + user.email + '؟ سيفقد إمكانية تسجيل الدخول. لا يمكن التراجع من اللوحة.' : 'Remove administrator ' + user.email + '? They will lose login access. This cannot be undone from the dashboard.')) {
            void change({ action: 'delete', id: user.id, confirmEmail: user.email }, ar ? 'تم حذف حساب المدير.' : 'Administrator removed.');
          }
        }}>{ar ? 'حذف' : 'Delete'}</button>}
      </li>)}
    </ul>
    <form key={editing?.id ?? 'new'} onSubmit={save} className="grid gap-3 sm:max-w-md">
      <label>{ar ? 'الاسم' : 'Name'}<input className="block w-full rounded border p-2" name="name" defaultValue={editing?.name} maxLength={100} required /></label>
      {!editing && <label>{ar ? 'البريد الإلكتروني' : 'Email'}<input className="block w-full rounded border p-2" name="email" type="email" dir="ltr" required /></label>}
      <button disabled={busy} className="rounded bg-blue-800 p-2 text-white">{editing ? (ar ? 'حفظ الاسم' : 'Save name') : (ar ? 'دعوة مدير كامل' : 'Invite administrator')}</button>
      {editing && <button type="button" onClick={() => setEditing(null)}>{ar ? 'إلغاء' : 'Cancel'}</button>}
    </form>
  </section>;
}
