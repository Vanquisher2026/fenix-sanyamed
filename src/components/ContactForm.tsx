"use client";

import { useEffect, useRef, useState } from "react";
import { PHONE_E164, TELEGRAM_URL } from "@/data/contacts";
import { clearDraft, loadDraft, reportDraftedLead, saveDraft } from "@/lib/leadDraft";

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
 * 2026-12-16 (v2.1) — 兜底「填完就走」：见 src/lib/leadDraft.ts。
 *   • 输入即存（localStorage，30 天）+ 回来恢复
 *   • 联系方式框一 blur 就 reachGoal('lead-drafted') + 会话参数（完整号码）
 *   • 提交成功后清草稿
 *   刻意不改原提交流程：只给 <form> 挂 onChange / onBlur，字段仍是
 *   非受控 + FormData 读取。
 */
export default function ContactForm() {
  const [submitted, setSubmitted] = useState<"wa" | "tg" | null>(null);
  const [copied, setCopied] = useState(false);
  const [restored, setRestored] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  const DRAFT_LANG = "ru";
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

  const onSubmit = (channel: "wa" | "tg") => async (e: React.SyntheticEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement & { elements: HTMLFormControlsCollection };
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const name = (fd.get("name") || "").toString().trim();
    const contact = (fd.get("contact") || "").toString().trim();
    const email = (fd.get("email") || "").toString().trim();
    const programma = (fd.get("programma") || "").toString().trim();
    const message = (fd.get("message") || "").toString().trim();

    if (!name || !contact) {
      alert("Пожалуйста, заполните имя и телефон / мессенджер.");
      return;
    }

    const programLabels: Record<string, string> = {
      konsultaciya: "Только консультация",
      igloukalyvanie: "Иглоукалывание",
      tuyna: "Массаж Туйна",
      normalizatsiya: "Нормализация работы органов",
      "oporno-dvigatelnyy": "Опорно-двигательный аппарат",
      "zhenskoe-zdorove": "Женское здоровье",
      antistress: "Антистресс",
    };
    const program = programLabels[programma] || "— не выбрано —";

    const text = [
      "Здравствуйте! Я заполнил форму на fenix-sanyamed.com.",
      "",
      `Имя: ${name}`,
      `Телефон / мессенджер: ${contact}`,
      email ? `Email: ${email}` : null,
      `Интересующая программа: ${program}`,
      message ? `Сообщение: ${message}` : null,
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

    // Metrika: form-submit + цель канала
    try {
      const ym = (window as unknown as { ym?: (id: number, a: string, b: string) => void }).ym;
      if (typeof ym === "function") {
        ym(113787147, "reachGoal", "form-submit");
        ym(113787147, "reachGoal", channel === "wa" ? "whatsapp-click" : "telegram-click");
      }
    } catch {
      /* метрика не должна ломать форму */
    }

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
  };

  if (submitted) {
    return (
      <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-6 text-center">
        <div className="mb-2 text-3xl">✓</div>
        <h3 className="mb-2 text-lg font-semibold text-emerald-800">
          Заявка подготовлена
        </h3>
        {submitted === "wa" ? (
          <p className="text-sm text-zinc-700">
            Мы открыли WhatsApp с заполненным сообщением. Нажмите{" "}
            <strong>«Отправить»</strong> в WhatsApp — координатор ответит в
            течение 24 часов.
          </p>
        ) : (
          <p className="text-sm text-zinc-700">
            Мы открыли Telegram-чат с координатором.{" "}
            <strong>Вставьте сообщение из буфера (Ctrl+V)</strong> и отправьте —
            координатор ответит в течение 24 часов.
          </p>
        )}
        <p className="mt-2 text-xs text-zinc-500">
          Копия сообщения сохранена в буфере обмена.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(null);
            setCopied(false);
          }}
          className="mt-4 text-sm text-emerald-700 hover:underline"
        >
          ← Отправить ещё одну заявку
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
          <span>Мы восстановили вашу предыдущую запись — можно продолжить с того же места.</span>
          <button
            type="button"
            onClick={discardDraft}
            className="font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)] underline-offset-2 hover:underline"
          >
            Очистить
          </button>
        </div>
      )}
      <div>
        <label
          htmlFor="k-name"
          className="mb-2 block font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]"
        >
          Ваше имя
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
          Телефон или мессенджер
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
          Email (по желанию)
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
          Интересующая программа
        </label>
        <select
          id="k-programma"
          name="programma"
          className="w-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-serif focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        >
          <option value="">— Выберите программу —</option>
          <option value="konsultaciya">Только консультация</option>
          <option value="igloukalyvanie">Иглоукалывание</option>
          <option value="tuyna">Массаж Туйна</option>
          <option value="normalizatsiya">Нормализация работы органов</option>
          <option value="oporno-dvigatelnyy">Опорно-двигательный аппарат</option>
          <option value="zhenskoe-zdorove">Женское здоровье</option>
          <option value="antistress">Антистресс</option>
        </select>
      </div>
      <div>
        <label
          htmlFor="k-message"
          className="mb-2 block font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]"
        >
          Сообщение
        </label>
        <textarea
          id="k-message"
          name="message"
          rows={4}
          enterKeyHint="send"
          placeholder="Расскажите о ваших пожеланиях или задайте вопрос"
          className="w-full border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-serif focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        />
      </div>

      <p className="text-center font-ui text-xs uppercase tracking-luxury text-[var(--secondary-dark)]">
        Выберите, куда отправить заявку:
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="submit"
          className="min-h-[48px] w-full rounded-md border border-[#1da851] bg-[#25D366] px-8 py-3 text-base font-semibold text-white hover:bg-[#1ebe5a] focus:outline-none focus:ring-2 focus:ring-[#25D366]/40"
        >
          Отправить в WhatsApp
        </button>
        <button
          type="button"
          onClick={(e) => {
            const form = (e.currentTarget as HTMLButtonElement).form;
            if (form) onSubmit("tg")({ ...e, currentTarget: form, preventDefault: e.preventDefault.bind(e) });
          }}
          className="min-h-[48px] w-full rounded-md border border-[#1c86c1] bg-[#229ED9] px-8 py-3 text-base font-semibold text-white hover:bg-[#1b8fcc] focus:outline-none focus:ring-2 focus:ring-[#229ED9]/40"
        >
          Отправить в Telegram
        </button>
      </div>
      <p className="text-center text-xs text-zinc-500">
        WhatsApp откроется с готовым текстом — останется нажать «Отправить».
        Telegram откроется с чатом координатора, сообщение уже скопировано в
        буфер (вставьте Ctrl+V).
      </p>
    </form>
  );
}
