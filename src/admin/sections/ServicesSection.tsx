import { emptyLocalized, normalizeService, pick, type ServiceRecord } from '@/data/siteContent';
import { ecosystemServices } from '@/components/home/ServiceEcosystem/services';
import { serviceIcon, serviceIconNames } from '@/lib/serviceIcons';
import { CollectionSection } from '../components/CollectionSection';
import { Badge, Field, LocalizedField, LocalizedRow, RowList, TextInput } from '../components/ui';
import { useCollection } from '../lib/useCollection';
import { SLUG_PATTERN, slugHint } from '../lib/validation';

/** Services drawn as nodes of the interactive diagram, by id. */
const diagramIds = new Set<string>(ecosystemServices.map((node) => node.id));

const createEmpty = (): ServiceRecord => ({
  id: '',
  sort_order: 0,
  published: true,
  title: emptyLocalized(),
  tagline: emptyLocalized(),
  description: emptyLocalized(),
  icon: 'Sparkles',
  features: [],
});

function validate(item: ServiceRecord, isNew: boolean, all: ServiceRecord[]): string | null {
  if (isNew && !SLUG_PATTERN.test(item.id)) return `المعرّف غير صالح. ${slugHint}`;
  if (isNew && all.some((s) => s.id === item.id)) return 'توجد خدمة بهذا المعرّف. اختر معرّفاً آخر.';
  if (!item.title.ar.trim() && !item.title.en.trim()) return 'اكتب اسم الخدمة (بالعربية أو الإنجليزية على الأقل).';
  return null;
}

export function ServicesSection() {
  const collection = useCollection('services', normalizeService);

  return (
    <CollectionSection
      heading="الخدمات"
      description={
        <>
          تظهر في قسم «خبراتنا» وفي قائمة الخدمات في نموذج التواصل. الخدمات المعلّمة «في المخطط» لها مكان ثابت في
          المخطط التفاعلي، وأي خدمة جديدة تظهر كزر أسفله. أول خمس خدمات في الترتيب تظهر كاختيار سريع في نموذج التواصل.
        </>
      }
      noun="خدمة"
      collection={collection}
      createEmpty={createEmpty}
      validate={validate}
      thumbClass="aspect-square w-10"
      summarize={(s) => {
        const Icon = serviceIcon(s.icon);
        return {
          title: pick(s.title, 'ar'),
          subtitle: pick(s.tagline, 'ar'),
          placeholder: <Icon className="h-5 w-5 text-accent-600" aria-hidden="true" />,
          badges: diagramIds.has(s.id) ? <Badge tone="accent">في المخطط</Badge> : undefined,
        };
      }}
      renderEditor={({ value, onChange, isNew }) => {
        const set = <K extends keyof ServiceRecord>(key: K, v: ServiceRecord[K]) => onChange({ ...value, [key]: v });
        return (
          <>
            {isNew && (
              <Field
                label="المعرّف"
                required
                htmlFor="service-id"
                hint={`${slugHint} يُحفظ مع رسائل التواصل لمعرفة الخدمة المطلوبة، ولا يمكن تغييره بعد الإضافة.`}
              >
                <TextInput
                  id="service-id"
                  dir="ltr"
                  value={value.id}
                  onChange={(v) => set('id', v.toLowerCase().replace(/\s+/g, '-'))}
                  placeholder="cloud"
                  autoComplete="off"
                />
              </Field>
            )}

            <LocalizedField label="اسم الخدمة" required value={value.title} onChange={(v) => set('title', v)} />
            <LocalizedField
              label="العبارة القصيرة"
              value={value.tagline}
              onChange={(v) => set('tagline', v)}
              hint="تظهر فوق اسم الخدمة عند اختيارها، مثل: «بنى تتوسع مع نموك»."
            />
            <LocalizedField label="الوصف" multiline value={value.description} onChange={(v) => set('description', v)} />

            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-ink-800">الأيقونة</legend>
              <p className="-mt-0.5 mb-2 text-xs leading-6 text-ink-400">تظهر بجانب الخدمة في الاختيار السريع بنموذج التواصل.</p>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="الأيقونة">
                {serviceIconNames.map((name) => {
                  const Icon = serviceIcon(name);
                  const selected = value.icon === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={name}
                      title={name}
                      onClick={() => set('icon', name)}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                        selected
                          ? 'border-accent-500 bg-accent-50 text-accent-600 ring-2 ring-accent-500/20'
                          : 'border-ink-100 bg-white text-ink-500 hover:border-ink-200 hover:text-ink-800'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <RowList
              label="المزايا"
              hint="نقاط قصيرة تظهر تحت وصف الخدمة."
              items={value.features}
              onChange={(features) => set('features', features)}
              createItem={emptyLocalized}
              addLabel="إضافة ميزة"
              renderItem={(feature, update) => <LocalizedRow value={feature} onChange={update} />}
            />
          </>
        );
      }}
    />
  );
}
