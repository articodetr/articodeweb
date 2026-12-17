/*
# Site content CMS: projects, team members, services, admin access

1. New tables
- `admin_users` — who may use the admin dashboard (`/admin`).
  - `user_id` (uuid, primary key, references auth.users)
  - `created_at` (timestamptz)
- `projects` — the featured-work carousel.
- `team_members` — the team grid in the About section.
- `services` — the services section and the contact-form service list.
  Bilingual text is stored as jsonb `{ "en": "...", "ar": "..." }`; lists of
  bilingual text as jsonb arrays. Every content table has `sort_order`
  (ascending) and `published` (hidden from the site when false).

2. Security
- `is_admin()` — true when the signed-in user is listed in `admin_users`.
- Content tables: anyone may read published rows; admins may read all rows
  and insert, update and delete.
- `admin_users`: a user may see only their own row; rows are added by hand in
  the SQL editor (see the end of this file), never from the browser.
- `contact_submissions`: reading, updating and deleting are narrowed from
  "any signed-in user" to admins only. Anyone may still submit the form.
- Table privileges are granted explicitly, since newer Supabase projects do
  not expose new tables to the API roles by default.

3. Storage
- Public bucket `site-media` for uploaded images (max 10 MB, images only).
  Anyone may view; only admins may upload, replace or delete.

4. Seed
- The current site content, so the site looks the same on day one.
*/

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.admin_users TO service_role;

DROP POLICY IF EXISTS "admin_users_read_own" ON public.admin_users;
CREATE POLICY "admin_users_read_own"
  ON public.admin_users FOR SELECT
  TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Content tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.projects (
  id text PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9-]*$'),
  sort_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  name jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  category jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  blurb jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  tags jsonb NOT NULL DEFAULT '[]',
  image text NOT NULL DEFAULT '',
  image_webp text,
  tint text NOT NULL DEFAULT '#1f262e' CHECK (tint ~ '^#[0-9a-fA-F]{6}$'),
  link text NOT NULL DEFAULT '',
  metric jsonb NOT NULL DEFAULT '{"value":{"en":"","ar":""},"label":{"en":"","ar":""}}',
  year text NOT NULL DEFAULT '',
  duration jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  stack jsonb NOT NULL DEFAULT '[]',
  results jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (jsonb_typeof(name) = 'object'),
  CHECK (jsonb_typeof(category) = 'object'),
  CHECK (jsonb_typeof(blurb) = 'object'),
  CHECK (jsonb_typeof(tags) = 'array'),
  CHECK (jsonb_typeof(metric) = 'object'),
  CHECK (jsonb_typeof(duration) = 'object'),
  CHECK (jsonb_typeof(stack) = 'array'),
  CHECK (jsonb_typeof(results) = 'array')
);

CREATE TABLE IF NOT EXISTS public.team_members (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  sort_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  name jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  role jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  initials text NOT NULL DEFAULT '',
  image text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (jsonb_typeof(name) = 'object'),
  CHECK (jsonb_typeof(role) = 'object')
);

CREATE TABLE IF NOT EXISTS public.services (
  id text PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9-]*$'),
  sort_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  title jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  tagline jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  description jsonb NOT NULL DEFAULT '{"en":"","ar":""}',
  icon text NOT NULL DEFAULT '',
  features jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (jsonb_typeof(title) = 'object'),
  CHECK (jsonb_typeof(tagline) = 'object'),
  CHECK (jsonb_typeof(description) = 'object'),
  CHECK (jsonb_typeof(features) = 'array')
);

