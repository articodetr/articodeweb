import { useEffect, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { resolveMedia } from '@/lib/media';
import type { Collection, Orderable } from '../lib/useCollection';
import { Badge, Button, ConfirmDialog, IconButton, Notice, Spinner, Toggle } from './ui';
import { useToast } from './toast';

export type Summary = {
  title: string;
  subtitle?: string;
  image?: string | null;
  /** Shown in place of a missing image. */
  placeholder?: ReactNode;
  badges?: ReactNode;
};

type Editing<T> = { item: T; isNew: boolean; snapshot: string };

/**
 * A content table as a reorderable list, with a full-page form to add or edit
 * one item. Each section supplies the form and how to summarise an item.
 */
export function CollectionSection<T extends Orderable>({
  heading,
  description,
  noun,
  collection,
  createEmpty,
  summarize,
  validate,
  renderEditor,
  thumbClass = 'aspect-[3/2] w-16 sm:w-24',
}: {
  heading: string;
  description: ReactNode;
  /** The item kind, e.g. "مشروع", used in buttons and messages. */
  noun: string;
  collection: Collection<T>;
  createEmpty: () => T;
  summarize: (item: T) => Summary;
  validate: (item: T, isNew: boolean, all: T[]) => string | null;
  renderEditor: (props: { value: T; onChange: (value: T) => void; isNew: boolean }) => ReactNode;
  thumbClass?: string;
}) {
  const { items, loading, error, save, remove, move, setPublished } = collection;
  const toast = useToast();
  const [editing, setEditing] = useState<Editing<T> | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const dirty = editing !== null && JSON.stringify(editing.item) !== editing.snapshot;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const open = (item: T, isNew: boolean) => {
    setFormError(null);
    setEditing({ item, isNew, snapshot: JSON.stringify(item) });
    window.scrollTo({ top: 0 });
  };

  const close = () => {
    setEditing(null);
    setDiscardOpen(false);
    setFormError(null);
  };

  const submit = async () => {
    if (!editing) return;
    const problem = validate(editing.item, editing.isNew, items);
    if (problem) {
      setFormError(problem);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSaving(true);
    const failure = await save(editing.item, editing.isNew);
    setSaving(false);
    if (failure) {
      setFormError(failure);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    toast(editing.isNew ? `تمت إضافة ال${noun}.` : 'تم حفظ التعديلات.');
    close();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const failure = await remove(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
    toast(failure ?? `تم حذف ال${noun}.`, failure ? 'error' : 'success');
  };

  const run = async (id: string, action: () => Promise<string | null>) => {
    setBusyId(id);
    const failure = await action();
    setBusyId(null);
    if (failure) toast(failure, 'error');
  };

  if (editing) {
    const summary = summarize(editing.item);
    return (
      <section aria-labelledby="editor-heading">
        <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-ink-100 bg-ink-50/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <IconButton label="رجوع إلى القائمة" onClick={() => (dirty ? setDiscardOpen(true) : close())}>
                <ArrowRight className="h-4 w-4" />
              </IconButton>
              <h2 id="editor-heading" className="truncate text-lg font-bold">
                {editing.isNew ? `إضافة ${noun}` : `تعديل: ${summary.title || noun}`}
              </h2>
              {dirty && <Badge tone="warning">تغييرات غير محفوظة</Badge>}
            </div>
            <div className="flex gap-2">
              <Button onClick={() => (dirty ? setDiscardOpen(true) : close())} disabled={saving}>
                إلغاء
              </Button>
              <Button variant="primary" onClick={() => void submit()} loading={saving}>
                {editing.isNew ? 'إضافة' : 'حفظ التعديلات'}
              </Button>
            </div>
          </div>
        </div>

        {formError && (
          <div className="mb-4">
            <Notice tone="error">{formError}</Notice>
          </div>
        )}

        <form
          className="admin-card space-y-6 p-5 sm:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          {renderEditor({
            value: editing.item,
            isNew: editing.isNew,
            onChange: (item) => {
              setFormError(null);
              setEditing((current) => (current ? { ...current, item } : current));
            },
          })}
          <div className="border-t border-ink-100 pt-5">
            <Toggle
              checked={editing.item.published}
              onChange={(published) =>
                setEditing((current) => (current ? { ...current, item: { ...current.item, published } } : current))
              }
              label="منشور في الموقع"
              description="عند إيقاف هذا الخيار يبقى العنصر محفوظاً هنا ولا يظهر للزوار."
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-ink-100 pt-5">
            <Button onClick={() => (dirty ? setDiscardOpen(true) : close())} disabled={saving}>
              إلغاء
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editing.isNew ? 'إضافة' : 'حفظ التعديلات'}
            </Button>
          </div>
        </form>

        <ConfirmDialog
          open={discardOpen}
          title="تجاهل التغييرات؟"
          message="لديك تغييرات لم تُحفظ. إذا رجعت الآن ستضيع."
          confirmLabel="تجاهل التغييرات"
          onConfirm={close}
          onClose={() => setDiscardOpen(false)}
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="section-heading">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="section-heading" className="text-xl font-bold">
            {heading}
          </h2>
          <div className="mt-1 text-sm leading-7 text-ink-500">{description}</div>
        </div>
        <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => open(createEmpty(), true)}>
          إضافة {noun}
        </Button>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <Notice tone="error">{error}</Notice>
      ) : items.length === 0 ? (
        <div className="admin-card px-6 py-14 text-center text-sm text-ink-400">
          لا توجد عناصر بعد. اضغط «إضافة {noun}» للبدء.
        </div>
      ) : (
        <ul className="admin-card divide-y divide-ink-100">
          {items.map((item, index) => {
            const summary = summarize(item);
            const src = resolveMedia(summary.image);
            const busy = busyId === item.id;
            return (
              <li key={item.id} className={`flex items-center gap-3 p-3 sm:gap-4 sm:p-4 ${busy ? 'opacity-60' : ''}`}>
                <div className={`shrink-0 overflow-hidden rounded-lg bg-ink-100 ${thumbClass}`}>
                  {src ? (
                    <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-ink-400">{summary.placeholder}</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="line-clamp-2 text-start text-sm font-semibold text-ink-900 hover:text-accent-600 sm:line-clamp-1"
                      onClick={() => open(item, false)}
                    >
                      {summary.title || <span className="text-ink-300">(بدون اسم)</span>}
                    </button>
                    {!item.published && (
                      <Badge>
                        <EyeOff className="me-1 h-3 w-3" aria-hidden="true" />
                        مخفي
                      </Badge>
                    )}
                    {summary.badges}
                  </div>
                  {summary.subtitle && <p className="mt-0.5 truncate text-xs text-ink-400">{summary.subtitle}</p>}
                </div>
                <div className="hidden sm:block">
                  <Toggle
                    checked={item.published}
                    onChange={(published) => void run(item.id, () => setPublished(item.id, published))}
                    label={item.published ? 'منشور' : 'مخفي'}
                  />
                </div>
                <div className="flex shrink-0 items-center">
                  <IconButton
                    label="تحريك للأعلى"
                    disabled={index === 0 || busyId !== null}
                    onClick={() => void run(item.id, () => move(item.id, -1))}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </IconButton>
                  <IconButton
                    label="تحريك للأسفل"
                    disabled={index === items.length - 1 || busyId !== null}
                    onClick={() => void run(item.id, () => move(item.id, 1))}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </IconButton>
                  <IconButton label="تعديل" onClick={() => open(item, false)}>
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                  <IconButton
                    label="حذف"
                    className="hover:bg-red-50 hover:text-red-600"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`حذف ال${noun}؟`}
        message={
          <>
            سيُحذف «{deleteTarget ? summarize(deleteTarget).title : ''}» نهائياً من الموقع. إذا أردت الإخفاء المؤقت فقط،
            أوقف خيار «منشور» بدلاً من الحذف.
          </>
        }
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </section>
  );
}
