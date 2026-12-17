import { FolderKanban } from 'lucide-react';
import {
  DEFAULT_TINT,
  emptyLocalized,
  normalizeProject,
  pick,
  type ProjectRecord,
} from '@/data/siteContent';
import { CollectionSection } from '../components/CollectionSection';
import { Field, ImageField, LocalizedField, LocalizedRow, RowList, TextInput } from '../components/ui';
import { useCollection } from '../lib/useCollection';
import { SLUG_PATTERN, slugHint } from '../lib/validation';

const createEmpty = (): ProjectRecord => ({
  id: '',
  sort_order: 0,
  published: true,
  name: emptyLocalized(),
  category: emptyLocalized(),
  blurb: emptyLocalized(),
  tags: [],
  image: '',
  image_webp: null,
  tint: DEFAULT_TINT,
  link: '',
  metric: { value: emptyLocalized(), label: emptyLocalized() },
  year: String(new Date().getFullYear()),
  duration: emptyLocalized(),
  stack: [],
  results: [],
});

function validate(item: ProjectRecord, isNew: boolean, all: ProjectRecord[]): string | null {
  if (isNew && !SLUG_PATTERN.test(item.id)) return `المعرّف غير صالح. ${slugHint}`;
  if (isNew && all.some((p) => p.id === item.id)) return 'يوجد مشروع بهذا المعرّف. اختر معرّفاً آخر.';
  if (!item.name.ar.trim() && !item.name.en.trim()) return 'اكتب اسم المشروع (بالعربية أو الإنجليزية على الأقل).';
  if (item.link && !/^https?:\/\/\S+$/i.test(item.link.trim())) return 'رابط المشروع يجب أن يبدأ بـ https://';
  return null;
}

export function ProjectsSection() {
  const collection = useCollection('projects', normalizeProject);

  return (
    <CollectionSection
      heading="المشاريع"
      description="المشاريع التي تظهر في قسم «أعمالنا» في الصفحة الرئيسية، بنفس الترتيب الظاهر هنا."
      noun="مشروع"
      collection={collection}
      createEmpty={createEmpty}
      validate={validate}
      summarize={(p) => ({
        title: pick(p.name, 'ar'),
        subtitle: [pick(p.category, 'ar'), p.year, p.link.replace(/^https?:\/\//, '')].filter(Boolean).join(' · '),
        image: p.image,
        placeholder: <FolderKanban className="h-5 w-5" aria-hidden="true" />,
      })}
      renderEditor={({ value, onChange, isNew }) => {
        const set = <K extends keyof ProjectRecord>(key: K, v: ProjectRecord[K]) => onChange({ ...value, [key]: v });
        return (
          <>
            {isNew && (
              <Field label="المعرّف" required htmlFor="project-id" hint={`${slugHint} لا يمكن تغييره بعد الإضافة.`}>
                <TextInput
                  id="project-id"
                  dir="ltr"
                  value={value.id}
                  onChange={(v) => set('id', v.toLowerCase().replace(/\s+/g, '-'))}
                  placeholder="my-project"
                  autoComplete="off"
                />
              </Field>
            )}

            <LocalizedField label="اسم المشروع" required value={value.name} onChange={(v) => set('name', v)} />
            <LocalizedField
              label="التصنيف"
              value={value.category}
              onChange={(v) => set('category', v)}
              hint="يظهر أعلى بطاقة المشروع، مثل: تطوير الويب، التجارة الإلكترونية."
            />
            <LocalizedField
              label="وصف مختصر"
              multiline
              value={value.blurb}
              onChange={(v) => set('blurb', v)}
              hint="جملة أو جملتان. يظهر أول سطرين أو ثلاثة على البطاقة."
            />

            <div className="grid gap-4 sm:grid-cols-[1fr_8rem_10rem]">
              <Field label="رابط المشروع" htmlFor="project-link" hint="اتركه فارغاً لإخفاء زر «عرض المشروع».">
                <TextInput
                  id="project-link"
                  type="url"
                  dir="ltr"
                  value={value.link}
                  onChange={(v) => set('link', v.trim())}
                  placeholder="https://example.com"
                />
              </Field>
              <Field label="السنة" htmlFor="project-year">
                <TextInput
                  id="project-year"
                  dir="ltr"
                  inputMode="numeric"
                  value={value.year}
                  onChange={(v) => set('year', v)}
                />
              </Field>
              <Field label="لون البطاقة" htmlFor="project-tint" hint="لون العلامة التجارية للعميل.">
                <div className="flex items-center gap-2">
                  <input
                    id="project-tint"
                    type="color"
                    value={value.tint}
                    onChange={(e) => set('tint', e.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-ink-100 bg-white p-1"
                  />
                  <span dir="ltr" className="font-mono text-xs text-ink-500">
                    {value.tint}
                  </span>
                </div>
              </Field>
            </div>

            <ImageField
              label="صورة المشروع"
              value={value.image || null}
              onChange={(image) => onChange({ ...value, image: image ?? '', image_webp: null })}
              folder="projects"
              maxWidth={1600}
              hint="لقطة شاشة أفقية للموقع (يُفضّل 1200×800 أو أكبر). تُصغَّر وتُضغط تلقائياً عند الرفع."
            />

            <RowList
              label="الوسوم"
              hint="يظهر أول وسمين على البطاقة."
              items={value.tags}
              onChange={(tags) => set('tags', tags)}
              createItem={emptyLocalized}
              addLabel="إضافة وسم"
              renderItem={(tag, update) => <LocalizedRow value={tag} onChange={update} />}
            />

            <RowList
              label="النتائج والأرقام"
              hint="يظهر أول رقمين على البطاقة، مثل: «3x» — «تضاعف التسجيل في الفعاليات»."
              items={value.results}
              onChange={(results) => set('results', results)}
              createItem={() => ({ value: '', label: emptyLocalized() })}
              addLabel="إضافة رقم"
              renderItem={(result, update) => (
                <div className="grid gap-2 sm:grid-cols-[6rem_1fr]">
                  <input
                    className="admin-input"
                    dir="ltr"
                    aria-label="الرقم"
                    placeholder="3x"
                    value={result.value}
                    onChange={(e) => update({ ...result, value: e.target.value })}
                  />
                  <LocalizedRow value={result.label} onChange={(label) => update({ ...result, label })} />
                </div>
              )}
            />
          </>
        );
      }}
    />
  );
}
