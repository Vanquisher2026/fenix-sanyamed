"use client";

import { useEffect, useRef, useState } from "react";
import { PHONE_E164, TELEGRAM_URL } from "@/data/contacts";
import { clearDraft, loadDraft, reportDraftedLead, saveDraft } from "@/lib/leadDraft";

// 程序选项 — 双语静态表（表单渲染 + 提交文本共用一个源，避免漂移）
const PROGRAM_LABELS: Record<string, { ru: string; en: string }> = {
  konsultaciya: { ru: "Только консультация", en: "Consultation only" },
  igloukalyvanie: { ru: "Иглоукалывание", en: "Acupuncture" },
  tuyna: { ru: "Массаж Туйна", en: "Tuina massage" },
  normalizatsiya: { ru: "Нормализация работы органов", en: "Internal organs normalisation" },
  "oporno-dvigatelnyy": { ru: "Опорно-двигательный аппарат", en: "Musculoskeletal system" },
  "zhenskoe-zdorove": { ru: "Женское здоровье", en: "Women’s health" },
  antistress: { ru: "Антистресс", en: "Anti-stress" },
};

/**
 * ContactForm — 双渠道咨询表单（2026-11-28 v2）：
 *   1. Собирает имя / телефон / email / программу / сообщение
 *   2. Клиент сам выбирает канал отправки:
 *        • WhatsApp — wa.me deeplink с предзаполненным текстом (нативно поддерживается)
 *        • Telegram — t.me не поддерживает prefilled text по номеру телефона,
 *          поэтому копируем текст в буфер + открываем чат, пациент вставляет (Ctrl+V)
 *   3. Не требует backend — работает на статическом хостинге.
 *   4. Metrika: form-submit + whatsapp-click / telegram-click (channel goals)
 *
 * Lead capture — на стороне мессенджера (русский координатор).
 *
 * 2026-12-14 (v3): добавлен prop lang ("ru" | "en") — EN страница (/en/kontakty/)
 * раньше рендерила чисто русскую форму; теперь все строки интерфейса
 * локализованы, сообщение пациенту формируется на выбранном языке.
 * 2026-12-16 (v2.1) — 兜底「填完就走」：见 src/lib/leadDraft.ts。
 *   • 输入即存（localStorage，30 天）+ 回来恢复
 *   • 联系方式框一 blur 就 reachGoal('lead-drafted') + 会话参数（完整号码）
 *   • 提交成功后清草稿
 *   刻意不改原提交流程：只给 <form> 挂 onChange / onBlur，字段仍是
 *   非受控 + FormData 读取。
 */
