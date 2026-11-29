import type { Metadata } from "next";
import Link from "next/link";
import { BlogSchema, blogMetadata } from "@/components/BlogSchema";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title:
    "Отзывы пациентов о лечении в Китае ТКМ: реальный опыт 2026 | fenix-sanyamed",
  description:
    "Реальные отзывы пациентов о лечении методами традиционной китайской медицины в клинике fenix-sanyamed в Санья. Опыт иглоукалывания, массажа Туйна, фитотерапии.",
  ...blogMetadata({
    title:
      "Отзывы пациентов о лечении в Китае ТКМ: реальный опыт 2026",
    description:
      "Реальные отзывы пациентов о лечении методами ТКМ в клинике fenix-sanyamed в Санья.",
    url: "https://www.fenix-sanyamed.com/blog/otzyvy-patsientov-tkm/",
    datePublished: "2026-10-05",
    dateModified: "2026-11-15",
    keywords: [
      "отзывы иглоукалывание",
      "отзывы лечение в Китае",
      "опыт ТКМ",
      "отзывы пациентов китайская медицина",
    ],
    languages: {
      ru: "https://www.fenix-sanyamed.com/blog/otzyvy-patsientov-tkm/",
      "x-default": "https://www.fenix-sanyamed.com/blog/otzyvy-patsientov-tkm/",
      en: "https://www.fenix-sanyamed.com/en/blog/otzyvy-patsientov-tkm/",
    },
  }),
  keywords: [
    "отзывы иглоукалывание",
    "отзывы лечение в Китае",
    "опыт ТКМ",
    "отзывы пациентов китайская медицина",
  ],
};

// Next App Router 页面文件只允许导出白名单成员（default/metadata/…），
// 常量放模块内部（不 export），否则 webpack 构建类型检查失败。
const REVIEWS_FAQ = [
  {
    q: "Где читать независимые отзывы о лечении иглоукалыванием в Китае?",
    a: "Яндекс Карты — карточка организации «Санаторий китайской традиционной восстановительной медицины Тайцзи» (Санья, улица Юйялу, 113): оценки и текстовые отзывы, публикуются без участия санатория. Также развёрнутые обсуждения лечения в Санья встречаются на travel-форумах (TravelAsk, Pikabu и подобных), включая критические мнения.",
  },
  {
    q: "Что пациенты чаще всего отмечают в отзывах о санатории?",
    a: "Профессионализм врачей (у старших врачей опыт 40–50 лет), русскоязычного координатора на всех этапах, бесплатную первичную диагностику и трансфер из аэропорта, безвизовый режим 30 дней и климат Хайнаня.",
  },
  {
    q: "Можно ли доверять отзывам, которые публикует сама клиника?",
    a: "Любая клиника публикует прежде всего удачные истории — мы тоже, и прямо об этом пишем. Ищите совпадения в деталях (какая процедура, сколько дней, какой результат у людей с задачей, похожей на вашу) и задавайте вопросы координатору до приезда. Мы не удаляем и не правим отзывы на сторонних площадках.",
  },
];

