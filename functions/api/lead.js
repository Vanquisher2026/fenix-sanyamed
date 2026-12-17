// Cloudflare Pages Function — POST /api/lead
// Заявка с формы /kontakty/ → Resend API → info@fenix-sanyamed.com
// Контекст: kontakty план Phase 3 (2026-12-14). До этого форма была
// «псевдо-отправкой»: пациент сам ждал «Отправить» в WhatsApp — цель
// form в Metrika висела 12 периодов на нуле.
//
// Защита:
//   • RESEND_API_KEY — Pages env (Dashboard, НЕ в git)
//   • примитивный in-memory rate limit: 5 писем/час с одного IP
//     (воркеры живут недолго, но барьер от спам-ботов достаточный)
//   • honeypot-поле «company»: человек его не заполняет, бот — да
//   • проверка длины и обязательных полей, обрезка значений
//
// Ответ: { ok: true } | { ok: false, error: "..." } — форма считает
// конверсией только ok:true (цель form-submit сработает только при
// реальной доставке).

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const TO_EMAIL = "info@fenix-sanyamed.com";
const FROM_EMAIL = "fenix-sanyamed.com <noreply@fenix-sanyamed.com>";
const MAX_FIELDS = { name: 100, contact: 100, email: 120, message: 2000 };

// in-memory rate limit (per isolate)
const hits = new Map();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      // только свой домен
      "Access-Control-Allow-Origin": "https://www.fenix-sanyamed.com",
    },
  });
}

function rateLimited(ip) {
  const now = Date.now();
  const HOUR = 60 * 60 * 1000;
  const bucket = (hits.get(ip) || []).filter((t) => now - t < HOUR);
  if (bucket.length >= 5) {
    hits.set(ip, bucket);
    return true;
  }
  bucket.push(now);
  hits.set(ip, bucket);
  return false;
}

function clean(value, max) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

async function onRequestPost(ctx) {
  const { request, env } = ctx;

  // CORS preflight (метод OPTIONS обрабатывается ниже) — Origin проверяем на POST
  const origin = request.headers.get("origin") || "";
  if (origin && origin !== "https://www.fenix-sanyamed.com") {
    return json({ ok: false, error: "bad origin" }, 403);
  }

  const apiKey = env.RESEND_API_KEY || env.VAR_RESEND_API_KEY || "";
  if (!apiKey) {
    return json({ ok: false, error: "mailer not configured" }, 500);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "bad json" }, 400);
  }

  // honeypot: скрытое поле «company» — боты заполняют все input
  if (clean(payload.company, 50)) {
    // тихо «принимаем», письмо не шлём — бот доволен, мы спокойны
    return json({ ok: true, dropped: true });
  }

  const lang = payload.lang === "en" ? "en" : "ru";
  const name = clean(payload.name, MAX_FIELDS.name);
  const contact = clean(payload.contact, MAX_FIELDS.contact);
  const email = clean(payload.email, MAX_FIELDS.email);
  const programma = clean(payload.programma, 80);
  const message = clean(payload.message, MAX_FIELDS.message);

  if (!name || !contact) {
    return json({ ok: false, error: "missing name or contact" }, 400);
  }

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    "unknown";
  if (rateLimited(ip)) {
    return json({ ok: false, error: "rate limited" }, 429);
  }

  const T =
    lang === "en"
      ? {
          subject: `New request from the site — ${name}`,
          header: "New request from fenix-sanyamed.com",
          rows: [
            ["Name", name],
            ["Phone / messenger", contact],
            ["Email", email || "—"],
            ["Programme", programma || "— not selected —"],
            ["Message", message || "—"],
          ],
          footer:
            "Sent by the booking form on /kontakty/. Reply within 24 hours (email policy).",
        }
      : {
          subject: `Новая заявка с сайта — ${name}`,
          header: "Новая заявка с fenix-sanyamed.com",
          rows: [
            ["Имя", name],
            ["Телефон / мессенджер", contact],
            ["Email", email || "—"],
            ["Программа", programma || "— не выбрано —"],
            ["Сообщение", message || "—"],
          ],
          footer:
            "Отправлено формой записи на /kontakty/. Отвечать в течение 24 часов (политика email).",
        };

  const html = [
    `<h2>${T.header}</h2>`,
    `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">`,
    ...T.rows.map(
      ([k, v]) =>
        `<tr><td style="border:1px solid #ddd;font-weight:bold;background:#f8f8f8">${k}</td>` +
        `<td style="border:1px solid #ddd">${String(v).replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br/>")}</td></tr>`
    ),
    `</table>`,
    `<p style="color:#888;font-size:12px">${T.footer}</p>`,
  ].join("\n");

  const text =
    T.header +
    "\n\n" +
    T.rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\n${T.footer}`;

  try {
    const r = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        reply_to: email || undefined,
        subject: T.subject,
        text,
        html,
      }),
    });
    if (!r.ok) {
      const errText = (await r.text()).slice(0, 300);
      return json({ ok: false, error: "resend " + r.status + " " + errText }, 502);
    }
    return json({ ok: true });
  } catch (e) {
    return json({ ok: false, error: "fetch failed" }, 502);
  }
}

// CORS preflight (на случай, если форма уйдёт на другой origin)
export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "https://www.fenix-sanyamed.com",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export { onRequestPost as onRequestPost, onRequestOptions };