export default function ContactForm({ lang = "ru" }: { lang?: "ru" | "en" }) {
  const [submitted, setSubmitted] = useState<"wa" | "tg" | null>(null);
  const [copied, setCopied] = useState(false);
  const [mailDelivered, setMailDelivered] = useState(false);
  const [sending, setSending] = useState(false);
  const [restored, setRestored] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  const L = lang === "en" ? {
    name: "Your name",
    contact: "Phone or messenger",
    email: "Email (optional)",
    programma: "Programme of interest",
    message: "Message",
    messagePh: "Tell us about your wishes or ask a question",
    choose: "— Choose a programme —",
    sendTo: "Choose where to send your request:",
    sendWa: "Send via WhatsApp",
    sendTg: "Send via Telegram",
    waHint: "WhatsApp will open with a ready message — just press “Send”.",
    tgHint: "Telegram will open with the coordinator’s chat; the message is already copied to the clipboard (paste with Ctrl+V).",
    alertReq: "Please fill in your name and phone / messenger.",
    formHeader: "I have filled in the form on fenix-sanyamed.com",
    // 成功态
    okTitle: "Request sent",
    okMail: "✉️ Your request has been e-mailed to the coordinator — reply within 24 hours.",
    okMailFallback: "⚠️ E-mail delivery is temporarily unavailable — your request is saved in the messenger chat below.",
    okWa: "We have opened WhatsApp with a pre-filled message. Press “Send” in WhatsApp — the coordinator will reply within 15–30 minutes.",
    okTg: "We have opened the Telegram chat with the coordinator. Paste the message from the clipboard (Ctrl+V) and send it — the coordinator will reply within 15–30 minutes.",
    okCopy: "A copy of the message has been saved to the clipboard.",
    okAgain: "← Send another request",
    sending: "Sending…",
    formSubmitNote: "Coordinator replies in messengers in 15–30 minutes (09:00–20:00 Hainan time)",
    // 草稿兜底（v2.1）
    draftRestored: "We have restored your previous entry — you can continue where you left off.",
    draftClear: "Clear",
  } : {
    name: "Ваше имя",
    contact: "Телефон или мессенджер",
    email: "Email (по желанию)",
    programma: "Интересующая программа",
    message: "Сообщение",
    messagePh: "Расскажите о ваших пожеланиях или задайте вопрос",
    choose: "— Выберите программу —",
    sendTo: "Выберите, куда отправить заявку:",
    sendWa: "Отправить в WhatsApp",
    sendTg: "Отправить в Telegram",
    waHint: "WhatsApp откроется с готовым текстом — останется нажать «Отправить».",
    tgHint: "Telegram откроется с чатом координатора, сообщение уже скопировано в буфер (вставьте Ctrl+V).",
    alertReq: "Пожалуйста, заполните имя и телефон / мессенджер.",
    formHeader: "Я заполнил форму на fenix-sanyamed.com",
    // 成功态
    okTitle: "Заявка отправлена",
    okMail: "✉️ Заявка отправлена координатору на e-mail — ответ в течение 24 часов.",
    okMailFallback: "⚠️ E-mail-отправка временно недоступна — заявка сохранена в чате мессенджера ниже.",
    okWa: "Мы открыли WhatsApp с заполненным сообщением. Нажмите «Отправить» в WhatsApp — координатор ответит за 15–30 минут.",
    okTg: "Мы открыли Telegram-чат с координатором. Вставьте сообщение из буфера (Ctrl+V) и отправьте — координатор ответит за 15–30 минут.",
    okCopy: "Копия сообщения сохранена в буфере обмена.",
    okAgain: "← Отправить ещё одну заявку",
    sending: "Отправляем…",
    formSubmitNote: "Координатор отвечает в мессенджерах за 15–30 минут (09:00–20:00 по Хайнаню)",
    // 草稿兜底（v2.1）
    draftRestored: "Мы восстановили вашу предыдущую запись — можно продолжить с того же места.",
    draftClear: "Очистить",
  };

  const DRAFT_LANG = lang;
  const DRAFT_FIELDS = ["name", "contact", "email", "programma", "message"] as const;

  const readDraftFromForm = (f: HTMLFormElement) => {
    const fd = new FormData(f);
    const get = (k: string) => (fd.get(k) || "").toString();
    return { name: get("name"), contact: get("contact"), email: get("email"), programma: get("programma"), message: get("message") };
  };

  // 挂载：恢复草稿（只在有内容时回填 + 显示提示）
  useEffect(() => {
    const d = loadDraft(DRAFT_LANG);
    const f = formRef.current;
    if (!d || !f) return;
    let any = false;
    for (const k of DRAFT_FIELDS) {
      const el = f.elements.namedItem(k);
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
        if (d[k]) { el.value = d[k]; any = true; }
      }
    }
    if (any) setRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFormChange = () => {
    const f = formRef.current;
    if (f) saveDraft(DRAFT_LANG, readDraftFromForm(f));
  };

  // 联系方式框 blur → 上报（节流在 reportDraftedLead 里）
  const onFormBlur = (e: React.FocusEvent<HTMLFormElement>) => {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.name === "contact") {
      const f = formRef.current;
      const nameEl = f ? f.elements.namedItem("name") : null;
      const name = nameEl instanceof HTMLInputElement ? nameEl.value : "";
      reportDraftedLead(t.value, name);
    }
  };

  const discardDraft = () => {
    const f = formRef.current;
    clearDraft(DRAFT_LANG);
    setRestored(false);
    if (f) {
      for (const k of DRAFT_FIELDS) {
        const el = f.elements.namedItem(k);
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) el.value = "";
      }
    }
  };

  // 2026-12-14 (v4): server-side direct submission (Phase 3 of kontakty plan).
  //   1. POST /api/lead (Cloudflare Pages Function → Resend → info@)
  //   2. reachGoal form-submit — только при реальной доставке (ok:true),
  //      а не «нажал кнопку» (раньше цель завышалась)
  //   3. messenger-канал (wa/tg) — параллельная опция: чат открывается
  //      сразу, e-mail отправляется независимо; при сбое API — фолбэк
  //      на старую схему «только мессенджер».
  const onSubmit = (channel: "wa" | "tg") => async (e: React.SyntheticEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement & { elements: HTMLFormControlsCollection };
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const name = (fd.get("name") || "").toString().trim();
    const contact = (fd.get("contact") || "").toString().trim();
    const email = (fd.get("email") || "").toString().trim();
    const programma = (fd.get("programma") || "").toString().trim();
    const message = (fd.get("message") || "").toString().trim();
    const company = (fd.get("company") || "").toString(); // honeypot

    if (!name || !contact) {
      alert(L.alertReq);
      return;
    }
    // honeypot заполнен → это бот: «принимаем» без отправки
    if (company) {
      setSubmitted(channel);
      setMailDelivered(false);
      return;
    }

    const program = (programma && PROGRAM_LABELS[programma]
      ? PROGRAM_LABELS[programma][lang]
      : (lang === "en" ? "— not selected —" : "— не выбрано —"));

    const text = [
      lang === "en"
        ? "Hello! I have filled in the form on fenix-sanyamed.com."
        : "Здравствуйте! Я заполнил форму на fenix-sanyamed.com.",
      "",
      `${lang === "en" ? "Name" : "Имя"}: ${name}`,
      `${lang === "en" ? "Phone / messenger" : "Телефон / мессенджер"}: ${contact}`,
      email ? `Email: ${email}` : null,
      `${lang === "en" ? "Programme of interest" : "Интересующая программа"}: ${program}`,
      message
        ? `${lang === "en" ? "Message" : "Сообщение"}: ${message}`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    // Резервная копия в clipboard (для обоих каналов)
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      /* не критично */
    }

    // --- Шаг 1: серверная отправка (e-mail координатору) ---
    let delivered = false;
    setSending(true);
    try {
      const r = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, name, contact, email, programma: program, message, company }),
      });
      const d = (await r.json().catch(() => ({ ok: false }))) as { ok?: boolean };
      delivered = Boolean(d.ok);
    } catch {
      delivered = false;
    }
    setSending(false);

    // --- Шаг 2: Metrika — form-submit только при реальной доставке ---
    try {
      const ym = (window as unknown as { ym?: (id: number, a: string, b: string) => void }).ym;
      if (typeof ym === "function") {
        if (delivered) {
          ym(113787147, "reachGoal", "form-submit");
        }
        ym(113787147, "reachGoal", channel === "wa" ? "whatsapp-click" : "telegram-click");
      }
    } catch {
      /* метрика не должна ломать форму */
    }

    // --- Шаг 3: messenger-канал открывается параллельно ---
    if (channel === "wa") {
      // WhatsApp: deeplink с текстом — одно нажатие «Отправить»
      const url = `https://wa.me/${PHONE_E164}?text=${encodeURIComponent(text)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      // Telegram: открываем чат по номеру; текст уже в буфере — вставить Ctrl+V
      window.open(TELEGRAM_URL, "_blank", "noopener,noreferrer");
    }

    clearDraft(DRAFT_LANG);
    setSubmitted(channel);
    setMailDelivered(delivered);
  };

  if (submitted) {
    return (
      <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-6 text-center">
        <div className="mb-2 text-3xl">✓</div>
        <h3 className="mb-2 text-lg font-semibold text-emerald-800">
          {L.okTitle}
        </h3>
        {/* e-mail координатору: отправлен напрямую (Phase 3) или только messenger */}
        <p className="text-sm text-zinc-700">
          {mailDelivered ? L.okMail : L.okMailFallback}
        </p>
        {submitted === "wa" ? (
          <p className="mt-2 text-sm text-zinc-700">
            {L.okWa}
          </p>
        ) : (
          <p className="mt-2 text-sm text-zinc-700">
            {L.okTg}
          </p>
        )}
        <p className="mt-2 text-xs text-zinc-500">
          {L.okCopy}
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            setCopied(false);
            setMailDelivered(false);
          }}
          className="mt-4 text-sm text-emerald-700 hover:underline"
        >
          {L.okAgain}
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={(e) => onSubmit("wa")(e)}
      onChange={onFormChange}
      onBlur={onFormBlur}
      className="space-y-6"
      noValidate
    >
      {restored && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs text-zinc-600"
        >
          <span>{L.draftRestored}</span>
          <button
            type="button"
            onClick={discardDraft}
            className="font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)] underline-offset-2 hover:underline"
          >
            {L.draftClear}
          </button>
        </div>
      )}
      <div>
        <label
          htmlFor="k-name"
          className="mb-2 block font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]"
        >
          {L.name}
        </label>
        <input
          id="k-name"
          type="text"
          name="name"
          required
          autoComplete="name"
          className="w-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-serif focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        />
      </div>
      <div>
        <label
          htmlFor="k-contact"
          className="mb-2 block font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]"
        >
          {L.contact}
        </label>
        <input
          id="k-contact"
          type="tel"
          name="contact"
          required
          autoComplete="tel"
          inputMode="tel"
          enterKeyHint="next"
          placeholder="+7 999 123-45-67 или @username"
          className="w-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-serif focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        />
      </div>
      <div>
        <label
          htmlFor="k-email"
          className="mb-2 block font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]"
        >
          {L.email}
        </label>
        <input
          id="k-email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          className="w-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-serif focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        />
      </div>
      <div>
        <label
          htmlFor="k-programma"
          className="mb-2 block font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]"
        >
          {L.programma}
        </label>
        <select
          id="k-programma"
          name="programma"
          className="w-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-serif focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        >
          <option value="">{L.choose}</option>
          {Object.entries(PROGRAM_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{lang === "en" ? l.en : l.ru}</option>
          ))}
        </select>
      </div>
      <div>
        <label
          htmlFor="k-message"
          className="mb-2 block font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]"
        >
          {L.message}
        </label>
        <textarea
          id="k-message"
          name="message"
          rows={4}
          enterKeyHint="send"
          placeholder={L.messagePh}
          className="w-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-serif focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        />
      </div>

      {/* honeypot: человек не видит и не заполняет, спам-бот — да */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <p className="text-center font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]">
        {L.sendTo}
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="submit"
          disabled={sending}
          className="min-h-[48px] w-full rounded-md border border-[#1da851] bg-[#25D366] px-8 py-3 text-base font-semibold text-white hover:bg-[#1ebe5a] focus:outline-none focus:ring-2 focus:ring-[#25D366]/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? L.sending : L.sendWa}
        </button>
        <button
          type="button"
          disabled={sending}
          onClick={(e) => {
            const form = (e.currentTarget as HTMLButtonElement).form;
            if (form) onSubmit("tg")({ ...e, currentTarget: form, preventDefault: e.preventDefault.bind(e) });
          }}
          className="min-h-[48px] w-full rounded-md border border-[#1c86c1] bg-[#229ED9] px-8 py-3 text-base font-semibold text-white hover:bg-[#1b8fcc] focus:outline-none focus:ring-2 focus:ring-[#229ED9]/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? L.sending : L.sendTg}
        </button>
      </div>
      <p className="text-center text-xs text-zinc-500">
        {L.waHint} {L.tgHint}
      </p>
    </form>
  );
}