CREATE INDEX IF NOT EXISTS projects_order_idx ON public.projects (sort_order, created_at);
CREATE INDEX IF NOT EXISTS team_members_order_idx ON public.team_members (sort_order, created_at);
CREATE INDEX IF NOT EXISTS services_order_idx ON public.services (sort_order, created_at);

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['projects', 'team_members', 'services'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I', t || '_touch_updated_at', t);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at()',
      t || '_touch_updated_at', t
    );

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated', t);
    EXECUTE format('GRANT INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_public_read', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (published)',
      t || '_public_read', t
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_read', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING ((SELECT public.is_admin()))',
      t || '_admin_read', t
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_insert', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_admin()))',
      t || '_admin_insert', t
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_update', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()))',
      t || '_admin_update', t
    );

    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_delete', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE TO authenticated USING ((SELECT public.is_admin()))',
      t || '_admin_delete', t
    );
  END LOOP;
END;
$$;

-- ---------------------------------------------------------------------------
-- Contact submissions: staff access becomes admin-only
-- ---------------------------------------------------------------------------

-- Newer Supabase projects no longer grant API roles access to new tables by
-- default; without these the public form cannot insert at all.
GRANT INSERT ON public.contact_submissions TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_submissions TO authenticated;
GRANT ALL ON public.contact_submissions TO service_role;

DROP POLICY IF EXISTS "auth_select_contact_submissions" ON public.contact_submissions;
CREATE POLICY "auth_select_contact_submissions"
  ON public.contact_submissions FOR SELECT
  TO authenticated USING ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "auth_update_contact_submissions" ON public.contact_submissions;
CREATE POLICY "auth_update_contact_submissions"
  ON public.contact_submissions FOR UPDATE
  TO authenticated USING ((SELECT public.is_admin())) WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "auth_delete_contact_submissions" ON public.contact_submissions;
CREATE POLICY "auth_delete_contact_submissions"
  ON public.contact_submissions FOR DELETE
  TO authenticated USING ((SELECT public.is_admin()));

-- ---------------------------------------------------------------------------
-- Storage: uploaded images
-- ---------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'site-media', 'site-media', true, 10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "site_media_admin_read" ON storage.objects;
CREATE POLICY "site_media_admin_read"
  ON storage.objects FOR SELECT
  TO authenticated USING (bucket_id = 'site-media' AND (SELECT public.is_admin()));

DROP POLICY IF EXISTS "site_media_admin_insert" ON storage.objects;
CREATE POLICY "site_media_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'site-media' AND (SELECT public.is_admin()));

DROP POLICY IF EXISTS "site_media_admin_update" ON storage.objects;
CREATE POLICY "site_media_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'site-media' AND (SELECT public.is_admin()));

DROP POLICY IF EXISTS "site_media_admin_delete" ON storage.objects;
CREATE POLICY "site_media_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'site-media' AND (SELECT public.is_admin()));

-- ---------------------------------------------------------------------------
-- Seed: the content the site shipped with
-- ---------------------------------------------------------------------------

