import type { Metadata } from "next";
import Link from "next/link";
import {
  TEL_URL,
  PHONE_DISPLAY,
  CLINIC_EMAIL,
  MESSENGERS,
} from "@/data/contacts";
import ContactForm from "@/components/ContactForm";

// ---------------------------------------------------------------------------
// EN FAQPage — English version of the contact-page questions (mirrors
// /kontakty/ CONTACT_FAQ; answers visible on page below the form).
// Neutral facts only — no outcome promises (advertising law discipline).
const EN_CONTACT_FAQ: { q: string; a: string }[] = [
  {
    q: "How quickly does the coordinator reply?",
    a: "In WhatsApp and Telegram the coordinator replies within 15–30 minutes during working hours 09:00–20:00 Hainan time (UTC+8), daily. Emails are answered within 24 hours.",
  },
  {
    q: "Is a prepayment required when booking?",
    a: "No prepayment is required: your booking dates are held without payment and settlement takes place on site after the first consultation. The initial physician consultation with pulse diagnosis is free.",
  },
  {
    q: "Which documents should I prepare for the first consultation?",
    a: "Bring the results of examinations you already have (MRI, X-ray, discharge summaries) and a list of your current medications. The physician will review them at the first consultation and draw up an individual programme.",
  },
  {
    q: "How do I get from Sanya Phoenix Airport?",
    a: "SYX airport is 30 km from Dadonghai Bay (40–60 minutes by taxi or transfer). Yalong Bay and Haitang Bay are 30–60 minutes away. Airport transfer is included with your booking.",
  },
  {
    q: "Is accommodation included in the programme price?",
    a: "Programme prices are quoted without accommodation and flights. The coordinator will help you choose a hotel near your branch — from Dadonghai (city infrastructure) to Yalong Bay (quiet resort area).",
  },
];

const enFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: "en",
  mainEntity: EN_CONTACT_FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const enContactPageSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  url: "https://www.fenix-sanyamed.com/en/kontakty/",
  name: "Contact and booking — TAIJI Sanatorium, Sanya",
  about: { "@id": "https://www.fenix-sanyamed.com/#organization" },
  inLanguage: "en",
  description:
    "Booking and enquiries: WhatsApp and Telegram +86 131 5895 4278, coordinator replies within 15–30 minutes. Four branches across Sanya bays, airport transfer included.",
};
// ---------------------------------------------------------------------------

export const metadata: Metadata = {
  title: "Contact and booking",
  description:
    "Contact details for the traditional Chinese medicine medical centre in Sanya, Hainan, China. Address, phone, and the online booking form for a consultation.",
  alternates: {
    canonical: "https://www.fenix-sanyamed.com/en/kontakty/",
    languages: {
      ru: "https://www.fenix-sanyamed.com/kontakty/",
      "x-default": "https://www.fenix-sanyamed.com/kontakty/",
      en: "https://www.fenix-sanyamed.com/en/kontakty/",
    },
  },
};

