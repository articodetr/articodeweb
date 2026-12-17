import {
  emptyLocalized,
  initialsFrom,
  normalizeTeamMember,
  pick,
  type TeamMemberRecord,
} from '@/data/siteContent';
import { CollectionSection } from '../components/CollectionSection';
import { Field, ImageField, LocalizedField, TextInput } from '../components/ui';
import { useCollection } from '../lib/useCollection';

const createEmpty = (): TeamMemberRecord => ({
  id: crypto.randomUUID(),
  sort_order: 0,
  published: true,
  name: emptyLocalized(),
  role: emptyLocalized(),
  initials: '',
  image: null,
});

function validate(item: TeamMemberRecord): string | null {
  if (!item.name.ar.trim() && !item.name.en.trim()) return 'اكتب الاسم (بالعربية أو الإنجليزية على الأقل).';
  return null;
}

/** Fills in initials from the English name when left empty. */
const withInitials = (item: TeamMemberRecord): TeamMemberRecord =>
  item.initials.trim() ? item : { ...item, initials: initialsFrom(item.name.en || item.name.ar) };

export function TeamSection() {
  const collection = useCollection('team_members', normalizeTeamMember);
  const save: typeof collection.save = (item, isNew) => collection.save(withInitials(item), isNew);

  return (
    <CollectionSection
      heading="الفريق"
      description="أعضاء الفريق في قسم «من نحن». الضغط على بطاقة العضو في الموقع يفتح محادثة واتساب باسمه."
      noun="عضو"
      collection={{ ...collection, save }}
      createEmpty={createEmpty}
      validate={validate}
      thumbClass="aspect-[4/5] w-12"
      summarize={(m) => ({
        title: pick(m.name, 'ar'),
        subtitle: pick(m.role, 'ar'),
        image: m.image,
        placeholder: <span className="text-xs font-bold">{m.initials || initialsFrom(m.name.en)}</span>,
      })}
      renderEditor={({ value, onChange }) => (
        <>
          <LocalizedField label="الاسم" required value={value.name} onChange={(name) => onChange({ ...value, name })} />
          <LocalizedField label="المنصب" value={value.role} onChange={(role) => onChange({ ...value, role })} />
          <ImageField
            label="الصورة الشخصية"
            value={value.image}
            onChange={(image) => onChange({ ...value, image })}
            folder="team"
            maxWidth={1000}
            aspect="aspect-[4/5]"
            hint="صورة عمودية يظهر فيها الوجه في المنتصف. بدون صورة تظهر الأحرف الأولى من الاسم."
          />
          <Field
            label="الأحرف الأولى"
            htmlFor="member-initials"
            hint="تظهر مكان الصورة إذا لم تُرفع صورة. تُملأ تلقائياً من الاسم الإنجليزي إذا تُركت فارغة."
          >
            <TextInput
              id="member-initials"
              dir="ltr"
              maxLength={3}
              value={value.initials}
              onChange={(initials) => onChange({ ...value, initials: initials.toUpperCase() })}
              placeholder={initialsFrom(value.name.en) || 'AB'}
              className="admin-input max-w-[8rem]"
            />
          </Field>
        </>
      )}
    />
  );
}
