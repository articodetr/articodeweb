import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Briefcase, ExternalLink, FolderKanban, KeyRound, LogOut, Mail, Users } from 'lucide-react';
import { publicAsset } from '@/lib/publicAsset';
import { Button, Dialog, Field, Notice, TextInput } from './components/ui';
import { useToast } from './components/toast';
import { db } from './lib/db';
import { MessagesSection } from './sections/MessagesSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ServicesSection } from './sections/ServicesSection';
import { TeamSection } from './sections/TeamSection';

const TABS = [
  { id: 'messages', label: 'الرسائل', icon: Mail },
  { id: 'projects', label: 'المشاريع', icon: FolderKanban },
  { id: 'team', label: 'الفريق', icon: Users },
  { id: 'services', label: 'الخدمات', icon: Briefcase },
] as const;

type TabId = (typeof TABS)[number]['id'];

const tabFromHash = (): TabId => {
  const hash = window.location.hash.slice(1);
  return TABS.some((t) => t.id === hash) ? (hash as TabId) : 'messages';
};

export function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<TabId>(tabFromHash);
  const [unread, setUnread] = useState<number | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // The badge on the Messages tab, before that tab is first opened.
  useEffect(() => {
    void db()
      .from('contact_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new')
      .then(({ count, error }) => {
        if (!error && count !== null) setUnread((current) => current ?? count);
      });
  }, []);

  const onUnreadChange = useCallback((count: number) => setUnread(count), []);

  const select = (id: TabId) => {
    window.history.replaceState(null, '', `#${id}`);
    setTab(id);
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-100 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img src={publicAsset('logo_1.png')} alt="" className="h-8 w-auto" />
            <div>
              <h1 className="text-sm font-bold leading-5">لوحة التحكم</h1>
              <p className="text-[11px] leading-4 text-ink-400" dir="ltr">
                {email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <a
              href={publicAsset('')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              عرض الموقع
            </a>
            <Button size="sm" variant="ghost" icon={<KeyRound className="h-3.5 w-3.5" />} onClick={() => setPasswordOpen(true)}>
              <span className="hidden sm:inline">كلمة المرور</span>
            </Button>
            <Button size="sm" variant="ghost" icon={<LogOut className="h-3.5 w-3.5" />} onClick={() => void db().auth.signOut()}>
              خروج
            </Button>
          </div>
        </div>
        <nav className="mx-auto max-w-5xl px-2 sm:px-4" aria-label="أقسام لوحة التحكم">
          <ul className="-mb-px flex overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={tab === id ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    select(id);
                  }}
                  className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold transition-colors sm:px-4 ${
                    tab === id
                      ? 'border-accent-500 text-accent-600'
                      : 'border-transparent text-ink-500 hover:border-ink-200 hover:text-ink-800'
                  }`}
                >
                  <Icon className="hidden h-4 w-4 sm:block" aria-hidden="true" />
                  {label}
                  {id === 'messages' && unread !== null && unread > 0 && (
                    <span className="rounded-full bg-accent-500 px-1.5 py-0.5 text-[10px] leading-none text-white">
                      {unread}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {tab === 'messages' && <MessagesSection onUnreadChange={onUnreadChange} />}
        {tab === 'projects' && <ProjectsSection />}
        {tab === 'team' && <TeamSection />}
        {tab === 'services' && <ServicesSection />}
        <p className="mt-10 text-center text-xs text-ink-300">
          تظهر التعديلات في الموقع فور حفظها، عند فتح الصفحة أو تحديثها.
        </p>
      </main>

      <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
    </div>
  );
}

function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setPassword('');
    setConfirm('');
    setError(null);
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) return setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
    if (password !== confirm) return setError('كلمتا المرور غير متطابقتين.');
    setBusy(true);
    const { error: updateError } = await db().auth.updateUser({ password });
    setBusy(false);
    if (updateError) return setError(updateError.message);
    toast('تم تغيير كلمة المرور.');
    close();
  };

  return (
    <Dialog open={open} title="تغيير كلمة المرور" onClose={close}>
      <form onSubmit={(e) => void submit(e)} className="space-y-4">
        {error && <Notice tone="error">{error}</Notice>}
        <Field label="كلمة المرور الجديدة" htmlFor="new-password">
          <TextInput
            id="new-password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
          />
        </Field>
        <Field label="تأكيد كلمة المرور" htmlFor="confirm-password">
          <TextInput
            id="confirm-password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            value={confirm}
            onChange={setConfirm}
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button onClick={close} disabled={busy}>
            إلغاء
          </Button>
          <Button type="submit" variant="primary" loading={busy}>
            حفظ
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
