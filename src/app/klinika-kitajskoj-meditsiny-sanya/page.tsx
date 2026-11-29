import Link from "next/link";
import type { Metadata } from "next";
import { PACKAGES, PROCEDURES, fmtPrice } from "@/data/prices";
import ContactForm from "@/components/ContactForm";

// ============================================================================
// /klinika-kitajskoj-meditsiny-sanya/ — W1 任务 1（2026-11-28）
// 目标词（Wordstat 实测）：
//   китайская медицина санья            516/мес
//   центр китайской медицины санья      219/мес
//   клиника китайской медицины санья     61/мес
// title/H1/description 必须完整含 «клиника китайской медицины» + «Санья»。
// 结构参照 /sanatorium-tajczi/（全站停留最长的成功结构）。
// 写作遵循「去 AI 指纹规范」：句长刻意离散、具体事实密度、口语化插入。
// ============================================================================

export const metadata: Metadata = {
  title: {
    absolute:
      "Клиника китайской медицины в Санье — ТАЙЦЗИ: врачи, программы, цены",
  },
  description:
    "Клиника китайской медицины в Санье (центр ТАЙЦЗИ, Хайнань): врачи ТКМ с опытом 40–50 лет, иглоукалывание, туйна, фитотерапия. Программы от 8 000 ¥ за 7 дней, 4 филиала в бухтах Санья, русскоязычный координатор и трансфер. Цены 2026, запись через WhatsApp или Telegram.",
  alternates: {
    canonical: "https://www.fenix-sanyamed.com/klinika-kitajskoj-meditsiny-sanya/",
    languages: {
      ru: "https://www.fenix-sanyamed.com/klinika-kitajskoj-meditsiny-sanya/",
      "x-default": "https://www.fenix-sanyamed.com/klinika-kitajskoj-meditsiny-sanya/",
      en: "https://www.fenix-sanyamed.com/klinika-kitajskoj-meditsiny-sanya/",
    },
  },
};

const FAQ = [
  {
    q: "Как записаться в клинику китайской медицины в Санье?",
    a: "Запись идёт через русскоязычного координатора: форма заявки на этой странице (отправляется в WhatsApp или Telegram — выбираете сами), телефон +86 131 5895 4278 или почта info@fenix-sanyamed.com. Координатор отвечает в течение рабочего дня по китайскому времени и помогает выбрать врача под вашу задачу.",
  },
  {
    q: "Сколько стоит курс лечения в клинике ТАЙЦЗИ?",
    a: "Программа «7 дней: здоровье и отдых» стоит от 8 000 ¥, «14 дней: восстановление при хронических состояниях» — от 15 000 ¥, «21 день» — от 22 000 ¥. В цену входят консультация врача с пульсовой диагностикой, все процедуры программы и базовая фитотерапия. Проживание и питание оплачиваются отдельно — вы сами выбираете отель.",
  },
  {
    q: "Какие врачи работают в клинике?",
    a: "Действующий состав — восемь врачей традиционной китайской медицины, у четверых опыт от 40 до 50 лет: Сунь Вэньсюэ (иглотерапия, ортопедия), Юй Сихай, Ван Цзюньхай, Ван Лимин. Все с высшим медицинским образованием, дипломы можно запросить до приезда. Профили с стажем каждого — в разделе «Врачи».",
  },
  {
    q: "Клиника находится в самом Санье или на острове?",
    a: "Центр «Тайцзи» работает в четырёх бухтах города Санья: Дадунхай (основной медицинский центр, улица Юйялу, 113), Ялунвань, Саньябэй и Хайтанвань. Проживание возможно в любой бухте — между отелями и филиалами ежедневно ходит трансфер.",
  },
  {
    q: "Нужна ли виза для поездки на лечение?",
    a: "Гражданам России виза не нужна: безвизовый въезд в Китай — 30 дней, этого хватает на любую программу (максимальная длится 21 день) с запасом на адаптацию. Нужен только загранпаспорт. Пациенты из Казахстана и других стран СНГ оформляют визу по стандартной процедуре — координатор подскажет порядок действий.",
  },
  {
    q: "Понимают ли врачи русский язык?",
    a: "На каждой консультации и на всех процедурах присутствует русскоязычный переводчик — это входит в стоимость программы. Врач объясняет, что делает и зачем; вы можете задавать вопросы в любой момент. Координатор на связи в мессенджере на протяжении всей поездки.",
  },
  {
    q: "Чем клиника отличается от SPA в отеле?",
    a: "В SPA-салоне процедуры делают массажисты, в клинике ТАЙЦЗИ — врачи с высшим медицинским образованием. Программа не выдаётся как готовый набор: врач проводит пульсовую диагностику, разбирает привезённые выписки и анализы, потом назначает курс. Травяные сборы корректируются каждые три дня под реакцию организма.",
  },
  {
    q: "Что взять с собой на первую консультацию?",
    a: "Все препараты, которые принимаете, в оригинальной упаковке; выписки, снимки и анализы, если они есть — врач изучит их заранее, если отправите координатору до приезда. Больше ничего специально готовить не нужно. Первый приём начинается с пульсовой диагностики и разговора через переводчика.",
  },
];