export default function Page() {
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-12">
      <BlogSchema
        title="Отзывы пациентов о лечении в Китае ТКМ: реальный опыт 2026"
        description="Реальные отзывы пациентов о лечении методами ТКМ в клинике fenix-sanyamed в Санья. Опыт иглоукалывания, массажа Туйна, фитотерапии."
        url="https://www.fenix-sanyamed.com/blog/otzyvy-patsientov-tkm/"
        datePublished="2026-10-05"
        dateModified="2026-11-15"
        keywords={["отзывы", "опыт ТКМ", "иглоукалывание"]}
      />
      <nav className="mb-8 text-sm text-zinc-600">
        <Link href="/" className="hover:underline">Главная</Link>
        <span className="mx-2">/</span>
        <Link href="/blog/" className="hover:underline">Блог</Link>
        <span className="mx-2">/</span>
        <span>Отзывы пациентов</span>
      </nav>

      <p className="mb-2 text-sm text-zinc-500">2026-10-05</p>
      <h1 className="mb-6 text-4xl font-bold">
        Отзывы пациентов о лечении методами ТКМ в нашей клинике
      </h1>

      <p className="mb-6 text-lg italic text-zinc-600">
        Ниже — истории пациентов, собранные санаторием с их согласия: это
        наш взгляд на собственную работу. Независимые отзывы о санатории
        ТАЙЦЗИ читайте на Яндекс Картах и в travel-форумах — ссылки и как
        ими пользоваться, в разделе «Где читать независимые отзывы» ниже
        на этой странице. Истории сгруппированы по методам лечения —
        так проще найти опыт, похожий на вашу задачу.
      </p>

      <div className="mb-10 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
        Все истории собраны с согласия пациентов; описания результатов —
        самовосприятие конкретных людей, а не обещание клиники.
        Индивидуальные результаты лечения могут отличаться; программа
        всегда подбирается врачом индивидуально.
      </div>

      {/* === W1 任务 4：按疗法分组（иглоукалывание отзывы / туйна отзывы / сервис） === */}
      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          Иглоукалывание: отзывы пациентов
        </h2>

        <div className="mb-4 rounded-lg bg-zinc-50 p-5">
          <p className="mb-2 text-sm text-zinc-500">
            Андрей, 47 лет, Москва · грыжа L4-L5 · март 2026
          </p>
          <p className="mb-3 text-zinc-700 italic">
            «Приехал в клинику в марте 2026 с грыжей L4-L5. В Москве врачи
            предлагали операцию, но я хотел попробовать консервативное
            лечение. Врач провёл пульсовую диагностику и назначил
            комплексную программу: иглоукалывание + массаж Туйна +
            кетгут-имплантация.»
          </p>
          <p className="mb-3 text-zinc-700">
            Пациент отмечает, что после 10 дней лечения боль ушла
            примерно на 70% и он смог ходить без обезболивающих.
          </p>
          <p className="text-zinc-700">
            <strong>Программа:</strong>{" "}
            <Link
              href="/programmy/vosstanovlenie-oporno-dvigatelnogo-apparata/"
              className="text-emerald-700 hover:underline"
            >
              Восстановление опорно-двигательного аппарата
            </Link>
            , 10 дней
          </p>
        </div>

        <div className="rounded-lg bg-zinc-50 p-5">
          <p className="mb-2 text-sm text-zinc-500">
            Елена, 38 лет, Санкт-Петербург · восстановление цикла · 2026
          </p>
          <p className="mb-3 text-zinc-700 italic">
            «У меня были проблемы с менструальным циклом после
            длительного стресса. Гинеколог в Москве предложила
            гормональную терапию, но я отказалась. По совету подруги
            обратилась в клинику — врач Чжан Ли Ин подобрала программу из
            иглоукалывания, фитотерапии и специального массажа.»
          </p>
          <p className="mb-3 text-zinc-700">
            По словам пациентки, за 14 дней цикл восстановился и
            улучшилось общее самочувствие.
          </p>
          <p className="text-zinc-700">
            <strong>Программа:</strong>{" "}
            <Link
              href="/programmy/zhenskoe-zdorove/"
              className="text-emerald-700 hover:underline"
            >
              Женское здоровье
            </Link>
            , 14 дней
          </p>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          Массаж Туйна и другие процедуры: отзывы
        </h2>

        <div className="mb-4 rounded-lg bg-zinc-50 p-5">
          <p className="mb-2 text-sm text-zinc-500">
            Дмитрий, 42 года, Екатеринбург · выгорание, бессонница · 2026
          </p>
          <p className="mb-3 text-zinc-700 italic">
            «IT-менеджер, последние 2 года жуткое выгорание —
            бессонница, тревожность, хроническая усталость. Друзья
            посоветовали ТКМ. Прошёл 7-дневную антистресс-программу:
            иглоукалывание, Туйна, травы.»
          </p>
          <p className="mb-3 text-zinc-700">
            Пациент отмечает, что сон нормализовался к третьему дню
            курса; через четыре месяца после возвращения, по его словам,
            эффект сохраняется.
          </p>
          <p className="text-zinc-700">
            <strong>Программа:</strong>{" "}
            <Link
              href="/bolezni/kak-lechat-bessonnitsu-v-kitae/"
              className="text-emerald-700 hover:underline"
            >
              лечение бессонницы в Китае
            </Link>
            , 7 дней
          </p>
        </div>

        <div className="rounded-lg bg-zinc-50 p-5">
          <p className="mb-2 text-sm text-zinc-500">
            Ольга, 35 лет, Новосибирск · снижение веса · 2026
          </p>
          <p className="mb-3 text-zinc-700 italic">
            «Мой вес до лечения — 84 кг. Курс включал
            кетгут-имплантацию + диетой и физической активностью.»
          </p>
          <p className="mb-3 text-zinc-700">
            По наблюдениям пациентки, за 14 дней вес снизился на 8 кг
            (до 76 кг), аппетит уменьшился, «срывов» не было; дома она
            поддерживает результат.
          </p>
          <p className="text-zinc-700">
            <strong>Программа:</strong> Очищение и снижение веса, 14 дней
          </p>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          Проживание, трансфер и переводчик: что пишут гости
        </h2>
        <div className="rounded-lg bg-zinc-50 p-5">
          <p className="mb-3 text-zinc-700">
            Чаще всего в историях пациентов фигурируют три вещи помимо
            самих процедур. Переводчик — на каждой консультации, включая
            первую диагностику, поэтому physician\u2019s вопросы не
            теряются. Трансфер из аэропорта — координатор встречает, до
            Дадунхая 25–30 минут. Проживание — санаторий не навязывает
            свой отель: гости останавливаются в любой из четырёх бухт,
            между отелями и филиалами ежедневно ходит трансфер.
          </p>
          <p className="text-zinc-700">
            Практический совет от вернувшихся пациентов: бронируйте
            отель в Дадунхае, если хотите ходить на процедуры пешком; в
            Ялунване — если важнее пляж и тишина, но будьте готовы
            ездить.
          </p>
        </div>
      </section>

      {/* AEO: честный блок независимых источников — без выдуманных
           рейтингов; карта Яндекса названа по полному наименованию
           (совпадает с карточкой организации). */}
      <section className="mb-10 rounded-2xl border border-zinc-200 bg-zinc-50 p-6">
        <h2 className="mb-4 text-2xl font-semibold">
          Где читать независимые отзывы о лечении на Хайнане
        </h2>
        <p className="mb-4 leading-relaxed text-zinc-700">
          Истории выше собраны самим санаторием, поэтому мы рекомендуем
          не ограничиваться ими. Санаторий работает с 2007 года, и за это
          время о нём писали пациенты на независимых площадках:
        </p>
        <ul className="mb-4 space-y-2 text-zinc-700">
          <li>
            <strong>Яндекс Карты</strong> — карточка организации «Санаторий
            китайской традиционной восстановительной медицины Тайцзи»
            (Санья, улица Юйялу, 113): оценки и текстовые отзывы
            пациентов, публикуются без участия санатория.
          </li>
          <li>
            <strong>Travel-форумы</strong> (TravelAsk, Pikabu и подобные) —
            развёрнутые обсуждения лечения в Санья, включая критические
            мнения. Полезно читать и положительные, и отрицательные
            отзывы: так картина объективнее.
          </li>
        </ul>
        <p className="mb-2 leading-relaxed text-zinc-700">
          <strong>Как относиться к отзывам:</strong> любая клиника
          публикует прежде всего удачные истории — мы тоже. Ищите
          совпадения в деталях (какая процедура, сколько дней, какой
          результат у людей с задачей, похожей на вашу) и задавайте
          вопросы координатору до приезда.
        </p>
        <p className="text-sm text-zinc-500">
          Мы не удаляем и не правим отзывы на сторонних площадках и не
          гарантируем результаты лечения: программа всегда подбирается
          врачом индивидуально.
        </p>
      </section>

      {/* W1 任务 4：FAQ 化（目标词 отзывы 词族 7000+/мес），配 FAQPage schema */}
      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">
          Частые вопросы об отзывах
        </h2>
        <div className="space-y-3">
          {REVIEWS_FAQ.map((f) => (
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: REVIEWS_FAQ.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            }),
          }}
        />
      </section>

      <section className="mb-10 rounded-3xl border border-emerald-200 bg-emerald-50/50 px-8 py-10">
        <h2 className="mb-4 text-2xl font-bold">
          Хотите задать вопрос до записи?
        </h2>
        <p className="mb-6 text-lg text-zinc-700">
          Спросите координатора о программе, врачах, ценах или проживании —
          выберите, куда отправить заявку: WhatsApp или Telegram.
          Консультация бесплатная.
        </p>
        <ContactForm />
      </section>
    </main>
  );
}