export default function EnKontaktyPage() {
  return (
    <main id="main" className="px-6 py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(enFaqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(enContactPageSchema) }}
      />
      {/* === HEADER === */}
      <section className="mx-auto max-w-4xl text-center">
        <p className="hero-eyebrow mb-6">
          <span className="gold-line" />
          Contact
          <span className="gold-line" />
        </p>
        <h1 className="mb-6">Get in touch</h1>
        <p className="font-serif text-lg italic text-zinc-600">
          An English-speaking coordinator is on hand. We will put together an
          individual programme and answer all your questions.
        </p>
      </section>

      <div className="mx-auto my-16 max-w-md">
        <div className="divider-double" />
      </div>

      {/* === CONTACT CARDS === */}
      <section className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {/* Address */}
          <div className="card-luxury">
            <p className="hero-eyebrow mb-3 text-[var(--secondary-dark)]">
              Address
            </p>
            <h3 className="mb-4">TAIJI Sanatorium</h3>
            <span className="gold-line mb-4 block" />
            <p className="mb-1 font-serif text-zinc-700">
              Dadonghai, Yalong Bay and Sanya Bay
            </p>
            <p className="font-serif text-zinc-700">
              Sanya city, Hainan Island, China
            </p>
            <p className="mt-2 font-ui text-xs uppercase tracking-luxury text-zinc-500">
              International patient centre
            </p>
          </div>

          {/* Phone */}
          <div className="card-luxury">
            <p className="hero-eyebrow mb-3 text-[var(--secondary-dark)]">
              Phone
            </p>
            <h3 className="mb-4">Call the coordinator</h3>
            <span className="gold-line mb-4 block" />
            <p className="mb-4 font-serif text-2xl text-zinc-800">
              <a href={TEL_URL} className="hover:underline">
                {PHONE_DISPLAY}
              </a>
            </p>
            <p className="mb-4 font-serif text-zinc-700">
              <a href={`mailto:${CLINIC_EMAIL}`} className="hover:underline">
                {CLINIC_EMAIL}
              </a>
            </p>
            <p className="font-ui text-xs uppercase tracking-luxury text-zinc-500">
              Daily, 09:00–20:00 Hainan time (UTC+8)
            </p>
          </div>
        </div>
      </section>

      {/* === MESSENGERS === */}
      <section className="mx-auto my-16 max-w-5xl">
        <h2 className="mb-6 text-center text-2xl font-semibold">
          Write to us on
        </h2>
        <div className="flex flex-wrap justify-center gap-4">
          {MESSENGERS.filter((m) => m.url).map((m) => (
            <a
              key={m.key}
              href={m.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-[var(--primary)] px-6 py-3 font-semibold text-[var(--primary)] transition hover:bg-[var(--primary)] hover:text-white"
            >
              {m.label}
            </a>
          ))}
        </div>
      </section>

      {/* === BOOKING FORM === */}
      <section className="mx-auto max-w-3xl">
        <h2 className="mb-6 text-center text-2xl font-semibold">
          Request a consultation
        </h2>
        {/* 2026-12-14: trust anchors + aligned response-time copy (mirrors RU). */}
        <div className="mx-auto mb-4 flex max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-zinc-600">
          <span>⏱ Reply within 15–30 minutes</span>
          <span aria-hidden="true">·</span>
          <span>🗣 Interpreter at every appointment</span>
          <span aria-hidden="true">·</span>
          <span>✓ No prepayment — settle on site</span>
        </div>
        <p className="mb-6 text-center font-serif italic text-zinc-600">
          The coordinator replies in messengers within 15–30 minutes
          (09:00–20:00 Hainan time)
        </p>
        <ContactForm lang="en" />
      </section>

      {/* === EN FAQ (visible source for FAQPage schema above) === */}
      <section className="mx-auto mt-16 max-w-3xl">
        <div className="mb-8 text-center">
          <p className="hero-eyebrow mb-3">FAQ</p>
          <h2 className="text-2xl font-semibold">Booking — short answers</h2>
        </div>
        <div className="space-y-6">
          {EN_CONTACT_FAQ.map((f) => (
            <details
              key={f.q}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <summary className="cursor-pointer font-display text-base text-zinc-800">
                {f.q}
              </summary>
              <p className="mt-3 font-serif text-sm leading-relaxed text-zinc-600">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <div className="mx-auto my-16 max-w-md">
        <div className="divider-double" />
      </div>

      <section className="mx-auto max-w-2xl text-center">
        <p className="hero-eyebrow mb-4">Before you come</p>
        <p className="font-serif italic leading-relaxed text-zinc-700">
          The initial consultation with pulse diagnosis is free. Bring your
          MRI or X-ray images and any current medication list — the physician
          will review them with you and draw up an individual programme.
        </p>
        <div className="mt-8">
          <Link href="/en/czeny/" className="btn-luxury">
            See the price list
          </Link>
        </div>
      </section>
    </main>
  );
}
