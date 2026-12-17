import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Inbox, Mail, Trash2 } from 'lucide-react';
import { normalizeList, normalizeService, pick } from '@/data/siteContent';
import { ConfirmDialog, IconButton, Notice, Spinner } from '../components/ui';
import { useToast } from '../components/toast';
import { db, describeError } from '../lib/db';

type Status = 'new' | 'contacted' | 'closed';

type Submission = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  service: string | null;
  budget: string | null;
  message: string;
  status: Status;
  created_at: string;
};

const STATUSES: { value: Status; label: string; className: string }[] = [
  { value: 'new', label: 'جديدة', className: 'bg-accent-50 text-accent-700 ring-accent-100' },
  { value: 'contacted', label: 'تم التواصل', className: 'bg-amber-50 text-amber-800 ring-amber-200' },
  { value: 'closed', label: 'مغلقة', className: 'bg-ink-100 text-ink-600 ring-ink-200' },
];

const dateFormat = new Intl.DateTimeFormat('ar', {
  dateStyle: 'medium',
  timeStyle: 'short',
  numberingSystem: 'latn',
});

export function MessagesSection({ onUnreadChange }: { onUnreadChange: (count: number) => void }) {
  const toast = useToast();
  const [items, setItems] = useState<Submission[]>([]);
  const [serviceNames, setServiceNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [deleteTarget, setDeleteTarget] = useState<Submission | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const [messages, services] = await Promise.all([
      db().from('contact_submissions').select('*').order('created_at', { ascending: false }),
      db().from('services').select('id,title'),
    ]);
    if (messages.error) {
      setError(describeError(messages.error));
    } else {
      setError(null);
      setItems((messages.data ?? []) as Submission[]);
    }
    if (!services.error) {
      const names: Record<string, string> = {};
      normalizeList(services.data, (row) => normalizeService({ ...(row as object), published: true })).forEach((s) => {
        names[s.id] = pick(s.title, 'ar');
      });
      setServiceNames(names);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!loading && !error) onUnreadChange(items.filter((m) => m.status === 'new').length);
  }, [items, loading, error, onUnreadChange]);

  const counts = useMemo(() => {
    const c: Record<Status | 'all', number> = { all: items.length, new: 0, contacted: 0, closed: 0 };
    items.forEach((m) => (c[m.status] = (c[m.status] ?? 0) + 1));
    return c;
  }, [items]);

  const shown = filter === 'all' ? items : items.filter((m) => m.status === filter);

  const setStatus = async (item: Submission, status: Status) => {
    setItems((current) => current.map((m) => (m.id === item.id ? { ...m, status } : m)));
    const { data, error: updateError } = await db()
      .from('contact_submissions')
      .update({ status })
      .eq('id', item.id)
      .select('id');
    if (updateError || !data?.length) {
      toast(updateError ? describeError(updateError) : 'تعذّر تحديث الحالة.', 'error');
      void load();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { data, error: deleteError } = await db()
      .from('contact_submissions')
      .delete()
      .eq('id', deleteTarget.id)
      .select('id');
    setDeleting(false);
    setDeleteTarget(null);
    if (deleteError || !data?.length) {
      toast(deleteError ? describeError(deleteError) : 'تعذّر حذف الرسالة.', 'error');
      return;
    }
    toast('تم حذف الرسالة.');
    void load();
  };

  return (
    <section aria-labelledby="messages-heading">
      <div className="mb-6">
        <h2 id="messages-heading" className="text-xl font-bold">
          رسائل التواصل
        </h2>
        <p className="mt-1 text-sm leading-7 text-ink-500">الرسائل المرسلة من نموذج «تواصل معنا» في الموقع، الأحدث أولاً.</p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الحالة">
        {([{ value: 'all', label: 'الكل' }, ...STATUSES] as { value: Status | 'all'; label: string }[]).map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
              filter === option.value
                ? 'border-ink-900 bg-ink-900 text-white'
                : 'border-ink-100 bg-white text-ink-600 hover:border-ink-200'
            }`}
          >
            {option.label}
            <span className={filter === option.value ? 'text-white/60' : 'text-ink-300'}>{counts[option.value]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <Notice tone="error">{error}</Notice>
      ) : shown.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-2 px-6 py-14 text-center text-sm text-ink-400">
          <Inbox className="h-7 w-7" aria-hidden="true" />
          {items.length === 0 ? 'لم تصل أي رسالة بعد.' : 'لا توجد رسائل بهذه الحالة.'}
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((m) => {
            const status = STATUSES.find((s) => s.value === m.status) ?? STATUSES[0];
            return (
              <li key={m.id} className={`admin-card p-4 sm:p-5 ${m.status === 'new' ? 'border-s-4 border-s-accent-500' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-ink-900">{m.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent('رد من آرتي كود')}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1 hover:text-accent-600"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        {m.email}
                      </a>
                      {m.company && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {m.company}
                        </span>
                      )}
                      <time dateTime={m.created_at}>{dateFormat.format(new Date(m.created_at))}</time>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <label className="sr-only" htmlFor={`status-${m.id}`}>
                      الحالة
                    </label>
                    <select
                      id={`status-${m.id}`}
                      value={m.status}
                      onChange={(e) => void setStatus(m, e.target.value as Status)}
                      className={`h-8 cursor-pointer rounded-full border-0 py-0 ps-3 pe-8 text-xs font-semibold ring-1 ring-inset ${status.className}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <IconButton
                      label="حذف الرسالة"
                      className="hover:bg-red-50 hover:text-red-600"
                      onClick={() => setDeleteTarget(m)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </IconButton>
                  </div>
                </div>
                {(m.service || m.budget) && (
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    {m.service && (
                      <span className="rounded-full bg-ink-50 px-2.5 py-1 text-ink-600 ring-1 ring-inset ring-ink-100">
                        الخدمة: {serviceNames[m.service] ?? m.service}
                      </span>
                    )}
                    {m.budget && (
                      <span className="rounded-full bg-ink-50 px-2.5 py-1 text-ink-600 ring-1 ring-inset ring-ink-100">
                        الميزانية: {m.budget}
                      </span>
                    )}
                  </div>
                )}
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-ink-700" dir="auto">
                  {m.message}
                </p>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="حذف الرسالة؟"
        message={`ستُحذف رسالة «${deleteTarget?.name ?? ''}» نهائياً.`}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </section>
  );
}
