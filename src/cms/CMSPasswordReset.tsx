import { useEffect, useState, type FormEvent } from 'react';
import { toHardAdmin } from '../lib/db/hardAdminClient';

import { createClient } from '@supabase/supabase-js';
import { hardPublishableKey, hardSupabaseUrl } from '../lib/db/hardCatalog';

// A link may change the password, but must never populate the dashboard session.
const resetClient = createClient(hardSupabaseUrl, hardPublishableKey, {
  auth: { storageKey: 'hard-password-setup', persistSession: false, detectSessionInUrl: false, autoRefreshToken: false },
});
const invitation = new URLSearchParams(window.location.search).get('flow') === 'invite';
async function openLink() {
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const access_token = fragment.get('access_token');
  const refresh_token = fragment.get('refresh_token');
  window.history.replaceState(null, '', window.location.pathname);
  if (!access_token || !refresh_token || fragment.get('type') !== (invitation ? 'invite' : 'recovery')) return false;
  const { data, error } = await resetClient.auth.setSession({ access_token, refresh_token });
  return !error && !!toHardAdmin(data.user);
}
// Consume once, including when StrictMode replays effects.
const linkReady = openLink().catch(() => false);

export default function CMSPasswordReset() {
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let mounted = true;
    void linkReady.then(valid => {
      if (mounted) { setReady(valid); setChecking(false); }
    });
    return () => { mounted = false; };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || busy) return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password'));
    if (password !== form.get('confirm')) {
      setMessage('كلمتا المرور غير متطابقتين.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { error } = await resetClient.auth.updateUser({ password });
      if (error) throw error;
      setReady(false);
      setDone(true);
      await resetClient.auth.signOut({ scope: 'local' }).catch(() => undefined);
    } catch {
      setMessage('تعذر تغيير كلمة المرور. اطلب رابطًا جديدًا وحاول مرة أخرى.');
    } finally {
      setBusy(false);
    }
  }

  return <main dir="rtl" className="mx-auto max-w-lg space-y-4 p-6">
    <img src="/apple-touch-icon.png?v=20261212" alt="مجموعة هارد" className="mx-auto h-20 w-20 object-contain" />
    <h1 className="text-xl font-bold">{invitation ? 'تعيين كلمة مرور حساب الإدارة' : 'استعادة كلمة مرور إدارة هارد'}</h1>
    {message && <p role="alert">{message}</p>}
    {checking ? <p role="status">جارٍ التحقق من الرابط…</p> : done ? <p>تم حفظ كلمة المرور. سجّل الدخول بالبريد وكلمة المرور الجديدة.</p> : ready ? <form onSubmit={save} className="grid gap-3">
      <label>كلمة المرور الجديدة (12 حرفًا على الأقل)<input className="block w-full rounded border p-2" type="password" name="password" minLength={12} autoComplete="new-password" required /></label>
      <label>تأكيد كلمة المرور<input className="block w-full rounded border p-2" type="password" name="confirm" minLength={12} autoComplete="new-password" required /></label>
      <button disabled={busy} className="rounded bg-slate-900 p-2 text-white">حفظ كلمة المرور</button>
    </form> : <p>افتح الرابط من رسالة هارد. إذا انتهت صلاحيته، ارجع إلى تسجيل الدخول واختر «نسيت كلمة المرور؟».</p>}
    <a className="underline" href="/admin">العودة إلى تسجيل الدخول</a>
  </main>;
}
