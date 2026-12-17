import { useState, type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { publicAsset } from '@/lib/publicAsset';
import { Button, Field, Notice, TextInput } from './components/ui';
import { db } from './lib/db';

function describeAuthError(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  if (/email not confirmed/i.test(message)) return 'لم يتم تأكيد هذا البريد بعد.';
  if (/rate limit|too many/i.test(message)) return 'محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً.';
  if (/failed to fetch|network/i.test(message)) return 'تعذّر الاتصال بالخادم. تحقق من الاتصال بالإنترنت.';
  return message;
}

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: signInError } = await db().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (signInError) setError(describeAuthError(signInError.message));
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <img src={publicAsset('logo_1.png')} alt="آرتي كود" className="h-14 w-auto" />
          <h1 className="mt-5 text-xl font-bold">لوحة التحكم</h1>
          <p className="mt-1 text-sm text-ink-500">سجّل الدخول لإدارة محتوى الموقع.</p>
        </div>
        <form onSubmit={(e) => void submit(e)} className="admin-card space-y-4 p-6">
          {error && <Notice tone="error">{error}</Notice>}
          <Field label="البريد الإلكتروني" htmlFor="login-email">
            <TextInput
              id="login-email"
              type="email"
              dir="ltr"
              autoComplete="username"
              required
              value={email}
              onChange={setEmail}
            />
          </Field>
          <Field label="كلمة المرور" htmlFor="login-password">
            <TextInput
              id="login-password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              required
              value={password}
              onChange={setPassword}
            />
          </Field>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            loading={busy}
            icon={<LockKeyhole className="h-4 w-4" aria-hidden="true" />}
          >
            دخول
          </Button>
        </form>
      </div>
    </main>
  );
}
