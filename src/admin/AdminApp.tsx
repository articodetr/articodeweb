import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ShieldAlert } from 'lucide-react';
import { Button, Notice, Spinner } from './components/ui';
import { Toaster } from './components/Toaster';
import { Dashboard } from './Dashboard';
import { Login } from './Login';
import { db, describeError, isConfigured } from './lib/db';

type Access =
  | { state: 'checking' }
  | { state: 'admin' }
  | { state: 'denied' }
  | { state: 'error'; message: string };

export function AdminApp() {
  if (!isConfigured) {
    return (
      <Centered>
        <Notice tone="error">
          لم يتم ضبط الاتصال بقاعدة البيانات. أضف المتغيرين VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في إعدادات
          الاستضافة ثم أعد النشر.
        </Notice>
      </Centered>
    );
  }
  return (
    <Toaster>
      <Gate />
    </Toaster>
  );
}

function Gate() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [access, setAccess] = useState<Access>({ state: 'checking' });
  const userId = session?.user.id;

  useEffect(() => {
    void db()
      .auth.getSession()
      .then(({ data }) => setSession(data.session));
    const { data } = db().auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  // Signing in proves who you are; `is_admin()` decides whether you get in.
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setAccess({ state: 'checking' });
    void db()
      .rpc('is_admin')
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setAccess({ state: 'error', message: describeError(error) });
        else setAccess({ state: data === true ? 'admin' : 'denied' });
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (session === undefined) return <Spinner />;
  if (!session) return <Login />;
  if (access.state === 'checking') return <Spinner label="جارٍ التحقق من الصلاحيات…" />;
  if (access.state === 'admin') return <Dashboard email={session.user.email ?? ''} />;

  return (
    <Centered>
      <div className="admin-card space-y-4 p-6 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" aria-hidden="true" />
        {access.state === 'denied' ? (
          <>
            <h1 className="text-lg font-bold">لا تملك صلاحية الدخول</h1>
            <p className="text-sm leading-7 text-ink-500">
              الحساب <span dir="ltr">{session.user.email}</span> ليس من مديري الموقع. اطلب من المسؤول إضافته إلى جدول
              admin_users.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-lg font-bold">تعذّر التحقق من الصلاحيات</h1>
            <p className="text-sm leading-7 text-ink-500">{access.message}</p>
          </>
        )}
        <Button onClick={() => void db().auth.signOut()}>تسجيل الخروج</Button>
      </div>
    </Centered>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex min-h-screen max-w-md items-center px-4 py-12">{children}</main>;
}