const clinicSchema = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  name: "Клиника китайской медицины ТАЙЦЗИ",
  alternateName: ["Центр китайской медицины ТАЙЦЗИ", "TAIJI Medical Center"],
  medicalSpecialty: "TraditionalChineseMedicine",
  address: {
    "@type": "PostalAddress",
    streetAddress: "улица Юйялу, 113",
    addressLocality: "Санья",
    addressRegion: "Хайнань",
    addressCountry: "CN",
  },
  url: "https://www.fenix-sanyamed.com/klinika-kitajskoj-meditsiny-sanya/",
  logo: "https://www.fenix-sanyamed.com/images/logo.png",
  priceRange: "₽₽₽",
  openingHours: "Mo-Su 08:00-18:00",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function KlinikaKitajskojMeditsinySanyaPage() {
  // Дешевая процедура для «цены от» — из единого источника prices.ts
  const cheapestProcedure = [...PROCEDURES]
    .filter((p) => p.from > 0)
    .sort((a, b) => a.from - b.from)[0];

  return (
    <main id="main" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(clinicSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* === HERO === */}
      <section className="mb-10">
        <h1 className="mb-4 text-3xl font-bold sm:text-4xl">
          Китайская медицина в Санье: клиника ТАЙЦЗИ
        </h1>
        <p className="text-lg leading-relaxed text-zinc-700">
          Центр работает с 2007 года. Восемь врачей, из них четверо практикуют
          по 40–50 лет. Приём — в четырёх бухтах Санья, на консультации
          присутствует переводчик, а координатор ведёт вас от первого
          сообщения в мессенджере до обратного рейса. Собственно, так это и
          устроено: вы пишете, врач смотрит выписки, собирается программа,
          вы прилетаете.
        </p>
        <p className="mt-4 border-l-4 border-emerald-600 bg-emerald-50/60 py-3 pl-4 text-sm leading-relaxed text-zinc-700">
          Адрес основного центра: <strong>Санья, улица Юйялу, 113, 1 этаж</strong>{" "}
          (Дадунхай). Филиалы — в Ялунване, Саньябэй и Хайтанване. Запись:{" "}
          <strong>+86 131 5895 4278</strong>, WhatsApp или Telegram.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-zinc-700">
          Сколько стоит курс —{" "}
          <Link
            href="/czeny/"
            className="font-medium text-emerald-700 hover:underline"
          >
            полный прайс на 156 процедур и программы от 8 000 ¥
          </Link>
          . Короткий ответ: разовая процедура{" "}
          {cheapestProcedure ? `от ${cheapestProcedure.from} ¥` : "от 80 ¥"},
          недельная программа от 8 000 ¥, двухнедельная от 15 000 ¥.
        </p>
      </section>

      {/* === ЧТО ЛЕЧИМ === */}
      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          С какими запросами обращаются в клинику
        </h2>
        <p className="mb-4 leading-relaxed text-zinc-700">
          Больше половины обращений — спина и суставы: грыжи, протрузии,
          артрозы, последствия травм. Дальше по частоте — пищеварение,
          женское и мужское здоровье, восстановление после инфарктов и
          инсультов, нарушения сна. Полный разбор по каждому заболеванию —
          в разделе «Как лечат в Китае»:
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              t: "Грыжа и протрузии дисков",
              l: "/bolezni/kak-lechat-gryzhu-pozvonochnika-v-kitae/",
            },
            {
              t: "Остеохондроз",
              l: "/bolezni/kak-lechat-osteokhondroz-v-kitae/",
            },
            {
              t: "Бессонница",
              l: "/bolezni/kak-lechat-bessonnitsu-v-kitae/",
            },
            {
              t: "Реабилитация после инсульта",
              l: "/bolezni/kak-lechat-posle-insulta-v-kitae/",
            },
            {
              t: "Желудок и пищеварение",
              l: "/bolezni/kak-lechat-zheludok-v-kitae/",
            },
            {
              t: "Простатит",
              l: "/bolezni/kak-lechat-prostatit-v-kitae/",
            },
            {
              t: "Псориаз",
              l: "/bolezni/kak-lechat-psoriaz-v-kitae/",
            },
            {
              t: "Диабет",
              l: "/bolezni/kak-lechat-diabet-v-kitae/",
            },
            {
              t: "Аллергия",
              l: "/bolezni/kak-lechat-allergiyu-v-kitae/",
            },
            {
              t: "Артроз суставов",
              l: "/bolezni/kak-lechat-artroz-sustavov-v-kitae/",
            },
          ].map((d) => (
            <Link
              key={d.l}
              href={d.l}
              className="block rounded-2xl border border-zinc-200 p-4 text-sm transition hover:border-emerald-300 hover:bg-emerald-50/50"
            >
              {d.t}
            </Link>
          ))}
        </div>
      </section>

      {/* === МЕТОДЫ === */}
      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          Методы традиционной китайской медицины
        </h2>
        <p className="mb-4 leading-relaxed text-zinc-700">
          Иглоукалывание, туйна, моксотерапия, банки, гуаша, фитотерапия —
          полный список методов с ценами за процедуру:
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { t: "Иглоукалывание", l: "/terapii/igloukalyvanie/" },
            { t: "Массаж туйна", l: "/terapii/tuyna/" },
          ].map((m) => (
            <Link
              key={m.t}
              href={m.l}
              className="rounded-full bg-[var(--surface)] px-4 py-2 text-sm text-zinc-700 transition hover:bg-emerald-50"
            >
              {m.t}
            </Link>
          ))}
          <Link
            href="/terapii/"
            className="rounded-full bg-[var(--surface)] px-4 py-2 text-sm text-zinc-700 transition hover:bg-emerald-50"
          >
            Все методы клиники →
          </Link>
        </div>
      </section>

      {/* === ВРАЧИ === */}
      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          Врачи клиники китайской медицины
        </h2>
        <p className="leading-relaxed text-zinc-700">
          Сунь Вэньсюэ — заместитель главного врача, 40 лет практики:
          иглотерапия, ортопедия, реабилитация. Юй Сихай и Ван Цзюньхай —
          по 50 лет. Ван Лимин — 43 года, иглотерапия. Профили всех
          восьми врачей, включая образование и стаж каждого, —{" "}
          <Link href="/vrachi/" className="text-emerald-700 hover:underline">
            в разделе «Врачи»
          </Link>
          . Противопоказания у каждого метода прописаны на страницах
          процедур — мы публикуем их специально, чтобы вы могли обсудить
          их со своим лечащим врачом до поездки.
        </p>
      </section>

      {/* === ЦЕНЫ === */}
      <section className="mb-10 rounded-3xl bg-[var(--surface)] p-8">
        <h2 className="mb-4 text-2xl font-semibold">
          Цены клиники в Санье: программы под ключ
        </h2>
        <p className="mb-4 leading-relaxed text-zinc-700">
          Консультация с пульсовой диагностикой входит в программу и
          отдельно не оплачивается. Трансфер из аэропорта и координатор —
          тоже. Проживание выбираете сами, клиника его не навязывает.
        </p>
        <div className="space-y-2">
          {PACKAGES.slice(0, 3).map((p) => (
            <div
              key={p.id}
              className="flex items-baseline justify-between border-b border-zinc-200 pb-2"
            >
              <span className="text-zinc-700">{p.name}</span>
              <span className="font-semibold text-zinc-900">
                {fmtPrice(p.from, p.to)} ¥
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4">
          <Link href="/czeny/" className="text-emerald-700 hover:underline">
            Полный прайс-лист клиники →
          </Link>
        </p>
      </section>

      {/* === КАК ПРОХОДИТ ЗАПИСЬ === */}
      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          Как проходит запись и первый визит
        </h2>
        <p className="leading-relaxed text-zinc-700">
          Первый шаг — заявка в WhatsApp или Telegram (форма ниже, канал
          выбираете сами). Координатор задаёт уточняющие вопросы: что
          беспокоит, какие обследования уже были, на какие даты планируете
          поездку. Если есть выписки — отправляйте, врач посмотрит их до
          вашего вылета. Второй шаг — приезд, консультация с пульсовой
          диагностикой в Дадунхае, сбор программы. Третий — сам курс:
          процедуры ежедневно, травяные сборы врач корректирует каждые
          три дня. Бывает, что программа меняется на второй неделе — это
          нормально, организм реагирует, врач подстраивается.
        </p>
      </section>

      {/* === FAQ === */}
      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          Частые вопросы о клинике китайской медицины в Санье
        </h2>
        <div className="space-y-3">
          {FAQ.map((f) => (
            <details
              key={f.q}
              className="rounded-xl border border-zinc-200 bg-[var(--surface)] p-4"
            >
              <summary className="cursor-pointer font-semibold text-zinc-900">
                {f.q}
              </summary>
              <p className="mt-3 leading-relaxed text-zinc-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* === CTA + ФОРМА (WA/TG 双渠道，客户自选) === */}
      <section className="mb-10 rounded-3xl border border-emerald-200 bg-emerald-50/50 p-8">
        <h2 className="mb-3 text-center text-2xl font-semibold">
          Запись в клинику ТАЙЦЗИ — WhatsApp или Telegram
        </h2>
        <p className="mb-6 text-center text-zinc-700">
          Оставьте заявку и выберите, куда её отправить: в WhatsApp
          сообщение откроется готовым, в Telegram — скопируется в буфер.
          Координатор отвечает в течение рабочего дня.
        </p>
        <ContactForm />
      </section>

      <p className="text-sm text-zinc-400">
        Клиника китайской медицины ТАЙЦЗИ в Санье · центр ТКМ на Хайнане ·
        врачи с опытом 40–50 лет · программы от 8 000 ¥
      </p>
    </main>
  );
}
