import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import type { Localized } from '@/data/siteContent';
import { resolveMedia } from '@/lib/media';
import { uploadImage } from '../lib/upload';

/* ------------------------------------------------------------------ *
 * Buttons
 * ------------------------------------------------------------------ */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  loading?: boolean;
  icon?: ReactNode;
};

const variants = {
  primary: 'bg-accent-500 text-white shadow-sm hover:bg-accent-600 disabled:bg-accent-300',
  secondary: 'border border-ink-100 bg-white text-ink-800 shadow-sm hover:bg-ink-50 disabled:text-ink-300',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 disabled:bg-red-300',
  ghost: 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 disabled:text-ink-300',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed ${
        size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-10 px-4 text-sm'
      } ${variants[variant]} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}

export function IconButton({
  label,
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ *
 * Feedback
 * ------------------------------------------------------------------ */

export function Spinner({ label = 'جارٍ التحميل…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-400" role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      {label}
    </div>
  );
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
  const tones = {
    info: 'border-accent-100 bg-accent-50 text-accent-900',
    error: 'border-red-200 bg-red-50 text-red-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm leading-7 ${tones[tone]}`}>
      {children}
    </div>
  );
}

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'success' | 'accent' | 'warning'; children: ReactNode }) {
  const tones = {
    neutral: 'bg-ink-100 text-ink-600',
    success: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    accent: 'bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-100',
    warning: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ *
 * Dialog
 * ------------------------------------------------------------------ */

export function Dialog({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-ink-100 bg-white p-0 text-ink-900 shadow-2xl backdrop:bg-ink-950/40 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-base font-semibold">
              {title}
            </h2>
            <IconButton label="إغلاق" onClick={onClose}>
              <X className="h-4 w-4" />
            </IconButton>
          </div>
          <div className="mt-3 text-sm leading-7 text-ink-600">{children}</div>
          {footer && <div className="mt-5 flex flex-wrap justify-end gap-2">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'حذف',
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>
            إلغاء
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {message}
    </Dialog>
  );
}

/* ------------------------------------------------------------------ *
 * Form fields
 * ------------------------------------------------------------------ */

export function Field({
  label,
  hint,
  required,
  htmlFor,
  children,
}: {
  label: string;
  hint?: ReactNode;
  required?: boolean;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-ink-800">
        {label}
        {required && <span className="ms-1 text-red-500">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs leading-6 text-ink-400">{hint}</p>}
    </div>
  );
}

export function TextInput({
  value,
  onChange,
  dir,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input className="admin-input" value={value} dir={dir} onChange={(e) => onChange(e.target.value)} {...rest} />
  );
}

/** One piece of text in both languages, side by side. */
export function LocalizedField({
  label,
  value,
  onChange,
  multiline = false,
  required = false,
  hint,
}: {
  label: string;
  value: Localized;
  onChange: (value: Localized) => void;
  multiline?: boolean;
  required?: boolean;
  hint?: ReactNode;
}) {
  const id = useId();
  const input = (lang: 'ar' | 'en') => {
    const common = {
      id: `${id}-${lang}`,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      lang,
      value: value[lang],
      className: 'admin-input',
      placeholder: lang === 'ar' ? 'بالعربية' : 'In English',
    } as const;
    return multiline ? (
      <textarea {...common} rows={3} onChange={(e) => onChange({ ...value, [lang]: e.target.value })} />
    ) : (
      <input {...common} onChange={(e) => onChange({ ...value, [lang]: e.target.value })} />
    );
  };
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-ink-800">
        {label}
        {required && <span className="ms-1 text-red-500">*</span>}
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-ar`} className="mb-1 block text-[11px] font-medium text-ink-400">
            العربية
          </label>
          {input('ar')}
        </div>
        <div>
          <label htmlFor={`${id}-en`} className="mb-1 block text-[11px] font-medium text-ink-400">
            English
          </label>
          {input('en')}
        </div>
      </div>
      {hint && <p className="mt-1.5 text-xs leading-6 text-ink-400">{hint}</p>}
    </fieldset>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="h-6 w-11 rounded-full bg-ink-200 transition-colors peer-checked:bg-emerald-500 peer-focus-visible:ring-2 peer-focus-visible:ring-accent-500 peer-focus-visible:ring-offset-2" />
        <span className="absolute start-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:-translate-x-5 ltr:peer-checked:translate-x-5" />
      </span>
      <span>
        <span className="block text-sm font-semibold text-ink-800">{label}</span>
        {description && <span className="block text-xs leading-6 text-ink-400">{description}</span>}
      </span>
    </label>
  );
}

/* ------------------------------------------------------------------ *
 * Repeating rows
 * ------------------------------------------------------------------ */

/** A list of rows that can be added, removed and reordered. */
export function RowList<T>({
  label,
  hint,
  items,
  onChange,
  createItem,
  addLabel,
  renderItem,
}: {
  label: string;
  hint?: ReactNode;
  items: T[];
  onChange: (items: T[]) => void;
  createItem: () => T;
  addLabel: string;
  renderItem: (item: T, update: (item: T) => void, index: number) => ReactNode;
}) {
  const move = (from: number, to: number) => {
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    onChange(next);
  };
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-ink-800">{label}</legend>
      {hint && <p className="-mt-0.5 mb-2 text-xs leading-6 text-ink-400">{hint}</p>}
      <div className="space-y-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-start gap-2 rounded-xl border border-ink-100 bg-ink-50/60 p-2">
            <span className="mt-2 w-5 shrink-0 text-center text-xs font-semibold text-ink-300">{index + 1}</span>
            <div className="min-w-0 flex-1">
              {renderItem(item, (updated) => onChange(items.map((it, i) => (i === index ? updated : it))), index)}
            </div>
            <div className="flex shrink-0 flex-col sm:flex-row">
              <IconButton label="تحريك للأعلى" disabled={index === 0} onClick={() => move(index, index - 1)}>
                <ArrowUp className="h-4 w-4" />
              </IconButton>
              <IconButton label="تحريك للأسفل" disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>
                <ArrowDown className="h-4 w-4" />
              </IconButton>
              <IconButton
                label="حذف السطر"
                className="hover:bg-red-50 hover:text-red-600"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2 className="h-4 w-4" />
              </IconButton>
            </div>
          </div>
        ))}
      </div>
      <Button size="sm" className="mt-2" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => onChange([...items, createItem()])}>
        {addLabel}
      </Button>
    </fieldset>
  );
}

/** Bilingual inputs for one row of a `RowList` of `Localized` values. */
export function LocalizedRow({ value, onChange }: { value: Localized; onChange: (value: Localized) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <input
        className="admin-input"
        dir="rtl"
        lang="ar"
        aria-label="بالعربية"
        placeholder="بالعربية"
        value={value.ar}
        onChange={(e) => onChange({ ...value, ar: e.target.value })}
      />
      <input
        className="admin-input"
        dir="ltr"
        lang="en"
        aria-label="In English"
        placeholder="In English"
        value={value.en}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Image
 * ------------------------------------------------------------------ */

export function ImageField({
  label,
  hint,
  value,
  onChange,
  folder,
  maxWidth,
  aspect = 'aspect-[3/2]',
}: {
  label: string;
  hint?: ReactNode;
  value: string | null;
  onChange: (value: string | null) => void;
  folder: string;
  maxWidth: number;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [broken, setBroken] = useState(false);
  const src = resolveMedia(value);

  useEffect(() => setBroken(false), [src]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      onChange(await uploadImage(file, folder, maxWidth));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذّر رفع الصورة.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-ink-800">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div
          className={`relative w-full max-w-[14rem] overflow-hidden rounded-xl border border-dashed border-ink-200 bg-ink-50 ${aspect}`}
        >
          {src && !broken ? (
            <img src={src} alt="" className="h-full w-full object-cover" onError={() => setBroken(true)} />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-xs text-ink-300">
              <ImagePlus className="h-6 w-6" aria-hidden="true" />
              {broken ? 'تعذّر عرض الصورة' : 'لا توجد صورة'}
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70">
              <Loader2 className="h-6 w-6 animate-spin text-accent-500" aria-label="جارٍ الرفع" />
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
          <Button
            size="sm"
            icon={<ImagePlus className="h-3.5 w-3.5" />}
            loading={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {value ? 'تغيير الصورة' : 'رفع صورة'}
          </Button>
          {value && (
            <Button size="sm" variant="ghost" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => onChange(null)}>
              إزالة
            </Button>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      {hint && <p className="mt-1.5 text-xs leading-6 text-ink-400">{hint}</p>}
    </div>
  );
}