INSERT INTO public.projects (id, sort_order, published, name, category, blurb, tags, image, image_webp, tint, link, metric, year, duration, stack, results) VALUES
  ('yca', 1, true, '{"en":"YCA Birmingham","ar":"الجالية اليمنية في برمنغهام"}'::jsonb, '{"en":"Web Development","ar":"تطوير الويب"}'::jsonb, '{"en":"The official platform of the Yemeni Community Association in Birmingham — programmes, events, and legal support services for the community.","ar":"المنصة الرسمية لجمعية الجالية اليمنية في برمنغهام — برامج وفعاليات وخدمات دعم قانوني لأبناء الجالية."}'::jsonb, '[{"en":"Community platform","ar":"منصة مجتمعية"},{"en":"Programmes & events","ar":"برامج وفعاليات"},{"en":"Legal services","ar":"خدمات قانونية"},{"en":"Non-profit","ar":"غير ربحي"}]'::jsonb, 'projects/yca-birmingham.jpg', 'projects/yca-birmingham.webp', '#4a3520', 'https://yca-birmingham.org.uk', '{"value":{"en":"UK","ar":"بريطانيا"},"label":{"en":"Birmingham","ar":"برمنغهام"}}'::jsonb, '2024', '{"en":"10 weeks","ar":"10 أسابيع"}'::jsonb, '["React","TypeScript","Tailwind CSS","Supabase","Vercel"]'::jsonb, '[{"value":"3x","label":{"en":"More event signups","ar":"تضاعف التسجيل في الفعاليات"}},{"value":"1.1s","label":{"en":"Median page load","ar":"متوسط زمن التحميل"}},{"value":"40+","label":{"en":"Programmes published","ar":"برنامجاً منشوراً"}}]'::jsonb),
  ('owis', 2, true, '{"en":"Owis Al-Qarni Waqf","ar":"وقف أويس القرني"}'::jsonb, '{"en":"Web Development","ar":"تطوير الويب"}'::jsonb, '{"en":"The digital home of an endowment foundation building sustainable investment vehicles and partner programmes that serve Yemen''s development.","ar":"الواجهة الرقمية لمؤسسة وقفية تبني أوعية استثمارية مستدامة وبرامج شراكة تخدم نهوض اليمن."}'::jsonb, '[{"en":"Waqf & endowment","ar":"وقف واستثمار خيري"},{"en":"Sustainable programmes","ar":"برامج مستدامة"},{"en":"Arabic RTL","ar":"عربي RTL"},{"en":"Non-profit","ar":"غير ربحي"}]'::jsonb, 'projects/owis-qarni.jpg', 'projects/owis-qarni.webp', '#4a1220', 'https://veysvakfi.org', '{"value":{"en":"AR","ar":"عربي"},"label":{"en":"Arabic-first platform","ar":"منصة عربية بالكامل"}}'::jsonb, '2025', '{"en":"8 weeks","ar":"8 أسابيع"}'::jsonb, '["React","TypeScript","Framer Motion","Tailwind CSS","Vercel"]'::jsonb, '[{"value":"3","label":{"en":"Languages served","ar":"لغات مدعومة"}},{"value":"4","label":{"en":"Programme tracks","ar":"مسارات برامج"}},{"value":"95+","label":{"en":"Lighthouse score","ar":"درجة Lighthouse"}}]'::jsonb),
  ('niola', 3, true, '{"en":"Niola Lounge","ar":"نيولا لاونج"}'::jsonb, '{"en":"Web Development","ar":"تطوير الويب"}'::jsonb, '{"en":"The online presence of a Nile-view lounge in Zamalek, Cairo — coffee, shisha, and an atmosphere worth the visit.","ar":"الحضور الرقمي لصالة بإطلالة على النيل في الزمالك بالقاهرة — قهوة وشيشة وأجواء تستحق الزيارة."}'::jsonb, '[{"en":"Hospitality","ar":"ضيافة"},{"en":"Café & lounge","ar":"مقهى ولاونج"},{"en":"Menu experience","ar":"تجربة قائمة طعام"},{"en":"Cairo","ar":"القاهرة"}]'::jsonb, 'projects/niola-lounge.jpg', 'projects/niola-lounge.webp', '#3d2c11', 'https://niola-lounge.vercel.app', '{"value":{"en":"Nile","ar":"النيل"},"label":{"en":"Zamalek, Cairo","ar":"الزمالك، القاهرة"}}'::jsonb, '2024', '{"en":"5 weeks","ar":"5 أسابيع"}'::jsonb, '["React","TypeScript","Tailwind CSS","Vercel"]'::jsonb, '[{"value":"60+","label":{"en":"Menu items online","ar":"صنفاً في القائمة الرقمية"}},{"value":"2x","label":{"en":"Reservation enquiries","ar":"تضاعف طلبات الحجز"}},{"value":"0.9s","label":{"en":"Median page load","ar":"متوسط زمن التحميل"}}]'::jsonb),
  ('laqmah', 4, true, '{"en":"LQMAH Cafe & Bakery","ar":"لقمة — مقهى ومخبز"}'::jsonb, '{"en":"Web Development","ar":"تطوير الويب"}'::jsonb, '{"en":"A bilingual site for a specialty coffee cafe and bakery in Melvindale, Michigan — menu, atmosphere, and community in two languages.","ar":"موقع ثنائي اللغة لمقهى قهوة مختصة ومخبز في ميلفينديل بولاية ميشيغان — القائمة والأجواء والمجتمع بلغتين."}'::jsonb, '[{"en":"Café & bakery","ar":"مقهى ومخبز"},{"en":"Specialty coffee","ar":"قهوة مختصة"},{"en":"Bilingual EN·AR","ar":"ثنائي اللغة EN·AR"},{"en":"Michigan, USA","ar":"ميشيغان، أمريكا"}]'::jsonb, 'projects/laqmah-cafe.jpg', 'projects/laqmah-cafe.webp', '#3d1520', 'https://laqmah.vercel.app', '{"value":{"en":"EN·AR","ar":"EN·AR"},"label":{"en":"Bilingual experience","ar":"تجربة بلغتين"}}'::jsonb, '2025', '{"en":"6 weeks","ar":"6 أسابيع"}'::jsonb, '["React","TypeScript","Tailwind CSS","i18n RTL","Vercel"]'::jsonb, '[{"value":"2","label":{"en":"Full languages","ar":"لغتان كاملتان"}},{"value":"45+","label":{"en":"Products showcased","ar":"منتجاً معروضاً"}},{"value":"98","label":{"en":"Accessibility score","ar":"درجة إمكانية الوصول"}}]'::jsonb),
  ('beckah', 5, true, '{"en":"Beckah Exchange","ar":"بيكاه إكستشينج"}'::jsonb, '{"en":"E-commerce","ar":"التجارة الإلكترونية"}'::jsonb, '{"en":"A community marketplace for pre-owned and donated items with live auctions — every purchase supports the Beckah Foundation''s mission.","ar":"سوق مجتمعي للمقتنيات المستعملة والمتبرَّع بها مع مزادات مباشرة — كل عملية شراء تدعم رسالة مؤسسة بيكاه."}'::jsonb, '[{"en":"Marketplace","ar":"سوق إلكتروني"},{"en":"Live auctions","ar":"مزادات مباشرة"},{"en":"Donations","ar":"تبرعات"},{"en":"Non-profit commerce","ar":"تجارة خيرية"}]'::jsonb, 'projects/beckah-exchange.jpg', 'projects/beckah-exchange.webp', '#123a2a', 'https://beckahex.org', '{"value":{"en":"Live","ar":"مباشر"},"label":{"en":"Auctions & marketplace","ar":"مزادات وسوق"}}'::jsonb, '2025', '{"en":"14 weeks","ar":"14 أسبوعاً"}'::jsonb, '["React","TypeScript","Supabase","Realtime WS","Stripe","Vercel"]'::jsonb, '[{"value":"500+","label":{"en":"Listings at launch","ar":"قطعة معروضة عند الإطلاق"}},{"value":"Live","label":{"en":"Realtime bidding","ar":"مزايدة لحظية"}},{"value":"100%","label":{"en":"Proceeds to mission","ar":"من العوائد للرسالة"}}]'::jsonb),
  ('tavasul', 6, true, '{"en":"Tavasul Relief & Development","ar":"جمعية تواصل للإغاثة والتنمية"}'::jsonb, '{"en":"Web Development","ar":"تطوير الويب"}'::jsonb, '{"en":"The official platform of a licensed relief and development association in Istanbul — urgent appeals, projects, and donations supporting families in Yemen, Syria, Palestine, and Africa.","ar":"المنصة الرسمية لجمعية إغاثية وتنموية مرخّصة في إسطنبول — نداءات عاجلة ومشاريع وتبرعات لدعم الأسر في اليمن وسوريا وفلسطين وأفريقيا."}'::jsonb, '[{"en":"Humanitarian relief","ar":"إغاثة إنسانية"},{"en":"Online donations","ar":"تبرعات إلكترونية"},{"en":"Trilingual AR·TR·EN","ar":"ثلاثي اللغة AR·TR·EN"},{"en":"Non-profit","ar":"غير ربحي"}]'::jsonb, 'projects/tavasul-platform.jpg', 'projects/tavasul-platform.webp', '#0b3a4d', 'https://tavasul-platform.vercel.app', '{"value":{"en":"AR·TR·EN","ar":"AR·TR·EN"},"label":{"en":"Three languages","ar":"ثلاث لغات"}}'::jsonb, '2026', '{"en":"2 weeks","ar":"أسبوعان"}'::jsonb, '["Next.js","TypeScript","Tailwind CSS","Supabase","Framer Motion","Vercel"]'::jsonb, '[{"value":"5","label":{"en":"Regions served","ar":"مناطق عمل"}},{"value":"3","label":{"en":"Languages served","ar":"لغات مدعومة"}},{"value":"4","label":{"en":"Donation currencies","ar":"عملات للتبرع"}}]'::jsonb),
  ('raydan', 7, true, '{"en":"Raydan Forum","ar":"منتدى ريدان"}'::jsonb, '{"en":"Web Development","ar":"تطوير الويب"}'::jsonb, '{"en":"The platform of an independent British-Yemeni forum in London — policy briefings, news, and events on Yemen and the MENA region, in English and Arabic.","ar":"منصة منتدى بريطاني-يمني مستقل في لندن — موجزات سياسات وأخبار وفعاليات حول الشأن اليمني والمنطقة، بالعربية والإنجليزية."}'::jsonb, '[{"en":"Think tank","ar":"مركز فكر"},{"en":"Policy briefings","ar":"موجزات سياسات"},{"en":"Bilingual EN·AR","ar":"ثنائي اللغة EN·AR"},{"en":"London, UK","ar":"لندن، بريطانيا"}]'::jsonb, 'projects/raydan-forum.jpg', 'projects/raydan-forum.webp', '#16213d', 'https://raydanforum.org', '{"value":{"en":"UK","ar":"بريطانيا"},"label":{"en":"London","ar":"لندن"}}'::jsonb, '2025', '{"en":"Ongoing","ar":"مستمر"}'::jsonb, '["React","TypeScript","Vite","Tailwind CSS","Supabase"]'::jsonb, '[{"value":"2","label":{"en":"Full languages","ar":"لغتان كاملتان"}},{"value":"CMS","label":{"en":"Built-in admin dashboard","ar":"لوحة تحكم مدمجة"}},{"value":"6","label":{"en":"Content sections","ar":"أقسام محتوى"}}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.team_members (id, sort_order, published, name, role, initials, image) VALUES
  ('jalal-al-omari', 1, true, '{"en":"Jalal Al-Omari","ar":"جلال العمري"}'::jsonb, '{"en":"Company President","ar":"رئيس الشركة"}'::jsonb, 'JA', 'team/jalal-alomari.jpg'),
  ('mohammed-al-dhaheri', 2, true, '{"en":"Mohammed Al-Dhaheri","ar":"محمد الظاهري"}'::jsonb, '{"en":"Chief Executive Officer","ar":"المدير التنفيذي"}'::jsonb, 'MA', 'team/mohammed-al-dhaheri.jpg'),
  ('emad-al-shabati', 3, true, '{"en":"Emad Al-Shabati","ar":"عماد الشباطي"}'::jsonb, '{"en":"Relations Officer","ar":"مسؤول العلاقات"}'::jsonb, 'EA', 'team/emad-al-shabati.jpg'),
  ('abdulrahman-al-durrah', 4, true, '{"en":"Abdulrahman Al-Durrah","ar":"عبدالرحمن الدره"}'::jsonb, '{"en":"Marketing Officer","ar":"مسؤول التسويق"}'::jsonb, 'AD', 'team/abdulrahman-aldurrah.jpg'),
  ('laila-qasim', 5, true, '{"en":"Laila Qasim","ar":"ليلى قاسم"}'::jsonb, '{"en":"Projects Director","ar":"مديرة المشاريع"}'::jsonb, 'LQ', null)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.services (id, sort_order, published, title, tagline, description, icon, features) VALUES
  ('software', 1, true, '{"en":"Software Systems","ar":"الأنظمة البرمجية"}'::jsonb, '{"en":"Architectures that scale","ar":"بنى تتوسع مع نموك"}'::jsonb, '{"en":"Distributed backends, microservices, and mission-critical platforms engineered for reliability and scale.","ar":"أنظمة خلفية موزعة وخدمات مصغّرة ومنصات حرجة مهندسة للموثوقية والتوسع."}'::jsonb, 'Cpu', '[{"en":"Microservices & APIs","ar":"خدمات مصغّرة وواجهات API"},{"en":"Distributed systems","ar":"أنظمة موزعة"},{"en":"Real-time data pipelines","ar":"خطوط بيانات لحظية"},{"en":"Cloud-native infra","ar":"بنية سحابية أصيلة"}]'::jsonb),
  ('mobile', 2, true, '{"en":"Mobile Apps","ar":"تطبيقات الجوال"}'::jsonb, '{"en":"Native-feeling, cross-platform","ar":"إحساس أصلي، متعددة المنصات"}'::jsonb, '{"en":"Polished iOS and Android experiences with offline-first design and buttery 60fps interactions.","ar":"تجارب متقنة على iOS وأندرويد بتصميم يعمل دون اتصال وتفاعلات سلسة بمعدل 60 إطاراً في الثانية."}'::jsonb, 'Smartphone', '[{"en":"iOS & Android","ar":"iOS وأندرويد"},{"en":"Offline-first sync","ar":"مزامنة دون اتصال"},{"en":"Push & notifications","ar":"إشعارات فورية"},{"en":"App Store delivery","ar":"نشر على المتاجر"}]'::jsonb),
  ('web', 3, true, '{"en":"Web Development","ar":"تطوير الويب"}'::jsonb, '{"en":"Fast, beautiful, accessible","ar":"سريع، جميل، سهل الوصول"}'::jsonb, '{"en":"Marketing sites, dashboards, and full-stack web apps with sub-second loads and pixel-perfect UI.","ar":"مواقع تسويقية ولوحات تحكم وتطبيقات ويب متكاملة بتحميل أقل من ثانية وواجهات متقنة حتى البكسل."}'::jsonb, 'Globe', '[{"en":"SPA & SSR","ar":"تطبيقات SPA وSSR"},{"en":"Design systems","ar":"أنظمة تصميم"},{"en":"Performance budgets","ar":"ميزانيات أداء"},{"en":"Accessibility (a11y)","ar":"إمكانية الوصول"}]'::jsonb),
  ('iot', 4, true, '{"en":"IoT","ar":"إنترنت الأشياء"}'::jsonb, '{"en":"Connected hardware & firmware","ar":"عتاد وبرمجيات مدمجة متصلة"}'::jsonb, '{"en":"Embedded firmware, edge gateways, and device clouds that turn sensor data into decisions.","ar":"برمجيات مدمجة وبوابات طرفية وسحابات أجهزة تحوّل بيانات المستشعرات إلى قرارات."}'::jsonb, 'Radio', '[{"en":"Embedded firmware","ar":"برمجيات مدمجة"},{"en":"Edge & gateway","ar":"حوسبة طرفية وبوابات"},{"en":"Device telemetry","ar":"قياس عن بُعد للأجهزة"},{"en":"OTA updates","ar":"تحديثات عبر الأثير"}]'::jsonb),
  ('seo', 5, true, '{"en":"SEO","ar":"تحسين محركات البحث"}'::jsonb, '{"en":"Rank, measure, repeat","ar":"تصدّر، قِس، كرّر"}'::jsonb, '{"en":"Technical SEO, structured data, and content strategy that compounds organic traffic over time.","ar":"تحسين تقني وبيانات منظمة واستراتيجية محتوى تضاعف الزيارات المجانية مع الوقت."}'::jsonb, 'Search', '[{"en":"Technical audits","ar":"تدقيقات تقنية"},{"en":"Core Web Vitals","ar":"مؤشرات الويب الأساسية"},{"en":"Structured data","ar":"بيانات منظمة"},{"en":"Content strategy","ar":"استراتيجية محتوى"}]'::jsonb),
  ('ai', 6, true, '{"en":"Artificial Intelligence","ar":"الذكاء الاصطناعي"}'::jsonb, '{"en":"Models that earn their keep","ar":"نماذج تستحق تكلفتها"}'::jsonb, '{"en":"LLM integrations, computer vision, and predictive models deployed behind your products.","ar":"تكاملات نماذج لغوية ورؤية حاسوبية ونماذج تنبؤية تعمل خلف منتجاتك."}'::jsonb, 'Brain', '[{"en":"LLM integrations","ar":"تكاملات النماذج اللغوية"},{"en":"Computer vision","ar":"رؤية حاسوبية"},{"en":"Predictive models","ar":"نماذج تنبؤية"},{"en":"RAG & agents","ar":"RAG ووكلاء ذكيون"}]'::jsonb),
  ('automation', 7, true, '{"en":"Automation","ar":"الأتمتة"}'::jsonb, '{"en":"Remove the repetitive","ar":"تخلّص من المتكرر"}'::jsonb, '{"en":"Workflow engines, integrations, and internal tooling that remove manual work from your operations.","ar":"محركات سير عمل وتكاملات وأدوات داخلية تزيل العمل اليدوي من عملياتك."}'::jsonb, 'Workflow', '[{"en":"Workflow engines","ar":"محركات سير العمل"},{"en":"API integrations","ar":"تكاملات API"},{"en":"Internal tooling","ar":"أدوات داخلية"},{"en":"Process mining","ar":"تنقيب العمليات"}]'::jsonb),
  ('cybersecurity', 8, true, '{"en":"Cybersecurity","ar":"الأمن السيبراني"}'::jsonb, '{"en":"Secure by construction","ar":"آمن بالتصميم"}'::jsonb, '{"en":"Threat modeling, penetration testing, and zero-trust architecture woven through every layer.","ar":"نمذجة تهديدات واختبار اختراق وبنية انعدام الثقة منسوجة في كل طبقة."}'::jsonb, 'ShieldCheck', '[{"en":"Threat modeling","ar":"نمذجة التهديدات"},{"en":"Pen testing","ar":"اختبار الاختراق"},{"en":"Zero-trust design","ar":"تصميم انعدام الثقة"},{"en":"Compliance & audit","ar":"امتثال وتدقيق"}]'::jsonb),
  ('ecommerce', 9, true, '{"en":"E-commerce","ar":"التجارة الإلكترونية"}'::jsonb, '{"en":"Stores that convert","ar":"متاجر تحوّل الزوار عملاء"}'::jsonb, '{"en":"Headless storefronts, checkout optimization, and inventory systems built for conversion and scale.","ar":"واجهات متاجر مرنة وتحسين لمسار الدفع وأنظمة مخزون مبنية للتحويل والتوسع."}'::jsonb, 'ShoppingBag', '[{"en":"Headless storefronts","ar":"واجهات متاجر مرنة"},{"en":"Checkout optimization","ar":"تحسين مسار الدفع"},{"en":"Inventory & ERP","ar":"مخزون وأنظمة ERP"},{"en":"Subscriptions","ar":"اشتراكات"}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Granting admin access (run by hand, once per admin)
-- ---------------------------------------------------------------------------
-- 1. Supabase dashboard → Authentication → Users → "Add user" (email + password,
--    tick "Auto Confirm User").
-- 2. In the SQL editor, replace the email and run:
--
--    INSERT INTO public.admin_users (user_id)
--    SELECT id FROM auth.users WHERE email = 'admin@example.com'
--    ON CONFLICT DO NOTHING;
