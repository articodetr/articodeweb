import type { SiteContent } from './siteContent';

/**
 * Built-in copy of the site content. The site renders it until the live
 * content arrives from Supabase, and keeps it whenever the database cannot be
 * reached. The same data seeds the database
 * (supabase/migrations/20261217120000_site_content_cms.sql).
 */
export const defaultContent: SiteContent = {
  "projects": [
    {
      "id": "yca",
      "sort_order": 1,
      "published": true,
      "name": {
        "en": "YCA Birmingham",
        "ar": "الجالية اليمنية في برمنغهام"
      },
      "category": {
        "en": "Web Development",
        "ar": "تطوير الويب"
      },
      "blurb": {
        "en": "The official platform of the Yemeni Community Association in Birmingham — programmes, events, and legal support services for the community.",
        "ar": "المنصة الرسمية لجمعية الجالية اليمنية في برمنغهام — برامج وفعاليات وخدمات دعم قانوني لأبناء الجالية."
      },
      "tags": [
        {
          "en": "Community platform",
          "ar": "منصة مجتمعية"
        },
        {
          "en": "Programmes & events",
          "ar": "برامج وفعاليات"
        },
        {
          "en": "Legal services",
          "ar": "خدمات قانونية"
        },
        {
          "en": "Non-profit",
          "ar": "غير ربحي"
        }
      ],
      "image": "projects/yca-birmingham.jpg",
      "image_webp": "projects/yca-birmingham.webp",
      "tint": "#4a3520",
      "link": "https://yca-birmingham.org.uk",
      "metric": {
        "value": {
          "en": "UK",
          "ar": "بريطانيا"
        },
        "label": {
          "en": "Birmingham",
          "ar": "برمنغهام"
        }
      },
      "year": "2024",
      "duration": {
        "en": "10 weeks",
        "ar": "10 أسابيع"
      },
      "stack": [
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Supabase",
        "Vercel"
      ],
      "results": [
        {
          "value": "3x",
          "label": {
            "en": "More event signups",
            "ar": "تضاعف التسجيل في الفعاليات"
          }
        },
        {
          "value": "1.1s",
          "label": {
            "en": "Median page load",
            "ar": "متوسط زمن التحميل"
          }
        },
        {
          "value": "40+",
          "label": {
            "en": "Programmes published",
            "ar": "برنامجاً منشوراً"
          }
        }
      ]
    },
    {
      "id": "owis",
      "sort_order": 2,
      "published": true,
      "name": {
        "en": "Owis Al-Qarni Waqf",
        "ar": "وقف أويس القرني"
      },
      "category": {
        "en": "Web Development",
        "ar": "تطوير الويب"
      },
      "blurb": {
        "en": "The digital home of an endowment foundation building sustainable investment vehicles and partner programmes that serve Yemen's development.",
        "ar": "الواجهة الرقمية لمؤسسة وقفية تبني أوعية استثمارية مستدامة وبرامج شراكة تخدم نهوض اليمن."
      },
      "tags": [
        {
          "en": "Waqf & endowment",
          "ar": "وقف واستثمار خيري"
        },
        {
          "en": "Sustainable programmes",
          "ar": "برامج مستدامة"
        },
        {
          "en": "Arabic RTL",
          "ar": "عربي RTL"
        },
        {
          "en": "Non-profit",
          "ar": "غير ربحي"
        }
      ],
      "image": "projects/owis-qarni.jpg",
      "image_webp": "projects/owis-qarni.webp",
      "tint": "#4a1220",
      "link": "https://veysvakfi.org",
      "metric": {
        "value": {
          "en": "AR",
          "ar": "عربي"
        },
        "label": {
          "en": "Arabic-first platform",
          "ar": "منصة عربية بالكامل"
        }
      },
      "year": "2025",
      "duration": {
        "en": "8 weeks",
        "ar": "8 أسابيع"
      },
      "stack": [
        "React",
        "TypeScript",
        "Framer Motion",
        "Tailwind CSS",
        "Vercel"
      ],
      "results": [
        {
          "value": "3",
          "label": {
            "en": "Languages served",
            "ar": "لغات مدعومة"
          }
        },
        {
          "value": "4",
          "label": {
            "en": "Programme tracks",
            "ar": "مسارات برامج"
          }
        },
        {
          "value": "95+",
          "label": {
            "en": "Lighthouse score",
            "ar": "درجة Lighthouse"
          }
        }
      ]
    },
    {
      "id": "niola",
      "sort_order": 3,
      "published": true,
      "name": {
        "en": "Niola Lounge",
        "ar": "نيولا لاونج"
      },
      "category": {
        "en": "Web Development",
        "ar": "تطوير الويب"
      },
      "blurb": {
        "en": "The online presence of a Nile-view lounge in Zamalek, Cairo — coffee, shisha, and an atmosphere worth the visit.",
        "ar": "الحضور الرقمي لصالة بإطلالة على النيل في الزمالك بالقاهرة — قهوة وشيشة وأجواء تستحق الزيارة."
      },
      "tags": [
        {
          "en": "Hospitality",
          "ar": "ضيافة"
        },
        {
          "en": "Café & lounge",
          "ar": "مقهى ولاونج"
        },
        {
          "en": "Menu experience",
          "ar": "تجربة قائمة طعام"
        },
        {
          "en": "Cairo",
          "ar": "القاهرة"
        }
      ],
      "image": "projects/niola-lounge.jpg",
      "image_webp": "projects/niola-lounge.webp",
      "tint": "#3d2c11",
      "link": "https://niola-lounge.vercel.app",
      "metric": {
        "value": {
          "en": "Nile",
          "ar": "النيل"
        },
        "label": {
          "en": "Zamalek, Cairo",
          "ar": "الزمالك، القاهرة"
        }
      },
      "year": "2024",
      "duration": {
        "en": "5 weeks",
        "ar": "5 أسابيع"
      },
      "stack": [
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Vercel"
      ],
      "results": [
        {
          "value": "60+",
          "label": {
            "en": "Menu items online",
            "ar": "صنفاً في القائمة الرقمية"
          }
        },
        {
          "value": "2x",
          "label": {
            "en": "Reservation enquiries",
            "ar": "تضاعف طلبات الحجز"
          }
        },
        {
          "value": "0.9s",
          "label": {
            "en": "Median page load",
            "ar": "متوسط زمن التحميل"
          }
        }
      ]
    },
    {
      "id": "laqmah",
      "sort_order": 4,
      "published": true,
      "name": {
        "en": "LQMAH Cafe & Bakery",
        "ar": "لقمة — مقهى ومخبز"
      },
      "category": {
        "en": "Web Development",
        "ar": "تطوير الويب"
      },
      "blurb": {
        "en": "A bilingual site for a specialty coffee cafe and bakery in Melvindale, Michigan — menu, atmosphere, and community in two languages.",
        "ar": "موقع ثنائي اللغة لمقهى قهوة مختصة ومخبز في ميلفينديل بولاية ميشيغان — القائمة والأجواء والمجتمع بلغتين."
      },
      "tags": [
        {
          "en": "Café & bakery",
          "ar": "مقهى ومخبز"
        },
        {
          "en": "Specialty coffee",
          "ar": "قهوة مختصة"
        },
        {
          "en": "Bilingual EN·AR",
          "ar": "ثنائي اللغة EN·AR"
        },
        {
          "en": "Michigan, USA",
          "ar": "ميشيغان، أمريكا"
        }
      ],
      "image": "projects/laqmah-cafe.jpg",
      "image_webp": "projects/laqmah-cafe.webp",
      "tint": "#3d1520",
      "link": "https://laqmah.vercel.app",
      "metric": {
        "value": {
          "en": "EN·AR",
          "ar": "EN·AR"
        },
        "label": {
          "en": "Bilingual experience",
          "ar": "تجربة بلغتين"
        }
      },
      "year": "2025",
      "duration": {
        "en": "6 weeks",
        "ar": "6 أسابيع"
      },
      "stack": [
        "React",
        "TypeScript",
        "Tailwind CSS",
        "i18n RTL",
        "Vercel"
      ],
      "results": [
        {
          "value": "2",
          "label": {
            "en": "Full languages",
            "ar": "لغتان كاملتان"
          }
        },
        {
          "value": "45+",
          "label": {
            "en": "Products showcased",
            "ar": "منتجاً معروضاً"
          }
        },
        {
          "value": "98",
          "label": {
            "en": "Accessibility score",
            "ar": "درجة إمكانية الوصول"
          }
        }
      ]
    },
    {
      "id": "beckah",
      "sort_order": 5,
      "published": true,
      "name": {
        "en": "Beckah Exchange",
        "ar": "بيكاه إكستشينج"
      },
      "category": {
        "en": "E-commerce",
        "ar": "التجارة الإلكترونية"
      },
      "blurb": {
        "en": "A community marketplace for pre-owned and donated items with live auctions — every purchase supports the Beckah Foundation's mission.",
        "ar": "سوق مجتمعي للمقتنيات المستعملة والمتبرَّع بها مع مزادات مباشرة — كل عملية شراء تدعم رسالة مؤسسة بيكاه."
      },
      "tags": [
        {
          "en": "Marketplace",
          "ar": "سوق إلكتروني"
        },
        {
          "en": "Live auctions",
          "ar": "مزادات مباشرة"
        },
        {
          "en": "Donations",
          "ar": "تبرعات"
        },
        {
          "en": "Non-profit commerce",
          "ar": "تجارة خيرية"
        }
      ],
      "image": "projects/beckah-exchange.jpg",
      "image_webp": "projects/beckah-exchange.webp",
      "tint": "#123a2a",
      "link": "https://beckahex.org",
      "metric": {
        "value": {
          "en": "Live",
          "ar": "مباشر"
        },
        "label": {
          "en": "Auctions & marketplace",
          "ar": "مزادات وسوق"
        }
      },
      "year": "2025",
      "duration": {
        "en": "14 weeks",
        "ar": "14 أسبوعاً"
      },
      "stack": [
        "React",
        "TypeScript",
        "Supabase",
        "Realtime WS",
        "Stripe",
        "Vercel"
      ],
      "results": [
        {
          "value": "500+",
          "label": {
            "en": "Listings at launch",
            "ar": "قطعة معروضة عند الإطلاق"
          }
        },
        {
          "value": "Live",
          "label": {
            "en": "Realtime bidding",
            "ar": "مزايدة لحظية"
          }
        },
        {
          "value": "100%",
          "label": {
            "en": "Proceeds to mission",
            "ar": "من العوائد للرسالة"
          }
        }
      ]
    },
    {
      "id": "tavasul",
      "sort_order": 6,
      "published": true,
      "name": {
        "en": "Tavasul Relief & Development",
        "ar": "جمعية تواصل للإغاثة والتنمية"
      },
      "category": {
        "en": "Web Development",
        "ar": "تطوير الويب"
      },
      "blurb": {
        "en": "The official platform of a licensed relief and development association in Istanbul — urgent appeals, projects, and donations supporting families in Yemen, Syria, Palestine, and Africa.",
        "ar": "المنصة الرسمية لجمعية إغاثية وتنموية مرخّصة في إسطنبول — نداءات عاجلة ومشاريع وتبرعات لدعم الأسر في اليمن وسوريا وفلسطين وأفريقيا."
      },
      "tags": [
        {
          "en": "Humanitarian relief",
          "ar": "إغاثة إنسانية"
        },
        {
          "en": "Online donations",
          "ar": "تبرعات إلكترونية"
        },
        {
          "en": "Trilingual AR·TR·EN",
          "ar": "ثلاثي اللغة AR·TR·EN"
        },
        {
          "en": "Non-profit",
          "ar": "غير ربحي"
        }
      ],
      "image": "projects/tavasul-platform.jpg",
      "image_webp": "projects/tavasul-platform.webp",
      "tint": "#0b3a4d",
      "link": "https://tavasul-platform.vercel.app",
      "metric": {
        "value": {
          "en": "AR·TR·EN",
          "ar": "AR·TR·EN"
        },
        "label": {
          "en": "Three languages",
          "ar": "ثلاث لغات"
        }
      },
      "year": "2026",
      "duration": {
        "en": "2 weeks",
        "ar": "أسبوعان"
      },
      "stack": [
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "Supabase",
        "Framer Motion",
        "Vercel"
      ],
      "results": [
        {
          "value": "5",
          "label": {
            "en": "Regions served",
            "ar": "مناطق عمل"
          }
        },
        {
          "value": "3",
          "label": {
            "en": "Languages served",
            "ar": "لغات مدعومة"
          }
        },
        {
          "value": "4",
          "label": {
            "en": "Donation currencies",
            "ar": "عملات للتبرع"
          }
        }
      ]
    },
    {
      "id": "raydan",
      "sort_order": 7,
      "published": true,
      "name": {
        "en": "Raydan Forum",
        "ar": "منتدى ريدان"
      },
      "category": {
        "en": "Web Development",
        "ar": "تطوير الويب"
      },
      "blurb": {
        "en": "The platform of an independent British-Yemeni forum in London — policy briefings, news, and events on Yemen and the MENA region, in English and Arabic.",
        "ar": "منصة منتدى بريطاني-يمني مستقل في لندن — موجزات سياسات وأخبار وفعاليات حول الشأن اليمني والمنطقة، بالعربية والإنجليزية."
      },
      "tags": [
        {
          "en": "Think tank",
          "ar": "مركز فكر"
        },
        {
          "en": "Policy briefings",
          "ar": "موجزات سياسات"
        },
        {
          "en": "Bilingual EN·AR",
          "ar": "ثنائي اللغة EN·AR"
        },
        {
          "en": "London, UK",
          "ar": "لندن، بريطانيا"
        }
      ],
      "image": "projects/raydan-forum.jpg",
      "image_webp": "projects/raydan-forum.webp",
      "tint": "#16213d",
      "link": "https://raydanforum.org",
      "metric": {
        "value": {
          "en": "UK",
          "ar": "بريطانيا"
        },
        "label": {
          "en": "London",
          "ar": "لندن"
        }
      },
      "year": "2025",
      "duration": {
        "en": "Ongoing",
        "ar": "مستمر"
      },
      "stack": [
        "React",
        "TypeScript",
        "Vite",
        "Tailwind CSS",
        "Supabase"
      ],
      "results": [
        {
          "value": "2",
          "label": {
            "en": "Full languages",
            "ar": "لغتان كاملتان"
          }
        },
        {
          "value": "CMS",
          "label": {
            "en": "Built-in admin dashboard",
            "ar": "لوحة تحكم مدمجة"
          }
        },
        {
          "value": "6",
          "label": {
            "en": "Content sections",
            "ar": "أقسام محتوى"
          }
        }
      ]
    }
  ],
  "team": [
    {
      "id": "jalal-al-omari",
      "sort_order": 1,
      "published": true,
      "name": {
        "en": "Jalal Al-Omari",
        "ar": "جلال العمري"
      },
      "role": {
        "en": "Company President",
        "ar": "رئيس الشركة"
      },
      "initials": "JA",
      "image": "team/jalal-alomari.jpg"
    },
    {
      "id": "mohammed-al-dhaheri",
      "sort_order": 2,
      "published": true,
      "name": {
        "en": "Mohammed Al-Dhaheri",
        "ar": "محمد الظاهري"
      },
      "role": {
        "en": "Chief Executive Officer",
        "ar": "المدير التنفيذي"
      },
      "initials": "MA",
      "image": "team/mohammed-al-dhaheri.jpg"
    },
    {
      "id": "emad-al-shabati",
      "sort_order": 3,
      "published": true,
      "name": {
        "en": "Emad Al-Shabati",
        "ar": "عماد الشباطي"
      },
      "role": {
        "en": "Relations Officer",
        "ar": "مسؤول العلاقات"
      },
      "initials": "EA",
      "image": "team/emad-al-shabati.jpg"
    },
    {
      "id": "abdulrahman-al-durrah",
      "sort_order": 4,
      "published": true,
      "name": {
        "en": "Abdulrahman Al-Durrah",
        "ar": "عبدالرحمن الدره"
      },
      "role": {
        "en": "Marketing Officer",
        "ar": "مسؤول التسويق"
      },
      "initials": "AD",
      "image": "team/abdulrahman-aldurrah.jpg"
    },
    {
      "id": "laila-qasim",
      "sort_order": 5,
      "published": true,
      "name": {
        "en": "Laila Qasim",
        "ar": "ليلى قاسم"
      },
      "role": {
        "en": "Projects Director",
        "ar": "مديرة المشاريع"
      },
      "initials": "LQ",
      "image": null
    }
  ],
  "services": [
    {
      "id": "software",
      "sort_order": 1,
      "published": true,
      "title": {
        "en": "Software Systems",
        "ar": "الأنظمة البرمجية"
      },
      "tagline": {
        "en": "Architectures that scale",
        "ar": "بنى تتوسع مع نموك"
      },
      "description": {
        "en": "Distributed backends, microservices, and mission-critical platforms engineered for reliability and scale.",
        "ar": "أنظمة خلفية موزعة وخدمات مصغّرة ومنصات حرجة مهندسة للموثوقية والتوسع."
      },
      "icon": "Cpu",
      "features": [
        {
          "en": "Microservices & APIs",
          "ar": "خدمات مصغّرة وواجهات API"
        },
        {
          "en": "Distributed systems",
          "ar": "أنظمة موزعة"
        },
        {
          "en": "Real-time data pipelines",
          "ar": "خطوط بيانات لحظية"
        },
        {
          "en": "Cloud-native infra",
          "ar": "بنية سحابية أصيلة"
        }
      ]
    },
    {
      "id": "mobile",
      "sort_order": 2,
      "published": true,
      "title": {
        "en": "Mobile Apps",
        "ar": "تطبيقات الجوال"
      },
      "tagline": {
        "en": "Native-feeling, cross-platform",
        "ar": "إحساس أصلي، متعددة المنصات"
      },
      "description": {
        "en": "Polished iOS and Android experiences with offline-first design and buttery 60fps interactions.",
        "ar": "تجارب متقنة على iOS وأندرويد بتصميم يعمل دون اتصال وتفاعلات سلسة بمعدل 60 إطاراً في الثانية."
      },
      "icon": "Smartphone",
      "features": [
        {
          "en": "iOS & Android",
          "ar": "iOS وأندرويد"
        },
        {
          "en": "Offline-first sync",
          "ar": "مزامنة دون اتصال"
        },
        {
          "en": "Push & notifications",
          "ar": "إشعارات فورية"
        },
        {
          "en": "App Store delivery",
          "ar": "نشر على المتاجر"
        }
      ]
    },
    {
      "id": "web",
      "sort_order": 3,
      "published": true,
      "title": {
        "en": "Web Development",
        "ar": "تطوير الويب"
      },
      "tagline": {
        "en": "Fast, beautiful, accessible",
        "ar": "سريع، جميل، سهل الوصول"
      },
      "description": {
        "en": "Marketing sites, dashboards, and full-stack web apps with sub-second loads and pixel-perfect UI.",
        "ar": "مواقع تسويقية ولوحات تحكم وتطبيقات ويب متكاملة بتحميل أقل من ثانية وواجهات متقنة حتى البكسل."
      },
      "icon": "Globe",
      "features": [
        {
          "en": "SPA & SSR",
          "ar": "تطبيقات SPA وSSR"
        },
        {
          "en": "Design systems",
          "ar": "أنظمة تصميم"
        },
        {
          "en": "Performance budgets",
          "ar": "ميزانيات أداء"
        },
        {
          "en": "Accessibility (a11y)",
          "ar": "إمكانية الوصول"
        }
      ]
    },
    {
      "id": "iot",
      "sort_order": 4,
      "published": true,
      "title": {
        "en": "IoT",
        "ar": "إنترنت الأشياء"
      },
      "tagline": {
        "en": "Connected hardware & firmware",
        "ar": "عتاد وبرمجيات مدمجة متصلة"
      },
      "description": {
        "en": "Embedded firmware, edge gateways, and device clouds that turn sensor data into decisions.",
        "ar": "برمجيات مدمجة وبوابات طرفية وسحابات أجهزة تحوّل بيانات المستشعرات إلى قرارات."
      },
      "icon": "Radio",
      "features": [
        {
          "en": "Embedded firmware",
          "ar": "برمجيات مدمجة"
        },
        {
          "en": "Edge & gateway",
          "ar": "حوسبة طرفية وبوابات"
        },
        {
          "en": "Device telemetry",
          "ar": "قياس عن بُعد للأجهزة"
        },
        {
          "en": "OTA updates",
          "ar": "تحديثات عبر الأثير"
        }
      ]
    },
    {
      "id": "seo",
      "sort_order": 5,
      "published": true,
      "title": {
        "en": "SEO",
        "ar": "تحسين محركات البحث"
      },
      "tagline": {
        "en": "Rank, measure, repeat",
        "ar": "تصدّر، قِس، كرّر"
      },
      "description": {
        "en": "Technical SEO, structured data, and content strategy that compounds organic traffic over time.",
        "ar": "تحسين تقني وبيانات منظمة واستراتيجية محتوى تضاعف الزيارات المجانية مع الوقت."
      },
      "icon": "Search",
      "features": [
        {
          "en": "Technical audits",
          "ar": "تدقيقات تقنية"
        },
        {
          "en": "Core Web Vitals",
          "ar": "مؤشرات الويب الأساسية"
        },
        {
          "en": "Structured data",
          "ar": "بيانات منظمة"
        },
        {
          "en": "Content strategy",
          "ar": "استراتيجية محتوى"
        }
      ]
    },
    {
      "id": "ai",
      "sort_order": 6,
      "published": true,
      "title": {
        "en": "Artificial Intelligence",
        "ar": "الذكاء الاصطناعي"
      },
      "tagline": {
        "en": "Models that earn their keep",
        "ar": "نماذج تستحق تكلفتها"
      },
      "description": {
        "en": "LLM integrations, computer vision, and predictive models deployed behind your products.",
        "ar": "تكاملات نماذج لغوية ورؤية حاسوبية ونماذج تنبؤية تعمل خلف منتجاتك."
      },
      "icon": "Brain",
      "features": [
        {
          "en": "LLM integrations",
          "ar": "تكاملات النماذج اللغوية"
        },
        {
          "en": "Computer vision",
          "ar": "رؤية حاسوبية"
        },
        {
          "en": "Predictive models",
          "ar": "نماذج تنبؤية"
        },
        {
          "en": "RAG & agents",
          "ar": "RAG ووكلاء ذكيون"
        }
      ]
    },
    {
      "id": "automation",
      "sort_order": 7,
      "published": true,
      "title": {
        "en": "Automation",
        "ar": "الأتمتة"
      },
      "tagline": {
        "en": "Remove the repetitive",
        "ar": "تخلّص من المتكرر"
      },
      "description": {
        "en": "Workflow engines, integrations, and internal tooling that remove manual work from your operations.",
        "ar": "محركات سير عمل وتكاملات وأدوات داخلية تزيل العمل اليدوي من عملياتك."
      },
      "icon": "Workflow",
      "features": [
        {
          "en": "Workflow engines",
          "ar": "محركات سير العمل"
        },
        {
          "en": "API integrations",
          "ar": "تكاملات API"
        },
        {
          "en": "Internal tooling",
          "ar": "أدوات داخلية"
        },
        {
          "en": "Process mining",
          "ar": "تنقيب العمليات"
        }
      ]
    },
    {
      "id": "cybersecurity",
      "sort_order": 8,
      "published": true,
      "title": {
        "en": "Cybersecurity",
        "ar": "الأمن السيبراني"
      },
      "tagline": {
        "en": "Secure by construction",
        "ar": "آمن بالتصميم"
      },
      "description": {
        "en": "Threat modeling, penetration testing, and zero-trust architecture woven through every layer.",
        "ar": "نمذجة تهديدات واختبار اختراق وبنية انعدام الثقة منسوجة في كل طبقة."
      },
      "icon": "ShieldCheck",
      "features": [
        {
          "en": "Threat modeling",
          "ar": "نمذجة التهديدات"
        },
        {
          "en": "Pen testing",
          "ar": "اختبار الاختراق"
        },
        {
          "en": "Zero-trust design",
          "ar": "تصميم انعدام الثقة"
        },
        {
          "en": "Compliance & audit",
          "ar": "امتثال وتدقيق"
        }
      ]
    },
    {
      "id": "ecommerce",
      "sort_order": 9,
      "published": true,
      "title": {
        "en": "E-commerce",
        "ar": "التجارة الإلكترونية"
      },
      "tagline": {
        "en": "Stores that convert",
        "ar": "متاجر تحوّل الزوار عملاء"
      },
      "description": {
        "en": "Headless storefronts, checkout optimization, and inventory systems built for conversion and scale.",
        "ar": "واجهات متاجر مرنة وتحسين لمسار الدفع وأنظمة مخزون مبنية للتحويل والتوسع."
      },
      "icon": "ShoppingBag",
      "features": [
        {
          "en": "Headless storefronts",
          "ar": "واجهات متاجر مرنة"
        },
        {
          "en": "Checkout optimization",
          "ar": "تحسين مسار الدفع"
        },
        {
          "en": "Inventory & ERP",
          "ar": "مخزون وأنظمة ERP"
        },
        {
          "en": "Subscriptions",
          "ar": "اشتراكات"
        }
      ]
    }
  ]
};
