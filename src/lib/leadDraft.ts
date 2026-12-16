// ============================================================================
// leadDraft — 「输入即存 + 填了号码就上报」兜底（2026-12-16）
//
// 问题（12-16 01:16 实测事故）：线上表单是「点按钮才触发」。访客填完
// 姓名/手机号，只要没点「Отправить в WhatsApp / Telegram」，网站侧
// 一个字都不留 —— 线索直接蒸发。会话录制（Webvisor）关着，事后也捞不回。
//
// 三道兜底：
//   1. 输入即存：每次输入把草稿写进 localStorage（TTL 30 天），回来接着填
//   2. 填了号码就上报：联系方式的输入框一失焦（blur），立刻
//        a) reachGoal('lead-drafted')  —— 可实时统计「填了号码但没提交」
//        b) ym(id,'params',{…})        —— 完整联系方式挂到这次访问上，
//                                        在 Metrika「访问详情 / 参数」报表里
//                                        与该次访问并排可见
//      ← 这一道才是真正堵「填完就走」的洞：数据进的是 Metrika 后台，
//        不依赖访客浏览器，也不依赖 /api/lead 有没有配密钥。
//   3. 恢复提示：下次回到表单，显示「已恢复上次填写」+ 一键清除
//
// 为什么用会话参数 params 而不是用户参数 userParams（12-16 查官方文档定）：
//   userParams 绑定到「用户」、按值聚合计数、值上限 50 字符、几小时后才
//   进报表 —— 不适合「逐条线索回看」。
//   params 绑定到「这次访问」，每次访问逐条可见 —— 正是本场景。
//
// 上报口径 = 用户 2026-12-16 拍板的 B 方案：完整联系方式 + 姓名，不脱敏，
// 表单不加同意勾选。理由：脱敏版只能「知道丢了几个」，救不回「开了
// WhatsApp 窗口但没按发送」的线索。已知代价（用户知情并接受）：表单上
// 没有采集告知；数据进了 Metrika 不可删除。要补告知，随时可在表单加
// 一行说明 + 勾选，并把 reportDraftedLead 改回只发尾号 —— 不影响其他部分。
//
// 仍然刻意不发的东西：消息正文、邮箱、项目选项。发这两项对「找回线索」
// 没有增量价值，只增加泄露面。明文草稿只存在访客自己的浏览器里。
//
// 不依赖 React，client-only；SSR 下所有函数都是 no-op。
// ============================================================================

export type LeadDraft = {
  name: string;
  contact: string;
  email: string;
  programma: string;
  message: string;
  /** 最后一次有效输入的时间戳（ms） */
  updatedAt: number;
};

const KEY_PREFIX = "fenix-lead-draft:v1:";
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 天
const METRIKA_ID = 113787147;

/** Metrika 自定义目标名：填了联系方式（不论之后有没有提交） */
export const GOAL_LEAD_DRAFTED = "lead-drafted";

type Ym = (id: number, method: string, ...rest: unknown[]) => void;

function getYm(): Ym | null {
  if (typeof window === "undefined") return null;
  const ym = (window as unknown as { ym?: Ym }).ym;
  return typeof ym === "function" ? ym : null;
}

function storageKey(lang: string): string {
  return KEY_PREFIX + lang;
}

// --- 存取 ------------------------------------------------------------------

export function loadDraft(lang: string): LeadDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(lang));
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<LeadDraft>;
    if (!d || typeof d !== "object") return null;
    const age = Date.now() - (typeof d.updatedAt === "number" ? d.updatedAt : 0);
    if (age > TTL_MS) {
      window.localStorage.removeItem(storageKey(lang));
      return null;
    }
    return {
      name: typeof d.name === "string" ? d.name.slice(0, 100) : "",
      contact: typeof d.contact === "string" ? d.contact.slice(0, 100) : "",
      email: typeof d.email === "string" ? d.email.slice(0, 120) : "",
      programma: typeof d.programma === "string" ? d.programma.slice(0, 80) : "",
      message: typeof d.message === "string" ? d.message.slice(0, 2000) : "",
      updatedAt: typeof d.updatedAt === "number" ? d.updatedAt : Date.now(),
    };
  } catch {
    return null; // 隐私模式 / 配额满 / JSON 坏 → 当没有
  }
}

export function saveDraft(lang: string, draft: Omit<LeadDraft, "updatedAt">): void {
  if (typeof window === "undefined") return;
  try {
    const payload: LeadDraft = { ...draft, updatedAt: Date.now() };
    window.localStorage.setItem(storageKey(lang), JSON.stringify(payload));
  } catch {
    /* 隐私模式下写不进去，不致命 */
  }
}

export function clearDraft(lang: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(storageKey(lang));
  } catch {
    /* ignore */
  }
}

// --- 上报 ------------------------------------------------------------------

let lastReported = "";

/** 值是否「像个联系方式」：去掉非数字后 ≥5 位，或带 @ 的用户名。 */
export function looksLikeContact(raw: string): boolean {
  const s = (raw || "").replace(/\s+/g, "").trim();
  if (!s) return false;
  if (s.includes("@")) return s.indexOf("@") + 1 < s.length;
  return s.replace(/\D/g, "").length >= 5;
}

/**
 * 「填了联系方式」事件：reachGoal + 会话参数。返回是否真的发了。
 *
 * 口径 = 用户 2026-12-16 拍板的 B 方案：**上报完整联系方式与姓名**，
 * 不脱敏、表单不加同意勾选。理由：脱敏版（尾 4 位）只能「知道丢了几个」，
 * 救不回「开了 WhatsApp 窗口但没按发送」的线索；完整号码才能让协调员
 * 主动找回去。已知代价（用户知情并接受）：表单上没有采集告知，数据进了
 * Metrika 不可删除。要补告知随时可在表单加一行 + 勾选，不影响本模块。
 *
 * 节流：同一串值只报一次；空值 / 不像联系方式的不上报；ym 没加载不报
 * （lastReported 不前进，下次 blur 还会再试）。
 */
export function reportDraftedLead(contact: string, name = ""): boolean {
  const c = (contact || "").replace(/\s+/g, " ").trim().slice(0, 100);
  if (!looksLikeContact(c)) return false;
  const n = (name || "").trim().slice(0, 100);
  const key = c + "|" + n;
  if (key === lastReported) return false;
  const ym = getYm();
  if (!ym) return false;
  lastReported = key;
  try {
    ym(METRIKA_ID, "reachGoal", GOAL_LEAD_DRAFTED);
    ym(METRIKA_ID, "params", {
      lead: {
        contact: c,
        name: n || undefined,
        source_page: typeof window !== "undefined" ? window.location.pathname : "",
        drafted_at: new Date().toISOString(),
      },
    });
    return true;
  } catch {
    return false;
  }
}
