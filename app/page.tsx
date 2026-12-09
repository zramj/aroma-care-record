"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronRight, FlaskConical, HeartHandshake, History, House, MessageSquareText, UserRound } from "lucide-react";

type View =
  | "home"
  | "clients"
  | "new"
  | "detail"
  | "historical-service"
  | "physiology"
  | "blend"
  | "feedbacks"
  | "feedback-detail"
  | "materials"
  | "material-new"
  | "material-detail"
  | "material-import"
  | "client-login"
  | "client-home"
  | "client-physiology"
  | "client-privacy"
  | "client-care"
  | "client-feedback"
  | "client-history"
  | "client-history-detail"
  | "client-update-physiology"
  | "client-update-profile"
  | "client-update-privacy"
  | "client-profile";
type DemoRole = "therapist" | "client";
type ClientCareTab = "physiology" | "care-book" | "feedback" | "records";
type ClientStatus =
  | "等待填寫生理概況"
  | "問卷待確認"
  | "待建立配方"
  | "使用與回饋中"
  | "已完成";

type Client = {
  id: string;
  name: string;
  preferredName?: string;
  status: ClientStatus;
  lastUpdated: string;
  recentService: string;
  reminder?: string;
  phone: string;
  email: string;
  lineId: string;
};

type InternalNote = {
  id: string;
  content: string;
  time: string;
};

type CareProduct = {
  name: string;
  meta: string;
  publishedAt: string;
  usage: string;
};

type DetailData = {
  care: CareProduct | null;
  physiology: Array<{ label: string; value: string }>;
  records: Array<{ type: "調油紀錄" | "使用回饋"; date: string; title: string; detail: string }>;
  pastServices: Array<{ period: string; care: string; outcome: string }>;
};

type BlendIngredient = {
  id: string;
  name: string;
  amount: number;
  unit: "mL" | "滴";
  reason: string;
};

type CareContent = {
  direction: string;
  aroma: string;
  usageAmount: string;
  usageParts: string;
  frequency: string;
  timing: string;
  steps: string;
  personalReminder: string;
  cautions: string;
  storage: string;
  shelfLife: string;
  discomfort: string;
};

type CareTemplateField = "cautions" | "discomfort" | "storage";
type ProductCareTemplate = Pick<CareContent, CareTemplateField>;

type BlendDraft = {
  id: string;
  serviceId: string;
  date: string;
  productName: string;
  productType: string;
  volume: number;
  concentration: number;
  bodyParts: string;
  context: string;
  direction: string;
  dropsPerMl: number;
  bases: BlendIngredient[];
  oils: BlendIngredient[];
  care: CareContent;
};

type PublishedBlend = BlendDraft & {
  clientId: string;
  publishedAt: string;
};

type FeedbackRecord = {
  id: string;
  serviceId: string;
  blendRecordId: string;
  clientId: string;
  productName: string;
  productDate: string;
  productType: string;
  volume: string;
  concentration: string;
  submittedAt: string;
  overall: string;
  aroma: string;
  discomfort: boolean;
  discomfortDetail: string;
  discomfortSituation?: string;
  discomfortArea?: string;
  discomfortTiming?: string;
  adjustment: string;
  other: string;
  viewed: boolean;
  viewer?: string;
  viewedAt?: string;
};

type ClientProfile = {
  name: string;
  gender: string;
  age: string;
  occupation: string;
  phone: string;
  email: string;
  lineId: string;
};

type ProfileChange = {
  field: string;
  before: string;
  after: string;
  changedAt: string;
};

type QuestionnaireData = {
  name: string;
  gender: string;
  genderOther: string;
  age: string;
  occupation: string;
  phone: string;
  email: string;
  lineId: string;
  diet: string;
  lifestyle: string[];
  skin: string[];
  allergy: string;
  allergyDetail: string;
  sleep: string;
  sleepIssues: string[];
  sleepOther: string;
  stress: number | null;
  emotionNote: string;
  physiology: string[];
  physiologyOther: string;
  medication: string;
  medicationDetail: string;
  treatment: string;
  treatmentDetail: string;
  surgery: string;
  surgeryDetail: string;
  careNeeds: string[];
  careNeedsOther: string;
  scentPreference: string;
  avoidScents: string;
  additionalNote: string;
  consentAccuracy: boolean;
  consentCare: boolean;
  consentPrivacy: boolean;
};

type QuestionnaireSnapshot = {
  id: string;
  clientId: string;
  serviceId: string;
  submittedAt: string;
  data: QuestionnaireData;
};

type HistoricalService = {
  id: string;
  clientId: string;
  monthLabel: string;
  startedAt: string;
  completedAt: string;
  status: "已完成";
  summary: string;
  questionnaire: QuestionnaireSnapshot;
  blends: PublishedBlend[];
  feedbacks: FeedbackRecord[];
};

type CarryForwardSection = "lifestyle" | "skinAllergy" | "physiology" | "medical";
type CarryForwardModes = Record<CarryForwardSection, "unchanged" | "edit">;
type ReturningQuestionnaireProgress = { step: number; reviewing: boolean; editing: boolean };
type ReturningQuestionnaireIssue = { step: number; field: string };

type MaterialCategory =
  | "精油"
  | "基底／植物油"
  | "乳霜／凝膠／其他基質"
  | "純露"
  | "其他配方原料";
type MaterialStatus = "啟用" | "停用";
type MaterialUsage = {
  blendId: string;
  clientName: string;
  productName: string;
  date: string;
};
type MaterialRecord = {
  id: string;
  name: string;
  category: MaterialCategory;
  status: MaterialStatus;
  botanicalName: string;
  englishName: string;
  family: string;
  plantPart: string;
  extraction: string;
  origin: string;
  supplier: string;
  aromaType: string;
  tags: string[];
  notes: string;
  productTypes: string[];
  unit: string;
  usageHistory: MaterialUsage[];
};

type MaterialDraft = Omit<MaterialRecord, "id" | "usageHistory">;

type ClientFeedbackForm = {
  overall: string;
  aroma: string;
  discomfort: string;
  discomfortSituation: string;
  discomfortArea: string;
  discomfortTiming: string;
  adjustments: string;
  other: string;
};

const INITIAL_CLIENTS: Client[] = [
  {
    id: "lin",
    name: "林小姐",
    preferredName: "小林",
    status: "使用與回饋中",
    lastUpdated: "2026／08／12 18:20",
    recentService: "2026／08",
    reminder: "偏好清新木質調",
    phone: "09XX-XXX-001",
    email: "lin.demo@example.com",
    lineId: "lin_demo",
  },
  {
    id: "wang",
    name: "王先生",
    status: "等待填寫生理概況",
    lastUpdated: "昨天 21:05",
    recentService: "2026／08",
    phone: "09XX-XXX-002",
    email: "wang.demo@example.com",
    lineId: "wang_demo",
  },
  {
    id: "chen",
    name: "陳小姐",
    preferredName: "Jessie",
    status: "使用與回饋中",
    lastUpdated: "今天 08:16",
    recentService: "2026／07",
    reminder: "家中有貓咪",
    phone: "09XX-XXX-003",
    email: "chen.demo@example.com",
    lineId: "jessie_chen",
  },
  {
    id: "zhang",
    name: "張小姐",
    status: "已完成",
    lastUpdated: "2026／07／29",
    recentService: "2026／07",
    phone: "09XX-XXX-004",
    email: "zhang.demo@example.com",
    lineId: "zhang_demo",
  },
  {
    id: "xu",
    name: "許小姐",
    preferredName: "許太太",
    status: "問卷待確認",
    lastUpdated: "今天 10:32",
    recentService: "2026／08",
    reminder: "近期有固定用藥",
    phone: "09XX-XXX-005",
    email: "xu.demo@example.com",
    lineId: "xu_demo",
  },
];

const INITIAL_SERVICE_STARTS: Record<string, string> = {
  lin: "2026／08／12",
  wang: "2026／08／11",
  chen: "2026／07／18",
  zhang: "2026／07／02",
  xu: "2026／08／09",
};

const INITIAL_ACTIVE_SERVICE_IDS: Record<string, string> = {
  lin: "service-lin-202608",
  wang: "service-wang-202608",
  chen: "service-chen-202607",
  zhang: "service-zhang-202607",
  xu: "service-xu-202608",
};

const INITIAL_NOTES: Record<string, InternalNote[]> = {
  lin: [
    { id: "lin-note-1", content: "偏好清新、沉穩的氣味，不喜歡過甜花香。", time: "2026／08／10 14:20" },
  ],
  wang: [
    { id: "wang-note-1", content: "邀請連結已於原 LINE 對話傳送。", time: "2026／08／11 19:05" },
  ],
  chen: [
    { id: "chen-note-1", content: "回饋內容待本週整理後再確認是否需要調整。", time: "今天 08:35" },
    { id: "chen-note-2", content: "家中有兩隻貓咪，照護說明已加入使用後收納提醒。", time: "2026／07／20 16:10" },
  ],
  zhang: [
    { id: "zhang-note-1", content: "本次服務已完成，個案表示之後有需要會再聯絡。", time: "2026／07／29 18:30" },
  ],
  xu: [
    { id: "xu-note-1", content: "個案已補充固定用藥資訊，待確認完整內容。", time: "今天 10:40" },
  ],
};

const CLIENT_DETAILS: Record<string, DetailData> = {
  lin: {
    care: null,
    physiology: [
      { label: "主要照護方向", value: "睡眠易醒、工作後難以放鬆" },
      { label: "近期身體狀況", value: "肩頸緊繃，偶爾頭痛" },
      { label: "固定用藥", value: "無" },
      { label: "氣味偏好", value: "清新木質調，避免過甜花香" },
    ],
    records: [
      { type: "調油紀錄", date: "2026／05／14", title: "日間舒緩按摩油", detail: "上一段服務的正式發布紀錄" },
      { type: "使用回饋", date: "2026／05／28", title: "使用回饋", detail: "香氣接受度良好，肩頸按摩時使用順手" },
    ],
    pastServices: [
      { period: "2026／05／10–05／30", care: "日間舒緩按摩油", outcome: "完成服務" },
    ],
  },
  wang: {
    care: null,
    physiology: [],
    records: [],
    pastServices: [],
  },
  chen: {
    care: {
      name: "舒眠放鬆按摩油",
      meta: "甜杏仁油基底・30 mL",
      publishedAt: "2026／07／20 發布",
      usage: "晚間取適量按摩肩頸與手臂；使用後洗手並妥善收納。",
    },
    physiology: [
      { label: "主要照護方向", value: "睡前放鬆、夜間容易醒來" },
      { label: "近期身體狀況", value: "白天精神較容易疲憊" },
      { label: "固定用藥", value: "個案填寫：無" },
      { label: "必要提醒", value: "家中有貓咪" },
    ],
    records: [
      { type: "使用回饋", date: "今天 08:16", title: "新的使用回饋", detail: "使用約兩週，睡前較容易進入放鬆狀態" },
      { type: "調油紀錄", date: "2026／07／20", title: "舒眠放鬆按摩油", detail: "正式發布・30 mL" },
      { type: "使用回饋", date: "2026／07／27", title: "使用觀察", detail: "香氣濃度可以接受，按摩後感覺舒適" },
    ],
    pastServices: [
      { period: "2026／03／08–03／28", care: "清新日間隨身油", outcome: "完成服務" },
    ],
  },
  zhang: {
    care: {
      name: "肩頸舒緩按摩油",
      meta: "甜杏仁油基底・30 mL",
      publishedAt: "2026／07／05 發布",
      usage: "需要時取適量按摩肩頸；一天最多使用兩次。",
    },
    physiology: [
      { label: "主要照護方向", value: "久坐後肩頸緊繃" },
      { label: "近期身體狀況", value: "工作時間較長，活動量偏少" },
      { label: "固定用藥", value: "個案填寫：無" },
      { label: "氣味偏好", value: "草本與木質調" },
    ],
    records: [
      { type: "使用回饋", date: "2026／07／27", title: "使用回饋", detail: "按摩時好推開，氣味濃度剛好" },
      { type: "調油紀錄", date: "2026／07／05", title: "肩頸舒緩按摩油", detail: "正式發布・30 mL" },
    ],
    pastServices: [
      { period: "2026／07／02–07／29", care: "肩頸舒緩按摩油", outcome: "完成服務" },
      { period: "2026／02／15–03／05", care: "夜間放鬆乳液", outcome: "完成服務" },
    ],
  },
  xu: {
    care: null,
    physiology: [
      { label: "主要照護方向", value: "日常壓力與情緒緊繃" },
      { label: "近期身體狀況", value: "個案已送出完整資料，等待芳療師確認" },
      { label: "固定用藥", value: "有，詳細資料待確認" },
      { label: "氣味偏好", value: "淡雅、不要太濃郁" },
    ],
    records: [
      { type: "調油紀錄", date: "2026／04／18", title: "日間安定乳液", detail: "上一段服務的正式發布紀錄" },
    ],
    pastServices: [
      { period: "2026／04／12–05／02", care: "日間安定乳液", outcome: "完成服務" },
    ],
  },
};

const SHARED_DISCOMFORT_TEMPLATE = "若使用後出現任何不舒服，請停止使用，並透過原本的 LINE 聯絡芳療師說明使用情況。";
const SHARED_STORAGE_TEMPLATE = "請置於陰涼乾燥處，避免陽光直射及高溫環境，使用後請鎖緊瓶蓋。";

const PRODUCT_CARE_TEMPLATES: Record<string, ProductCareTemplate> = {
  按摩油: {
    cautions: "・僅供外用。\n・避免接觸眼睛、黏膜及傷口。\n・請依建議部位與方式使用。",
    discomfort: SHARED_DISCOMFORT_TEMPLATE,
    storage: SHARED_STORAGE_TEMPLATE,
  },
  乳霜: {
    cautions: "・僅供外用。\n・避免接觸眼睛、黏膜及破損肌膚。\n・請依建議方式使用。",
    discomfort: SHARED_DISCOMFORT_TEMPLATE,
    storage: SHARED_STORAGE_TEMPLATE,
  },
  乳液: {
    cautions: "・僅供外用。\n・避免接觸眼睛、黏膜及破損肌膚。\n・請依建議方式使用。",
    discomfort: SHARED_DISCOMFORT_TEMPLATE,
    storage: SHARED_STORAGE_TEMPLATE,
  },
  薰香: {
    cautions: "・請依建議方式與時間使用。\n・使用時保持適度通風。\n・本產品不直接接觸皮膚。",
    discomfort: SHARED_DISCOMFORT_TEMPLATE,
    storage: SHARED_STORAGE_TEMPLATE,
  },
  空間噴霧: {
    cautions: "・請依建議方式與空間使用。\n・使用時保持適度通風。\n・避免直接噴灑於皮膚、眼睛或黏膜。",
    discomfort: SHARED_DISCOMFORT_TEMPLATE,
    storage: SHARED_STORAGE_TEMPLATE,
  },
  嗅吸棒: {
    cautions: "・請依建議方式使用。\n・避免直接接觸眼睛及黏膜。\n・請勿與他人共用。",
    discomfort: SHARED_DISCOMFORT_TEMPLATE,
    storage: SHARED_STORAGE_TEMPLATE,
  },
};

const COMMON_PERSONAL_REMINDERS = [
  "初次使用時，建議先從少量開始，並留意自己的使用感受。",
  "請依本次約定的部位與時間使用；若有疑問，請透過原本的 LINE 聯絡芳療師。",
  "使用前請先確認瓶身標示與本次芳香照護內容一致。",
];

function getProductCareTemplate(productType: string): ProductCareTemplate {
  return PRODUCT_CARE_TEMPLATES[productType] ?? PRODUCT_CARE_TEMPLATES["按摩油"];
}

const DEFAULT_CARE: CareContent = {
  direction: "以沉穩、清新的香氣陪伴晚間放鬆，建立容易持續的使用方式。",
  aroma: "柔和木質調，帶有清新柑橘與淡淡草本氣息。",
  usageAmount: "每次約 1–2 滴管量",
  usageParts: "肩頸、手臂",
  frequency: "每日 1 次，需要時使用",
  timing: "晚間休息前",
  steps: "取適量於掌心，均勻塗抹於使用部位，再以緩慢動作按摩至吸收。",
  personalReminder: "",
  cautions: getProductCareTemplate("按摩油").cautions,
  storage: getProductCareTemplate("按摩油").storage,
  shelfLife: "建議於 3 個月內使用完畢",
  discomfort: getProductCareTemplate("按摩油").discomfort,
};

function makeBlendDraft(clientName: string, serviceId = "service-demo", id = `blend-${Date.now()}`): BlendDraft {
  return {
    id,
    serviceId,
    date: "2026-08-12",
    productName: clientName === "林小姐" ? "晚間沉靜按摩油" : "個人芳香照護按摩油",
    productType: "按摩油",
    volume: 30,
    concentration: 2,
    bodyParts: "肩頸、手臂",
    context: "晚間休息前",
    direction: "陪伴晚間放鬆與身體按摩，香氣以清新木質調為主。",
    dropsPerMl: 20,
    bases: [
      { id: "base-1", name: "甜杏仁油", amount: 30, unit: "mL", reason: "作為按摩油基底，延展性適合局部按摩。" },
    ],
    oils: [
      { id: "oil-1", name: "乳香", amount: 5, unit: "滴", reason: "帶入沉穩樹脂木質氣息，呼應本次芳香照護方向。" },
      { id: "oil-2", name: "去光敏佛手柑", amount: 4, unit: "滴", reason: "增加清新明亮的前段香氣。" },
      { id: "oil-3", name: "甜馬鬱蘭", amount: 3, unit: "滴", reason: "以柔和草本氣息銜接整體香氣。" },
    ],
    care: { ...DEFAULT_CARE },
  };
}

const EMPTY_CARE: CareContent = {
  direction: "",
  aroma: "",
  usageAmount: "",
  usageParts: "",
  frequency: "",
  timing: "",
  steps: "",
  personalReminder: "",
  cautions: "",
  storage: "",
  shelfLife: "",
  discomfort: "",
};

function makeBlankBlendDraft(serviceId: string): BlendDraft {
  return {
    id: `blend-${Date.now()}`,
    serviceId,
    date: "2026-08-13",
    productName: "",
    productType: "按摩油",
    volume: 30,
    concentration: 2,
    bodyParts: "",
    context: "",
    direction: "",
    dropsPerMl: 20,
    bases: [{ id: `base-${Date.now()}`, name: "", amount: 30, unit: "mL", reason: "" }],
    oils: [],
    care: { ...EMPTY_CARE, ...getProductCareTemplate("按摩油") },
  };
}

function makeLinDemoPublishedBlend(
  id: string,
  date: string,
  productName: string,
  productType: string,
  volume: number,
): PublishedBlend {
  return {
    ...makeBlendDraft("林小姐", "service-lin-202608", id),
    clientId: "lin",
    date,
    productName,
    productType,
    volume,
    publishedAt: `${date.replaceAll("-", "／")} 18:20`,
    care: {
      ...DEFAULT_CARE,
      ...getProductCareTemplate(productType),
      direction: `以容易融入日常的方式使用「${productName}」，並保留當時正式發布的照護內容。`,
      usageAmount: productType === "乳液" ? "每次約一顆珍珠大小" : "每次取少量使用",
    },
  };
}

const INITIAL_BLEND_DRAFTS: Record<string, BlendDraft> = {};

const INITIAL_PUBLISHED_BLENDS: Record<string, PublishedBlend[]> = {
  lin: [{
    ...makeBlendDraft("林小姐", "service-lin-202608", "blend-lin-20260820"),
    clientId: "lin",
    productName: "肩頸舒緩乳霜",
    productType: "乳液",
    volume: 50,
    bodyParts: "肩頸",
    context: "久坐工作後",
    date: "2026-08-20",
    publishedAt: "2026／08／20 18:20",
    bases: [{ id: "base-lin-20260820", name: "無香乳液", amount: 50, unit: "mL", reason: "作為本筆乳霜基底。" }],
    oils: [
      { id: "oil-lin-20260820-1", name: "乳香", amount: 5, unit: "滴", reason: "帶入沉穩木質氣息。" },
      { id: "oil-lin-20260820-2", name: "甜馬鬱蘭", amount: 4, unit: "滴", reason: "補充柔和草本氣息。" },
    ],
    care: {
      ...DEFAULT_CARE,
      ...getProductCareTemplate("乳液"),
      direction: "以溫和木質與草本香氣，陪伴工作後的肩頸按摩。",
      aroma: "柔和木質調，帶有淡淡草本氣息。",
      usageAmount: "每次約一顆珍珠大小",
      usageParts: "肩頸",
    },
  },
  makeLinDemoPublishedBlend("blend-lin-20260818", "2026-08-18", "手部滋潤乳霜", "乳液", 30),
  makeLinDemoPublishedBlend("blend-lin-20260816", "2026-08-16", "日間清新隨身油", "按摩油", 10),
  makeLinDemoPublishedBlend("blend-lin-20260815", "2026-08-15", "腿部舒緩按摩油", "按摩油", 30),
  makeLinDemoPublishedBlend("blend-lin-20260813", "2026-08-13", "晚間安定乳液", "乳液", 30),
  {
    ...makeBlendDraft("林小姐", "service-lin-202608", "blend-lin-20260812"),
    clientId: "lin",
    productName: "晚間沉靜按摩油",
    date: "2026-08-12",
    publishedAt: "2026／08／12 18:20",
    care: {
      ...DEFAULT_CARE,
      direction: "以沉穩木質香氣陪伴晚間放鬆，搭配肩頸與手臂的簡單按摩。",
      aroma: "柔和木質調，帶有清新的柑橘與淡淡草本氣息。",
    },
  }],
  chen: [{
    ...makeBlendDraft("陳小姐", "service-chen-202607", "blend-chen-20260720"),
    clientId: "chen",
    productName: "舒眠放鬆按摩油",
    date: "2026-07-20",
    publishedAt: "2026／07／20 16:42",
    care: {
      ...DEFAULT_CARE,
      direction: "以溫和香氣陪伴睡前的放鬆準備，搭配肩頸與手臂按摩使用。",
      personalReminder: "家中有貓咪，使用時保持空間通風，使用後洗手並妥善收納。",
    },
  }, {
    ...makeBlendDraft("陳小姐", "service-chen-202607", "blend-chen-20260706"),
    clientId: "chen",
    productName: "夜間安定乳液",
    productType: "乳液",
    date: "2026-07-06",
    publishedAt: "2026／07／06 15:10",
    care: { ...DEFAULT_CARE, ...getProductCareTemplate("乳液") },
  }],
  zhang: [{
    ...makeBlendDraft("張小姐", "service-zhang-202607", "blend-zhang-20260705"),
    clientId: "zhang",
    productName: "肩頸舒緩按摩油",
    date: "2026-07-05",
    bodyParts: "肩頸",
    context: "久坐工作後",
    publishedAt: "2026／07／05 11:20",
  }],
};

const INITIAL_FEEDBACKS: FeedbackRecord[] = [
  {
    id: "feedback-lin-20260815",
    serviceId: "service-lin-202608",
    blendRecordId: "blend-lin-20260815",
    clientId: "lin",
    productName: "腿部舒緩按摩油",
    productDate: "2026／08／15",
    productType: "按摩油",
    volume: "30 mL",
    concentration: "2%",
    submittedAt: "2026／08／17 21:05",
    overall: "按摩時延展性很好，但第一次使用後局部出現短暫微熱感。",
    aroma: "香氣濃度稍微偏高，希望下次可以再柔和一些。",
    discomfort: true,
    discomfortDetail: "小腿局部有短暫微熱感，停止使用後逐漸緩解。",
    adjustment: "希望降低使用濃度，並再次確認建議用量。",
    other: "目前已先暫停使用。",
    viewed: true,
    viewer: "陳芳療師",
    viewedAt: "2026／08／18 09:20",
  },
  {
    id: "feedback-lin-20260816",
    serviceId: "service-lin-202608",
    blendRecordId: "blend-lin-20260816",
    clientId: "lin",
    productName: "日間清新隨身油",
    productDate: "2026／08／16",
    productType: "按摩油",
    volume: "10 mL",
    concentration: "2%",
    submittedAt: "2026／08／19 12:30",
    overall: "白天需要轉換心情時使用很方便，少量就能推開。",
    aroma: "清新、不會太甜，濃度可以接受。",
    discomfort: false,
    discomfortDetail: "沒有不舒服。",
    adjustment: "目前不需要調整。",
    other: "會放在工作桌旁邊使用。",
    viewed: true,
    viewer: "陳芳療師",
    viewedAt: "2026／08／19 14:05",
  },
  {
    id: "feedback-lin-20260813",
    serviceId: "service-lin-202608",
    blendRecordId: "blend-lin-20260813",
    clientId: "lin",
    productName: "晚間安定乳液",
    productDate: "2026／08／13",
    productType: "乳液",
    volume: "30 mL",
    concentration: "2%",
    submittedAt: "2026／08／15 21:20",
    overall: "洗澡後使用很順手，乳液的延展性剛好。",
    aroma: "香氣柔和，晚上使用不會覺得太濃。",
    discomfort: false,
    discomfortDetail: "沒有不舒服。",
    adjustment: "希望下一次保留相近的木質感。",
    other: "目前都依照照護書的方式使用。",
    viewed: true,
    viewer: "陳芳療師",
    viewedAt: "2026／08／16 09:10",
  },
  {
    id: "feedback-lin-20260812",
    serviceId: "service-lin-202608",
    blendRecordId: "blend-lin-20260812",
    clientId: "lin",
    productName: "晚間沉靜按摩油",
    productDate: "2026／08／12",
    productType: "按摩油",
    volume: "30 mL",
    concentration: "2%",
    submittedAt: "2026／08／18 21:10",
    overall: "睡前按摩時很好推開，使用後比較容易慢慢放鬆下來。",
    aroma: "喜歡沉穩的木質感，香氣濃度對我來說剛好。",
    discomfort: false,
    discomfortDetail: "沒有不舒服。",
    adjustment: "目前不需要調整，希望保留這種清新、不甜的感覺。",
    other: "使用方式很清楚，最近都在洗澡後使用。",
    viewed: true,
    viewer: "陳芳療師",
    viewedAt: "2026／08／19 09:15",
  },
  {
    id: "feedback-chen-new",
    serviceId: "service-chen-202607",
    blendRecordId: "blend-chen-20260720",
    clientId: "chen",
    productName: "舒眠放鬆按摩油",
    productDate: "2026／07／20",
    productType: "按摩油",
    volume: "30 mL",
    concentration: "2%",
    submittedAt: "今天 08:16",
    overall: "使用方式順手，睡前按摩後比較容易慢下來。",
    aroma: "喜歡木質調，但剛擦上的前幾分鐘覺得稍微濃了一點。",
    discomfort: true,
    discomfortDetail: "第一次使用時手臂有短暫微熱感，約十分鐘後消失，之後暫停使用。",
    adjustment: "希望香氣再淡一點，也想確認是否需要調整用量。",
    other: "家裡有貓，所以都是在房間通風、貓不在旁邊時使用。",
    viewed: false,
  },
  {
    id: "feedback-chen-old",
    serviceId: "service-chen-202607",
    blendRecordId: "blend-chen-20260706",
    clientId: "chen",
    productName: "夜間安定乳液",
    productDate: "2026／07／06",
    productType: "乳液",
    volume: "30 mL",
    concentration: "2%",
    submittedAt: "2026／07／27 21:14",
    overall: "按摩時延展性很好，使用步驟也清楚。",
    aroma: "香氣濃度可以接受，偏好的木質感很明顯。",
    discomfort: false,
    discomfortDetail: "沒有不舒服。",
    adjustment: "目前不需要調整。",
    other: "希望維持晚間使用。",
    viewed: true,
    viewer: "陳芳療師",
    viewedAt: "2026／07／28 09:05",
  },
  {
    id: "feedback-zhang",
    serviceId: "service-zhang-202607",
    blendRecordId: "blend-zhang-20260705",
    clientId: "zhang",
    productName: "肩頸舒緩按摩油",
    productDate: "2026／07／05",
    productType: "按摩油",
    volume: "30 mL",
    concentration: "2%",
    submittedAt: "2026／07／27 18:42",
    overall: "按摩時好推開，日常使用沒有負擔。",
    aroma: "草本與木質氣味都能接受。",
    discomfort: false,
    discomfortDetail: "沒有不舒服。",
    adjustment: "不需要調整。",
    other: "本次使用完成。",
    viewed: true,
    viewer: "陳芳療師",
    viewedAt: "2026／07／28 10:18",
  },
];

const CLIENT_QUESTION_SECTIONS = [
  "基本資料",
  "飲食與生活習慣",
  "肌膚與過敏狀況",
  "睡眠、壓力與情緒",
  "生理狀況與特殊提醒",
  "用藥、治療與手術紀錄",
  "芳香照護需求",
  "療程使用同意",
] as const;

const RETURNING_QUESTION_SECTIONS = [
  "基本與聯絡資料",
  "飲食與生活習慣",
  "肌膚與過敏狀況",
  "生理狀況",
  "用藥、治療與手術紀錄",
  "本次重新填寫",
  "本次使用同意",
] as const;

const LAST_RETURNING_STEP = RETURNING_QUESTION_SECTIONS.length - 1;
const INITIAL_RETURNING_PROGRESS: ReturningQuestionnaireProgress = { step: 0, reviewing: false, editing: false };

const FIRST_QUESTIONNAIRE_LINE_ID_LABEL = "LINE ID（選填）";

const FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS = [
  {
    step: 2, key: "allergy", detail: "allergyDetail",
    title: "是否有已知過敏或曾因產品感到不舒服？",
    options: ["沒有已知過敏", "有，請補充", "其他"],
    detailLabel: "請描述過敏物、產品與當時情況",
    summaryLabel: "過敏狀況", summaryDetail: "過敏補充",
  },
  {
    step: 5, key: "medication", detail: "medicationDetail",
    title: "目前是否有固定用藥？",
    options: ["沒有", "有", "其他"],
    detailLabel: "藥物名稱、使用頻率或其他補充",
    summaryLabel: "固定用藥", summaryDetail: "用藥補充",
  },
  {
    step: 5, key: "treatment", detail: "treatmentDetail",
    title: "目前是否正在接受治療或定期追蹤？",
    options: ["沒有", "有", "其他"],
    detailLabel: "治療、追蹤項目與頻率",
    summaryLabel: "治療或追蹤", summaryDetail: "治療補充",
  },
  {
    step: 5, key: "surgery", detail: "surgeryDetail",
    title: "是否有手術紀錄？",
    options: ["沒有", "有", "其他"],
    detailLabel: "手術時間、部位與目前狀況",
    summaryLabel: "手術紀錄", summaryDetail: "手術補充",
  },
] as const;

type FirstQuestionnaireRequiredQuestion = (typeof FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS)[number];

function hasFirstQuestionnaireDetail(question: FirstQuestionnaireRequiredQuestion, data: QuestionnaireData) {
  return data[question.key] === question.options[1] || data[question.key] === "其他";
}

function firstQuestionnaireIssue(question: FirstQuestionnaireRequiredQuestion, data: QuestionnaireData) {
  if (!question.options.some((option) => option === data[question.key])) return "answer";
  if (hasFirstQuestionnaireDetail(question, data) && !data[question.detail].trim()) return "detail";
  return null;
}

function hasQuestionnaireConsent(data: QuestionnaireData) {
  return data.consentAccuracy && data.consentCare && data.consentPrivacy;
}

function formatQuestionnaireStress(stress: QuestionnaireData["stress"]) {
  return stress == null ? "未填寫" : `${stress}／10`;
}

const INITIAL_CLIENT_PROFILE: ClientProfile = {
  name: "林小姐",
  gender: "女性",
  age: "36 歲",
  occupation: "企劃",
  phone: "09XX-XXX-001",
  email: "lin.demo@example.com",
  lineId: "lin_demo",
};

const INITIAL_QUESTIONNAIRE: QuestionnaireData = {
  name: "林小姐",
  gender: "女性",
  genderOther: "",
  age: "36",
  occupation: "企劃",
  phone: "09XX-XXX-001",
  email: "lin.demo@example.com",
  lineId: "lin_demo",
  diet: "一般飲食",
  lifestyle: ["每天喝咖啡", "每週運動 1–2 次"],
  skin: ["一般膚質"],
  allergy: "沒有已知過敏",
  allergyDetail: "",
  sleep: "偶爾睡不好",
  sleepIssues: ["入睡需要較長時間"],
  sleepOther: "",
  stress: 6,
  emotionNote: "近期工作較忙，晚上思緒比較不容易停下來。",
  physiology: ["肩頸容易緊繃"],
  physiologyOther: "",
  medication: "沒有",
  medicationDetail: "",
  treatment: "沒有",
  treatmentDetail: "",
  surgery: "有",
  surgeryDetail: "2019 年膝部小手術，目前已恢復。",
  careNeeds: ["睡前放鬆", "舒緩工作後的緊繃感"],
  careNeedsOther: "",
  scentPreference: "清新、木質，不要過甜",
  avoidScents: "濃厚花香",
  additionalNote: "希望使用方式簡單，適合晚間洗澡後使用。",
  consentAccuracy: true,
  consentCare: true,
  consentPrivacy: true,
};

const INITIAL_CARRY_FORWARD_MODES: CarryForwardModes = {
  lifestyle: "unchanged",
  skinAllergy: "unchanged",
  physiology: "unchanged",
  medical: "unchanged",
};

function cloneQuestionnaire(data: QuestionnaireData): QuestionnaireData {
  return {
    ...data,
    lifestyle: [...data.lifestyle],
    skin: [...data.skin],
    sleepIssues: [...data.sleepIssues],
    physiology: [...data.physiology],
    careNeeds: [...data.careNeeds],
  };
}

function prepareFirstQuestionnaireSubmission(data: QuestionnaireData): QuestionnaireData {
  const submission = cloneQuestionnaire(data);
  submission.lineId = data.lineId.trim();
  for (const question of FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS) {
    submission[question.detail] = hasFirstQuestionnaireDetail(question, data) ? data[question.detail].trim() : "";
  }
  if (data.gender !== "其他") submission.genderOther = "";
  if (!data.sleepIssues.includes("其他")) submission.sleepOther = "";
  if (!data.physiology.includes("其他")) submission.physiologyOther = "";
  if (!data.careNeeds.includes("其他")) submission.careNeedsOther = "";
  return submission;
}

function withLatestQuestionnaireProfile(data: QuestionnaireData, profile: ClientProfile): QuestionnaireData {
  return {
    ...data,
    name: profile.name,
    gender: profile.gender,
    age: profile.age === "未填寫" ? "" : profile.age.replace(" 歲", ""),
    occupation: profile.occupation,
    phone: profile.phone,
    email: profile.email,
    lineId: profile.lineId,
  };
}

function makeReturningQuestionnaire(previous: QuestionnaireData, profile: ClientProfile): QuestionnaireData {
  return {
    ...withLatestQuestionnaireProfile(cloneQuestionnaire(previous), profile),
    sleep: "",
    sleepIssues: [],
    sleepOther: "",
    stress: null,
    emotionNote: "",
    careNeeds: [],
    careNeedsOther: "",
    scentPreference: "",
    avoidScents: "",
    additionalNote: "",
    consentAccuracy: false,
    consentCare: false,
    consentPrivacy: false,
  };
}

function returningBaseline(data: QuestionnaireData): QuestionnaireData {
  // Older Demo records can represent an affirmative allergy answer as "有".
  return { ...data, allergy: data.allergy === "有" ? "有，請補充" : data.allergy };
}

function resolveReturningQuestionnaire(draft: QuestionnaireData, previous: QuestionnaireData, modes: CarryForwardModes) {
  const lifestyle = modes.lifestyle === "unchanged" ? previous : draft;
  const skin = modes.skinAllergy === "unchanged" ? previous : draft;
  const physiology = modes.physiology === "unchanged" ? previous : draft;
  const medical = modes.medical === "unchanged" ? previous : draft;
  return {
    ...draft,
    diet: lifestyle.diet,
    lifestyle: lifestyle.lifestyle,
    skin: skin.skin,
    allergy: skin.allergy,
    allergyDetail: skin.allergyDetail,
    physiology: physiology.physiology,
    physiologyOther: physiology.physiologyOther,
    medication: medical.medication,
    medicationDetail: medical.medicationDetail,
    treatment: medical.treatment,
    treatmentDetail: medical.treatmentDetail,
    surgery: medical.surgery,
    surgeryDetail: medical.surgeryDetail,
  };
}

function returningQuestionnaireIssue(data: QuestionnaireData, step?: number): ReturningQuestionnaireIssue | undefined {
  for (const question of FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS) {
    const questionStep = question.step === 2 ? 2 : 4;
    if ((step === undefined || step === questionStep) && firstQuestionnaireIssue(question, data)) {
      return { step: questionStep, field: `first-questionnaire-${question.key}` };
    }
  }
  if (step === undefined || step === 5) {
    if (!data.sleep) return { step: 5, field: "update-sleep" };
    if (data.stress === null || !Number.isInteger(data.stress) || data.stress < 1 || data.stress > 10) return { step: 5, field: "update-questionnaire-stress" };
    if (!data.careNeeds.length) return { step: 5, field: "update-care-needs" };
    if (!data.scentPreference.trim()) return { step: 5, field: "update-scent-preference" };
    if (!data.avoidScents.trim()) return { step: 5, field: "update-avoid-scents" };
  }
  if ((step === undefined || step === LAST_RETURNING_STEP) && !hasQuestionnaireConsent(data)) {
    return { step: LAST_RETURNING_STEP, field: "update-consent" };
  }
}

function profileFromClient(client: Client, previous?: QuestionnaireData): ClientProfile {
  return {
    name: client.name,
    gender: previous?.gender || "女性",
    age: previous?.age ? `${previous.age} 歲` : "未填寫",
    occupation: previous?.occupation || "未填寫",
    phone: client.phone,
    email: client.email,
    lineId: client.lineId,
  };
}

function makeFirstQuestionnaire(profile: ClientProfile): QuestionnaireData {
  return {
    ...cloneQuestionnaire(INITIAL_QUESTIONNAIRE),
    name: profile.name,
    gender: profile.gender === "未填寫" ? "" : profile.gender,
    genderOther: "",
    age: profile.age === "未填寫" ? "" : profile.age.replace(" 歲", ""),
    occupation: profile.occupation === "未填寫" ? "" : profile.occupation,
    phone: profile.phone,
    email: profile.email,
    lineId: profile.lineId,
    diet: "",
    lifestyle: [],
    skin: [],
    allergy: "",
    allergyDetail: "",
    sleep: "",
    sleepIssues: [],
    sleepOther: "",
    stress: 5,
    emotionNote: "",
    physiology: [],
    physiologyOther: "",
    medication: "",
    medicationDetail: "",
    treatment: "",
    treatmentDetail: "",
    surgery: "",
    surgeryDetail: "",
    careNeeds: [],
    careNeedsOther: "",
    scentPreference: "",
    avoidScents: "",
    additionalNote: "",
    consentAccuracy: false,
    consentCare: false,
    consentPrivacy: false,
  };
}

function makeHistoricalBlend(
  id: string,
  serviceId: string,
  date: string,
  productName: string,
  productType: string,
  volume: number,
  direction: string,
): PublishedBlend {
  const base = makeBlendDraft("林小姐", serviceId, id);
  return {
    ...base,
    clientId: "lin",
    date,
    productName,
    productType,
    volume,
    publishedAt: `${date.replaceAll("-", "／")} 18:10`,
    care: {
      ...base.care,
      ...getProductCareTemplate(productType),
      direction,
      usageAmount: productType === "乳液" ? "每次約一顆珍珠大小" : "每次取少量使用",
      usageParts: "肩頸、手臂",
    },
  };
}

const MARCH_2026_BLENDS: PublishedBlend[] = [
  makeHistoricalBlend(
    "blend-lin-20260312",
    "service-lin-202603",
    "2026-03-12",
    "晚間舒緩按摩油",
    "按摩油",
    30,
    "以柔和木質香氣陪伴晚間放鬆，搭配肩頸與手臂按摩使用。",
  ),
  makeHistoricalBlend(
    "blend-lin-20260316",
    "service-lin-202603",
    "2026-03-16",
    "日間清新隨身油",
    "按摩油",
    10,
    "以清新木質香氣陪伴白天需要轉換心情的時刻。",
  ),
  makeHistoricalBlend(
    "blend-lin-20260320",
    "service-lin-202603",
    "2026-03-20",
    "肩頸舒緩按摩油",
    "按摩油",
    30,
    "陪伴久坐後的肩頸按摩，依當時發布的方式與用量使用。",
  ),
];

const MARCH_2026_FEEDBACKS: FeedbackRecord[] = [
  {
    id: "feedback-lin-20260312",
    serviceId: "service-lin-202603",
    blendRecordId: "blend-lin-20260312",
    clientId: "lin",
    productName: "晚間舒緩按摩油",
    productDate: "2026／03／12",
    productType: "按摩油",
    volume: "30 mL",
    concentration: "2%",
    submittedAt: "2026／03／18 21:10",
    overall: "睡前按摩時很好推開，也比較容易慢慢放鬆。",
    aroma: "木質氣味溫和，濃度剛好。",
    discomfort: true,
    discomfortDetail: "第一次使用後手背短暫泛紅，約十分鐘後緩解。",
    discomfortSituation: "使用後局部短暫泛紅",
    discomfortArea: "手背",
    discomfortTiming: "使用後約 10 分鐘",
    adjustment: "希望下次調整香氣濃度與使用方式。",
    other: "使用步驟很容易記住。",
    viewed: true,
    viewer: "陳芳療師",
    viewedAt: "2026／03／19 09:20",
  },
  {
    id: "feedback-lin-20260316",
    serviceId: "service-lin-202603",
    blendRecordId: "blend-lin-20260316",
    clientId: "lin",
    productName: "日間清新隨身油",
    productDate: "2026／03／16",
    productType: "按摩油",
    volume: "10 mL",
    concentration: "2%",
    submittedAt: "2026／03／22 18:40",
    overall: "白天需要轉換心情時使用很方便，少量就能推開。",
    aroma: "清新木質感很自然，不會太濃。",
    discomfort: false,
    discomfortDetail: "沒有不舒服。",
    adjustment: "目前沒有需要調整。",
    other: "會放在工作桌旁邊使用。",
    viewed: true,
    viewer: "陳芳療師",
    viewedAt: "2026／03／23 09:10",
  },
];

const ZHANG_PREVIOUS_QUESTIONNAIRE: QuestionnaireData = {
  ...cloneQuestionnaire(INITIAL_QUESTIONNAIRE),
  name: "張小姐",
  age: "41",
  occupation: "行政",
  phone: "09XX-XXX-004",
  email: "zhang.demo@example.com",
  lineId: "zhang_demo",
  lifestyle: ["每天喝咖啡", "作息時間不固定"],
  physiology: ["肩頸容易緊繃"],
  medication: "沒有",
  medicationDetail: "",
  careNeeds: ["舒緩工作後的緊繃感"],
  scentPreference: "草本、木質",
  avoidScents: "甜膩花香",
};

const XU_CURRENT_QUESTIONNAIRE: QuestionnaireData = {
  ...cloneQuestionnaire(INITIAL_QUESTIONNAIRE),
  name: "許小姐",
  age: "38",
  occupation: "專案管理",
  phone: "09XX-XXX-005",
  email: "xu.demo@example.com",
  lineId: "xu_demo",
  allergy: "有",
  allergyDetail: "曾對含濃烈香精的身體乳出現局部泛紅。",
  physiology: ["肩頸容易緊繃", "睡眠偶爾中斷"],
  medication: "有",
  medicationDetail: "甲狀腺藥物，每日依醫囑使用。",
  treatment: "有",
  treatmentDetail: "目前定期回診追蹤。",
  surgery: "有",
  surgeryDetail: "2021 年曾接受膽囊手術，目前已恢復。",
  careNeeds: ["睡前放鬆", "舒緩工作後的緊繃感"],
  scentPreference: "清新木質",
  avoidScents: "甜膩花香、氣味過濃的產品",
  additionalNote: "白天需要長時間使用電腦，希望使用方式不要太複雜。",
};

const INITIAL_QUESTIONNAIRE_SNAPSHOTS: QuestionnaireSnapshot[] = [
  {
    id: "questionnaire-lin-20260312",
    clientId: "lin",
    serviceId: "service-lin-202603",
    submittedAt: "2026／03／12",
    data: cloneQuestionnaire(INITIAL_QUESTIONNAIRE),
  },
  {
    id: "questionnaire-zhang-20260702",
    clientId: "zhang",
    serviceId: "service-zhang-202607",
    submittedAt: "2026／07／02",
    data: cloneQuestionnaire(ZHANG_PREVIOUS_QUESTIONNAIRE),
  },
  {
    id: "questionnaire-xu-20260809",
    clientId: "xu",
    serviceId: "service-xu-202608",
    submittedAt: "2026／08／09",
    data: cloneQuestionnaire(XU_CURRENT_QUESTIONNAIRE),
  },
  {
    id: "questionnaire-lin-20260814",
    clientId: "lin",
    serviceId: INITIAL_ACTIVE_SERVICE_IDS.lin,
    submittedAt: "2026／08／14",
    data: cloneQuestionnaire(INITIAL_QUESTIONNAIRE),
  },
];

function formatTaipeiDate(date: Date) {
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Taipei",
  }).format(date).replaceAll("/", "／");
}

const INITIAL_HISTORICAL_SERVICES: HistoricalService[] = [
  {
    id: "service-lin-202603",
    clientId: "lin",
    monthLabel: "2026 年 3 月",
    startedAt: "2026／03／12",
    completedAt: "2026／03／30",
    status: "已完成",
    summary: "晚間放鬆與肩頸日常照護",
    questionnaire: INITIAL_QUESTIONNAIRE_SNAPSHOTS[0],
    blends: MARCH_2026_BLENDS,
    feedbacks: MARCH_2026_FEEDBACKS,
  },
  {
    id: "service-lin-202512",
    clientId: "lin",
    monthLabel: "2025 年 12 月",
    startedAt: "2025／12／08",
    completedAt: "2025／12／22",
    status: "已完成",
    summary: "冬季手部日常照護",
    questionnaire: {
      id: "questionnaire-lin-20251208",
      clientId: "lin",
      serviceId: "service-lin-202512",
      submittedAt: "2025／12／08",
      data: cloneQuestionnaire(INITIAL_QUESTIONNAIRE),
    },
    blends: [makeHistoricalBlend(
      "blend-lin-20251210",
      "service-lin-202512",
      "2025-12-10",
      "冬季手部滋潤乳液",
      "乳液",
      30,
      "陪伴冬季日常手部保養，依當時發布的用量與方式使用。",
    )],
    feedbacks: [],
  },
  {
    id: "service-zhang-202607",
    clientId: "zhang",
    monthLabel: "2026 年 7 月",
    startedAt: "2026／07／02",
    completedAt: "2026／07／29",
    status: "已完成",
    summary: "久坐後的肩頸日常照護",
    questionnaire: INITIAL_QUESTIONNAIRE_SNAPSHOTS[1],
    blends: (INITIAL_PUBLISHED_BLENDS.zhang ?? []).map((blend) => ({ ...blend, care: { ...blend.care }, bases: blend.bases.map((item) => ({ ...item })), oils: blend.oils.map((item) => ({ ...item })) })),
    feedbacks: INITIAL_FEEDBACKS.filter((feedback) => feedback.clientId === "zhang").map((feedback) => ({ ...feedback })),
  },
];

function formatHistoricalServiceRange(startedAt: string, completedAt: string): string {
  const start = startedAt.replaceAll("／", "/");
  const end = completedAt.replaceAll("／", "/");
  const startParts = start.split("/");
  const endParts = end.split("/");
  if (startParts.length === 3 && endParts.length === 3 && startParts[0] === endParts[0]) {
    return `${start}–${endParts[1]}/${endParts[2]}`;
  }
  return `${start}–${end}`;
}

function makeLegacyHistoricalService(
  client: Client,
  legacyService: DetailData["pastServices"][number],
  snapshots: QuestionnaireSnapshot[],
): HistoricalService {
  const [rawStart, rawEnd] = legacyService.period.replaceAll("／", "/").split("–");
  const startedAt = rawStart.replaceAll("/", "／");
  const endParts = rawEnd.split("/");
  const completedAt = (endParts.length === 2 ? `${rawStart.split("/")[0]}/${rawEnd}` : rawEnd).replaceAll("/", "／");
  const serviceId = `service-${client.id}-${rawStart.replaceAll("/", "")}-legacy`;
  const matchingRecord = CLIENT_DETAILS[client.id]?.records.find((record) =>
    record.type === "調油紀錄" && record.title === legacyService.care,
  );
  const recordDate = matchingRecord?.date.match(/\d{4}[／/]\d{2}[／/]\d{2}/)?.[0]
    .replaceAll("／", "-")
    .replaceAll("/", "-") ?? rawStart.replaceAll("/", "-");
  const productType = legacyService.care.includes("乳霜")
    ? "乳霜"
    : legacyService.care.includes("乳液")
      ? "乳液"
      : "按摩油";
  const blendId = `blend-${serviceId}`;
  const draft = makeBlendDraft(client.name, serviceId, blendId);
  const previousSnapshot = snapshots
    .filter((snapshot) => snapshot.clientId === client.id && snapshot.submittedAt.replaceAll("／", "/") <= rawStart)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];
  const profileSnapshot = snapshots.find((snapshot) => snapshot.clientId === client.id);
  const questionnaireData = previousSnapshot
    ? cloneQuestionnaire(previousSnapshot.data)
    : makeFirstQuestionnaire(profileFromClient(client, profileSnapshot?.data));

  return {
    id: serviceId,
    clientId: client.id,
    monthLabel: `${rawStart.split("/")[0]} 年 ${Number(rawStart.split("/")[1])} 月`,
    startedAt,
    completedAt,
    status: "已完成",
    summary: legacyService.care,
    questionnaire: {
      id: `questionnaire-${serviceId}`,
      clientId: client.id,
      serviceId,
      submittedAt: startedAt,
      data: questionnaireData,
    },
    blends: [{
      ...draft,
      clientId: client.id,
      date: recordDate,
      productName: legacyService.care,
      productType,
      publishedAt: `${recordDate.replaceAll("-", "／")} 18:10`,
      care: {
        ...draft.care,
        ...getProductCareTemplate(productType),
        direction: `依當時發布的方式使用「${legacyService.care}」。`,
      },
    }],
    feedbacks: [],
  };
}

const INITIAL_CLIENT_FEEDBACK: ClientFeedbackForm = {
  overall: "",
  aroma: "",
  discomfort: "",
  discomfortSituation: "",
  discomfortArea: "",
  discomfortTiming: "",
  adjustments: "",
  other: "",
};

function clientFeedbackFormFromRecord(feedback?: FeedbackRecord): ClientFeedbackForm {
  if (!feedback) return { ...INITIAL_CLIENT_FEEDBACK };
  return {
    overall: feedback.overall,
    aroma: feedback.aroma,
    discomfort: feedback.discomfort ? "有" : "沒有",
    discomfortSituation: feedback.discomfortSituation ?? (feedback.discomfort ? feedback.discomfortDetail : ""),
    discomfortArea: feedback.discomfortArea ?? "",
    discomfortTiming: feedback.discomfortTiming ?? "",
    adjustments: feedback.adjustment,
    other: feedback.other,
  };
}

const MATERIAL_CATEGORIES: MaterialCategory[] = [
  "精油",
  "基底／植物油",
  "乳霜／凝膠／其他基質",
  "純露",
  "其他配方原料",
];

const PRODUCT_TYPE_OPTIONS = ["按摩油", "乳霜", "乳液", "薰香", "空間噴霧", "嗅吸棒"];

const EMPTY_MATERIAL_DRAFT: MaterialDraft = {
  name: "",
  category: "精油",
  status: "啟用",
  botanicalName: "",
  englishName: "",
  family: "",
  plantPart: "",
  extraction: "",
  origin: "",
  supplier: "",
  aromaType: "",
  tags: [],
  notes: "",
  productTypes: [],
  unit: "滴",
};

const INITIAL_MATERIALS: MaterialRecord[] = [
  {
    ...EMPTY_MATERIAL_DRAFT,
    id: "material-frankincense",
    name: "乳香",
    category: "精油",
    botanicalName: "Boswellia carterii",
    englishName: "Frankincense",
    family: "橄欖科",
    plantPart: "樹脂",
    extraction: "蒸餾",
    origin: "索馬利亞",
    supplier: "示範供應商 A",
    aromaType: "樹脂、木質",
    tags: ["沉穩", "木質調"],
    productTypes: ["按摩油", "乳霜", "乳液", "薰香"],
    usageHistory: [
      { blendId: "blend-lin-20260820", clientName: "林小姐", productName: "肩頸舒緩乳霜", date: "2026／08／20" },
      { blendId: "blend-lin-20260812", clientName: "林小姐", productName: "晚間沉靜按摩油", date: "2026／08／12" },
    ],
  },
  {
    ...EMPTY_MATERIAL_DRAFT,
    id: "material-bergamot-fcf",
    name: "去光敏佛手柑",
    category: "精油",
    botanicalName: "Citrus bergamia",
    englishName: "Bergamot FCF",
    family: "芸香科",
    plantPart: "果皮",
    extraction: "冷壓後去除光敏成分",
    origin: "義大利",
    supplier: "示範供應商 A",
    aromaType: "柑橘、清新",
    tags: ["清新", "柑橘調"],
    productTypes: ["按摩油", "乳霜", "乳液", "薰香", "空間噴霧"],
    usageHistory: [{ blendId: "blend-lin-20260812", clientName: "林小姐", productName: "晚間沉靜按摩油", date: "2026／08／12" }],
  },
  {
    ...EMPTY_MATERIAL_DRAFT,
    id: "material-lavender",
    name: "高地真正薰衣草",
    category: "精油",
    botanicalName: "Lavandula angustifolia",
    englishName: "True Lavender",
    family: "唇形科",
    plantPart: "花朵與全株",
    extraction: "蒸餾",
    origin: "法國",
    supplier: "示範供應商 B",
    aromaType: "花草、清新",
    tags: ["花草調"],
    productTypes: ["按摩油", "乳霜", "乳液", "薰香", "空間噴霧"],
    usageHistory: [],
  },
  {
    ...EMPTY_MATERIAL_DRAFT,
    id: "material-sweet-almond",
    name: "甜杏仁油",
    category: "基底／植物油",
    botanicalName: "Prunus amygdalus dulcis",
    englishName: "Sweet Almond Oil",
    supplier: "示範供應商 C",
    tags: ["植物油", "按摩基底"],
    productTypes: ["按摩油"],
    unit: "mL",
    usageHistory: [
      { blendId: "blend-lin-20260812", clientName: "林小姐", productName: "晚間沉靜按摩油", date: "2026／08／12" },
      { blendId: "blend-zhang-20260705", clientName: "張小姐", productName: "肩頸舒緩按摩油", date: "2026／07／05" },
    ],
  },
  {
    ...EMPTY_MATERIAL_DRAFT,
    id: "material-unscented-lotion",
    name: "無香乳液",
    category: "乳霜／凝膠／其他基質",
    supplier: "示範供應商 C",
    tags: ["無香", "乳液基底"],
    productTypes: ["乳液", "乳霜"],
    unit: "mL",
    usageHistory: [{ blendId: "blend-lin-20260820", clientName: "林小姐", productName: "肩頸舒緩乳霜", date: "2026／08／20" }],
  },
  {
    ...EMPTY_MATERIAL_DRAFT,
    id: "material-aloe-gel",
    name: "蘆薈保濕凝膠",
    category: "乳霜／凝膠／其他基質",
    supplier: "示範供應商 C",
    tags: ["凝膠基底"],
    productTypes: ["乳霜", "乳液"],
    unit: "mL",
    usageHistory: [],
  },
  {
    ...EMPTY_MATERIAL_DRAFT,
    id: "material-rose-hydrosol",
    name: "大馬士革玫瑰純露",
    category: "純露",
    botanicalName: "Rosa damascena",
    supplier: "示範供應商 D",
    tags: ["花香", "純露"],
    productTypes: ["乳液", "空間噴霧"],
    unit: "mL",
    usageHistory: [],
  },
  {
    ...EMPTY_MATERIAL_DRAFT,
    id: "material-beeswax",
    name: "白蜂蠟",
    category: "其他配方原料",
    supplier: "示範供應商 D",
    tags: ["膏體原料"],
    productTypes: ["乳霜"],
    unit: "g",
    usageHistory: [],
  },
];

const NAV_ITEMS = [
  { id: "home" as const, label: "首頁", Icon: House },
  { id: "clients" as const, label: "個案", Icon: UserRound },
  { id: "feedbacks" as const, label: "使用回饋", Icon: MessageSquareText },
  { id: "materials" as const, label: "原料庫", Icon: FlaskConical },
];

const BLEND_SECTION_NAV = [
  { id: "blend-summary", label: "配方概要" },
  { id: "blend-materials", label: "基底與原料" },
  { id: "blend-care", label: "芳香照護內容" },
  { id: "blend-publish", label: "預覽與發佈" },
] as const;

function StatusPill({ status }: { status: ClientStatus }) {
  const tone =
    status === "已完成"
      ? "neutral"
      : status === "使用與回饋中"
        ? "green"
        : status === "問卷待確認" || status === "待建立配方"
          ? "amber"
          : "soft";
  const marker = status === "已完成" ? "✓" : "●";
  return <span className={`status-text status-${tone}`}><span aria-hidden="true">{marker}</span>{status}</span>;
}

function Chevron() {
  return <span aria-hidden="true" className="chevron">›</span>;
}

function DemoRoleSwitch({ role, onSwitch }: { role: DemoRole; onSwitch: (role: DemoRole) => void }) {
  return (
    <div className="demo-role-control" aria-label="Demo 角色切換">
      <span className="demo-role-label"><span className="demo-dot" />DEMO</span>
      <div className="demo-role-segments" role="group" aria-label="選擇 Demo 角色">
        <button className={role === "therapist" ? "active" : ""} aria-pressed={role === "therapist"} onClick={() => onSwitch("therapist")}>芳療師</button>
        <button className={role === "client" ? "active" : ""} aria-pressed={role === "client"} onClick={() => onSwitch("client")}>個案</button>
      </div>
    </div>
  );
}

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [demoRole, setDemoRole] = useState<DemoRole>("therapist");
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [activeClientId, setActiveClientId] = useState("lin");
  const [demoClientId, setDemoClientId] = useState("lin");
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState<"全部" | "服務中" | "已完成">("全部");
  const [serviceStarts, setServiceStarts] = useState<Record<string, string>>(INITIAL_SERVICE_STARTS);
  const [activeServiceIds, setActiveServiceIds] = useState<Record<string, string>>(INITIAL_ACTIVE_SERVICE_IDS);
  const [internalNotes, setInternalNotes] = useState<Record<string, InternalNote[]>>(INITIAL_NOTES);
  const [freshServiceIds, setFreshServiceIds] = useState<string[]>([]);
  const [blendDrafts, setBlendDrafts] = useState<Record<string, BlendDraft>>(INITIAL_BLEND_DRAFTS);
  const [draftBlendClientIds, setDraftBlendClientIds] = useState<string[]>([]);
  const [publishedBlends, setPublishedBlends] = useState<Record<string, PublishedBlend[]>>(INITIAL_PUBLISHED_BLENDS);
  const [activePublishedBlendId, setActivePublishedBlendId] = useState("blend-lin-20260820");
  const [blendReadOnly, setBlendReadOnly] = useState(false);
  const [blendBackView, setBlendBackView] = useState<View>("detail");
  const [physiologyBackView, setPhysiologyBackView] = useState<View>("detail");
  const [feedbacks, setFeedbacks] = useState<FeedbackRecord[]>(INITIAL_FEEDBACKS);
  const [activeFeedbackId, setActiveFeedbackId] = useState("feedback-chen-new");
  const [feedbackBackView, setFeedbackBackView] = useState<View>("feedbacks");
  const [feedbackNotes, setFeedbackNotes] = useState<Record<string, InternalNote[]>>({
    "feedback-chen-old": [{
      id: "feedback-chen-old-note-1",
      content: "已確認使用方式，暫不調整配方。",
      time: "2026／07／28 09:12",
    }],
  });
  const [feedbackTab, setFeedbackTab] = useState<"尚未查看" | "已查看">("尚未查看");
  const [feedbackQuery, setFeedbackQuery] = useState("");
  const [clientLoggedIn, setClientLoggedIn] = useState(false);
  const [clientQuestionnaireStarted, setClientQuestionnaireStarted] = useState(true);
  const [clientQuestionnaireSubmitted, setClientQuestionnaireSubmitted] = useState(true);
  const [clientQuestionnaireStep, setClientQuestionnaireStep] = useState(0);
  const [clientQuestionnaireReviewing, setClientQuestionnaireReviewing] = useState(false);
  const [clientQuestionnaireEditingStep, setClientQuestionnaireEditingStep] = useState<number | null>(null);
  const [clientQuestionnaire, setClientQuestionnaire] = useState<QuestionnaireData>(INITIAL_QUESTIONNAIRE);
  const [questionnaireSnapshots, setQuestionnaireSnapshots] = useState<QuestionnaireSnapshot[]>(INITIAL_QUESTIONNAIRE_SNAPSHOTS);
  const [historicalServices, setHistoricalServices] = useState<HistoricalService[]>(INITIAL_HISTORICAL_SERVICES);
  const [activeAdminHistoryServiceId, setActiveAdminHistoryServiceId] = useState<string | null>(null);
  const [activeHistoryServiceId, setActiveHistoryServiceId] = useState("service-lin-202603");
  const [activeHistoryBlendId, setActiveHistoryBlendId] = useState<string | null>(null);
  const [clientPhysiologyUpdateRequired, setClientPhysiologyUpdateRequired] = useState(false);
  const [clientUpdateStarted, setClientUpdateStarted] = useState(false);
  const [clientUpdateProgress, setClientUpdateProgress] = useState(INITIAL_RETURNING_PROGRESS);
  const [clientUpdateDraft, setClientUpdateDraft] = useState<QuestionnaireData>(() => makeReturningQuestionnaire(INITIAL_QUESTIONNAIRE, INITIAL_CLIENT_PROFILE));
  const [clientCarryForwardModes, setClientCarryForwardModes] = useState<CarryForwardModes>(INITIAL_CARRY_FORWARD_MODES);
  const submittedUpdateService = useRef<string | null>(null);
  const [clientCareViewed, setClientCareViewed] = useState(false);
  const [clientCareTab, setClientCareTab] = useState<ClientCareTab>("care-book");
  const [clientPastCareBlendId, setClientPastCareBlendId] = useState<string | null>(null);
  const [clientFeedbackBlendId, setClientFeedbackBlendId] = useState("blend-lin-20260820");
  const [clientFeedbackDrafts, setClientFeedbackDrafts] = useState<Record<string, ClientFeedbackForm>>({});
  const [clientProfile, setClientProfile] = useState<ClientProfile>(INITIAL_CLIENT_PROFILE);
  const [clientProfileDraft, setClientProfileDraft] = useState<ClientProfile>(INITIAL_CLIENT_PROFILE);
  const [clientProfileEditing, setClientProfileEditing] = useState(false);
  const [clientProfileChanges, setClientProfileChanges] = useState<ProfileChange[]>([]);
  const [profileUpdateClientId, setProfileUpdateClientId] = useState("zhang");
  const [materials, setMaterials] = useState<MaterialRecord[]>(INITIAL_MATERIALS);
  const [activeMaterialId, setActiveMaterialId] = useState("material-frankincense");

  const activeClient =
    clients.find((client) => client.id === activeClientId) ?? clients[0];
  const adminHistoricalServices = useMemo(() => {
    const legacyServices = clients.flatMap((client) => {
      const existingRanges = new Set(
        historicalServices
          .filter((service) => service.clientId === client.id)
          .map((service) => formatHistoricalServiceRange(service.startedAt, service.completedAt)),
      );
      return (CLIENT_DETAILS[client.id]?.pastServices ?? [])
        .filter((service) => !existingRanges.has(service.period.replaceAll("／", "/")))
        .map((service) => makeLegacyHistoricalService(client, service, questionnaireSnapshots));
    });
    return [...historicalServices, ...legacyServices];
  }, [clients, historicalServices, questionnaireSnapshots]);
  const activeAdminHistoryService = adminHistoricalServices.find((service) =>
    service.id === activeAdminHistoryServiceId && service.clientId === activeClient.id,
  );
  const activeFeedback = (feedbackBackView === "historical-service"
    ? activeAdminHistoryService?.feedbacks.find((feedback) => feedback.id === activeFeedbackId)
    : undefined) ?? feedbacks.find((feedback) => feedback.id === activeFeedbackId);
  const activeClientServiceId = activeServiceIds[activeClient.id];
  const activeClientPublishedBlends = (publishedBlends[activeClient.id] ?? [])
    .filter((blend) => blend.serviceId === activeClientServiceId);
  const activePublishedBlend = (blendBackView === "historical-service"
    ? activeAdminHistoryService?.blends.find((blend) => blend.id === activePublishedBlendId)
    : undefined) ?? (publishedBlends[activeClient.id] ?? [])
    .find((blend) => blend.id === activePublishedBlendId) ?? activeClientPublishedBlends[0];
  const activeClientFeedbacks = feedbacks
    .filter((feedback) => feedback.clientId === activeClient.id && feedback.serviceId === activeClientServiceId);
  const activeClientQuestionnaireSnapshot = questionnaireSnapshots.find((snapshot) =>
    snapshot.clientId === activeClient.id && snapshot.serviceId === activeClientServiceId,
  );
  const activeClientPreviousQuestionnaireSnapshot = questionnaireSnapshots
    .filter((snapshot) => snapshot.clientId === activeClient.id && snapshot.serviceId !== activeClientServiceId && snapshot.submittedAt)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];
  const activeClientHistoricalServices = adminHistoricalServices
    .filter((service) => service.clientId === activeClient.id)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const demoClient = clients.find((client) => client.id === demoClientId) ?? clients[0];
  const demoClientServiceId = activeServiceIds[demoClient.id];
  const demoClientQuestionnaireSnapshot = questionnaireSnapshots.find((snapshot) =>
    snapshot.clientId === demoClient.id && snapshot.serviceId === demoClientServiceId,
  );
  const demoClientBlends = (publishedBlends[demoClient.id] ?? [])
    .filter((blend) => blend.serviceId === demoClientServiceId);
  const demoClientBlend = demoClientBlends[0];
  const demoClientFeedbacks = feedbacks
    .filter((feedback) => feedback.clientId === demoClient.id && feedback.serviceId === demoClientServiceId);
  const demoClientLatestFeedback = demoClientBlend
    ? demoClientFeedbacks.find((feedback) => feedback.blendRecordId === demoClientBlend.id)
    : undefined;
  const clientFeedbackBlend = demoClientBlends.find((blend) => blend.id === clientFeedbackBlendId) ?? demoClientBlend;
  const clientFeedbackRecord = clientFeedbackBlend
    ? demoClientFeedbacks.find((feedback) => feedback.blendRecordId === clientFeedbackBlend.id)
    : undefined;
  const clientFeedbackForm = clientFeedbackRecord
    ? clientFeedbackFormFromRecord(clientFeedbackRecord)
    : clientFeedbackDrafts[clientFeedbackBlend?.id ?? ""] ?? { ...INITIAL_CLIENT_FEEDBACK };
  const clientLatestFeedbackForm = demoClientLatestFeedback
    ? clientFeedbackFormFromRecord(demoClientLatestFeedback)
    : clientFeedbackDrafts[demoClientBlend?.id ?? ""] ?? { ...INITIAL_CLIENT_FEEDBACK };
  const clientPastCareBlend = demoClientBlends.find((blend) => blend.id === clientPastCareBlendId);
  const demoClientHistoricalServices = historicalServices
    .filter((service) => service.clientId === demoClient.id)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const activeHistoryService = demoClientHistoricalServices.find((service) => service.id === activeHistoryServiceId) ?? demoClientHistoricalServices[0];
  const latestQuestionnaireSnapshot = questionnaireSnapshots
    .filter((snapshot) => snapshot.clientId === demoClient.id && snapshot.serviceId !== demoClientServiceId && snapshot.submittedAt)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];
  const activeMaterial = materials.find((material) => material.id === activeMaterialId);

  useEffect(() => {
    if (!clientPhysiologyUpdateRequired || !clientUpdateStarted) return;
    // The Demo keeps its active service and draft in memory, even when navigating within the app.
    function warnBeforeExit(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warnBeforeExit);
    return () => window.removeEventListener("beforeunload", warnBeforeExit);
  }, [clientPhysiologyUpdateRequired, clientUpdateStarted]);

  const filteredClients = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return clients.filter((client) => {
      const matchesSegment =
        segment === "全部" ||
        (segment === "服務中" && client.status !== "已完成") ||
        (segment === "已完成" && client.status === "已完成");
      const haystack = [
        client.name,
        client.preferredName,
        client.phone,
        client.email,
        client.lineId,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesSegment && (!normalizedQuery || haystack.includes(normalizedQuery));
    });
  }, [clients, query, segment]);

  function navigate(nextView: View) {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function switchRole(nextRole: DemoRole) {
    setDemoRole(nextRole);
    if (nextRole === "client") {
      setActiveClientId(demoClient.id);
      navigate(clientLoggedIn ? "client-home" : "client-login");
    } else {
      navigate("home");
    }
  }

  function loginDemoClient() {
    setClientLoggedIn(true);
    setActiveClientId(demoClient.id);
    navigate("client-home");
  }

  function startOrContinueQuestionnaire() {
    if (clientQuestionnaireSubmitted) return;
    setClientQuestionnaireStarted(true);
    setClientQuestionnaireReviewing(false);
    setClientQuestionnaireEditingStep(null);
    navigate("client-physiology");
  }

  function updateQuestionnaire<K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) {
    setClientQuestionnaireStarted(true);
    setClientQuestionnaire((current) => ({ ...current, [key]: value }));
  }

  function submitClientQuestionnaire() {
    if (clientQuestionnaireSubmitted || !hasQuestionnaireConsent(clientQuestionnaire)
      || FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS.some((question) => firstQuestionnaireIssue(question, clientQuestionnaire))) return;

    const submittedData = prepareFirstQuestionnaireSubmission(clientQuestionnaire);
    const now = new Date();
    const snapshot: QuestionnaireSnapshot = {
      id: `questionnaire-${demoClient.id}-${now.getTime()}`,
      clientId: demoClient.id,
      serviceId: demoClientServiceId,
      submittedAt: formatTaipeiDate(now),
      data: submittedData,
    };
    setQuestionnaireSnapshots((current) => [snapshot, ...current]);
    const nextProfile: ClientProfile = {
      ...clientProfile,
      name: clientQuestionnaire.name || clientProfile.name,
      gender: clientQuestionnaire.gender || clientProfile.gender,
      age: clientQuestionnaire.age ? `${clientQuestionnaire.age} 歲` : clientProfile.age,
      occupation: clientQuestionnaire.occupation || clientProfile.occupation,
      phone: clientQuestionnaire.phone,
      email: clientQuestionnaire.email,
      lineId: submittedData.lineId,
    };
    if (demoClient.lineId !== nextProfile.lineId) {
      const changedTime = now.toLocaleTimeString("zh-TW", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
      recordClientProfileChanges([{
        field: "LINE ID",
        before: demoClient.lineId || "未填寫",
        after: nextProfile.lineId || "未填寫",
        changedAt: `${snapshot.submittedAt} ${changedTime}`,
      }]);
    }
    setClientProfile(nextProfile);
    setClientProfileDraft(nextProfile);
    setClientQuestionnaire(submittedData);
    setClientQuestionnaireSubmitted(true);
    setClientQuestionnaireReviewing(false);
    setClientQuestionnaireEditingStep(null);
    updateClientStatus(demoClient.id, "問卷待確認");
    setClients((current) => current.map((client) => client.id === demoClient.id ? {
      ...client,
      name: nextProfile.name,
      phone: nextProfile.phone,
      email: nextProfile.email,
      lineId: nextProfile.lineId,
      lastUpdated: "剛剛",
    } : client));
    navigate("client-home");
  }

  function updateClientUpdateDraft<K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) {
    setClientUpdateDraft((current) => ({ ...current, [key]: value }));
  }

  function updateClientCarryForwardMode(section: CarryForwardSection, mode: "unchanged" | "edit") {
    setClientCarryForwardModes((current) => ({ ...current, [section]: mode }));
  }

  function startClientPhysiologyUpdate() {
    setClientUpdateStarted(true);
  }

  function submitClientPhysiologyUpdate() {
    if (!clientPhysiologyUpdateRequired || !clientUpdateProgress.reviewing
      || !demoClientServiceId || demoClient.status !== "等待填寫生理概況"
      || demoClientQuestionnaireSnapshot || submittedUpdateService.current === demoClientServiceId) return;
    const answers = resolveReturningQuestionnaire(clientUpdateDraft, clientQuestionnaire, clientCarryForwardModes);
    if (returningQuestionnaireIssue(answers)) return;

    const snapshotData = prepareFirstQuestionnaireSubmission(withLatestQuestionnaireProfile(answers, clientProfile));
    const now = new Date();
    const snapshot: QuestionnaireSnapshot = {
      id: `questionnaire-${demoClient.id}-${now.getTime()}`,
      clientId: demoClient.id,
      serviceId: demoClientServiceId,
      submittedAt: formatTaipeiDate(now),
      data: snapshotData,
    };
    submittedUpdateService.current = demoClientServiceId;
    setQuestionnaireSnapshots((current) => current.some((record) => record.clientId === snapshot.clientId && record.serviceId === snapshot.serviceId)
      ? current
      : [snapshot, ...current]);
    setClientQuestionnaire(snapshotData);
    setClientQuestionnaireStarted(true);
    setClientQuestionnaireSubmitted(true);
    setClientPhysiologyUpdateRequired(false);
    setClientUpdateStarted(false);
    setClientUpdateProgress(INITIAL_RETURNING_PROGRESS);
    setClientCarryForwardModes(INITIAL_CARRY_FORWARD_MODES);
    updateClientStatus(demoClient.id, "問卷待確認");
    navigate("client-home");
  }

  function openClientHistoryService(serviceId: string) {
    setActiveHistoryServiceId(serviceId);
    setActiveHistoryBlendId(null);
    navigate("client-history-detail");
  }

  function openClientCare(tab: ClientCareTab = "care-book") {
    setClientPastCareBlendId(null);
    setClientCareTab(tab);
    if (tab === "care-book" && demoClientBlend) setClientCareViewed(true);
    navigate("client-care");
  }

  function selectClientCareTab(tab: ClientCareTab) {
    setClientCareTab(tab);
    if (tab === "care-book" && demoClientBlend) setClientCareViewed(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openClientPastCare(blendId: string) {
    setClientPastCareBlendId(blendId);
    navigate("client-care");
  }

  function openClientFeedback(blendId?: string) {
    const targetBlendId = blendId ?? demoClientBlend?.id;
    if (!targetBlendId) return;
    setClientFeedbackBlendId(targetBlendId);
    setClientCareTab("feedback");
    navigate("client-feedback");
  }

  function submitClientFeedback() {
    if (!clientFeedbackBlend || clientFeedbackRecord || demoClient.status === "已完成") return;
    const discomfortDetail = clientFeedbackForm.discomfort === "沒有"
      ? "沒有不舒服。"
      : [
          clientFeedbackForm.discomfortSituation && `情況：${clientFeedbackForm.discomfortSituation}`,
          clientFeedbackForm.discomfortArea && `部位：${clientFeedbackForm.discomfortArea}`,
          clientFeedbackForm.discomfortTiming && `時間：${clientFeedbackForm.discomfortTiming}`,
        ].filter(Boolean).join("；");
    const feedback: FeedbackRecord = {
      id: `feedback-${demoClient.id}-${Date.now()}`,
      serviceId: clientFeedbackBlend.serviceId,
      blendRecordId: clientFeedbackBlend.id,
      clientId: demoClient.id,
      productName: clientFeedbackBlend.productName,
      productDate: clientFeedbackBlend.date.replaceAll("-", "／"),
      productType: clientFeedbackBlend.productType,
      volume: `${clientFeedbackBlend.volume} mL`,
      concentration: `${clientFeedbackBlend.concentration}%`,
      submittedAt: "剛剛",
      overall: clientFeedbackForm.overall,
      aroma: clientFeedbackForm.aroma,
      discomfort: clientFeedbackForm.discomfort === "有",
      discomfortDetail,
      discomfortSituation: clientFeedbackForm.discomfortSituation,
      discomfortArea: clientFeedbackForm.discomfortArea,
      discomfortTiming: clientFeedbackForm.discomfortTiming,
      adjustment: clientFeedbackForm.adjustments,
      other: clientFeedbackForm.other || "無",
      viewed: false,
    };
    setFeedbacks((current) => [feedback, ...current]);
    setClients((current) => current.map((client) => client.id === demoClient.id ? { ...client, lastUpdated: "剛剛" } : client));
    if (clientFeedbackBlend.id === demoClientBlend?.id) {
      setClientCareTab("feedback");
      navigate("client-care");
    }
  }

  function updateClientFeedbackDraft(form: ClientFeedbackForm) {
    if (!clientFeedbackBlend || clientFeedbackRecord) return;
    setClientFeedbackDrafts((current) => ({ ...current, [clientFeedbackBlend.id]: form }));
  }

  function beginClientProfileEdit() {
    setClientProfileDraft(clientProfile);
    setClientProfileEditing(true);
  }

  function recordClientProfileChanges(changes: ProfileChange[]) {
    setClientProfileChanges((current) => [...changes, ...current]);
    setInternalNotes((current) => ({
      ...current,
      [demoClient.id]: [{
        id: `${demoClient.id}-profile-${Date.now()}`,
        content: `個案資料更新：${changes.map((change) => `${change.field}「${change.before}」→「${change.after}」`).join("；")}`,
        time: "剛剛・系統提醒",
      }, ...(current[demoClient.id] ?? [])],
    }));
    setProfileUpdateClientId(demoClient.id);
  }

  function saveClientProfile() {
    const nextProfile = { ...clientProfileDraft, lineId: clientProfileDraft.lineId.trim() };
    const now = new Date();
    const changedTime = now.toLocaleTimeString("zh-TW", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const labels: Record<"name" | "phone" | "email" | "lineId", string> = {
      name: "姓名",
      phone: "電話",
      email: "Email",
      lineId: "LINE ID",
    };
    const keys = Object.keys(labels) as Array<keyof typeof labels>;
    const changes = keys
      .filter((key) => clientProfile[key] !== nextProfile[key])
      .map((key) => ({
        field: labels[key],
        before: clientProfile[key] || "未填寫",
        after: nextProfile[key] || "未填寫",
        changedAt: `${formatTaipeiDate(now)} ${changedTime}`,
      }));
    if (changes.length === 0) {
      setClientProfileEditing(false);
      return;
    }
    recordClientProfileChanges(changes);
    setClientProfile(nextProfile);
    setClients((current) => current.map((client) => client.id === demoClient.id ? {
      ...client,
      name: nextProfile.name,
      phone: nextProfile.phone,
      email: nextProfile.email,
      lineId: nextProfile.lineId,
      lastUpdated: "剛剛",
    } : client));
    setClientProfileEditing(false);
  }

  function openClient(clientId: string) {
    setActiveClientId(clientId);
    navigate("detail");
  }

  function openPhysiology(clientId: string) {
    setActiveClientId(clientId);
    setPhysiologyBackView("detail");
    navigate("physiology");
  }

  function openAdminHistoricalService(serviceId: string) {
    const service = adminHistoricalServices.find((item) => item.id === serviceId);
    if (!service) return;
    setActiveClientId(service.clientId);
    setActiveAdminHistoryServiceId(service.id);
    navigate("historical-service");
  }

  function openHistoricalPhysiology() {
    if (!activeAdminHistoryService) return;
    setPhysiologyBackView("historical-service");
    navigate("physiology");
  }

  function openHistoricalFeedback(feedbackId: string) {
    const feedback = activeAdminHistoryService?.feedbacks.find((item) => item.id === feedbackId);
    if (!feedback) return;
    setActiveFeedbackId(feedback.id);
    setFeedbackBackView("historical-service");
    navigate("feedback-detail");
  }

  function openBlend(clientId: string, readOnly = false, backView: View = "detail", publishedBlendId?: string) {
    const client = clients.find((item) => item.id === clientId);
    if (!client) return;
    setActiveClientId(clientId);
    setBlendReadOnly(readOnly);
    setBlendBackView(backView);
    if (readOnly) {
      const latest = (publishedBlends[clientId] ?? []).find((blend) => blend.serviceId === activeServiceIds[clientId]);
      setActivePublishedBlendId(publishedBlendId ?? latest?.id ?? "");
    }
    if (!readOnly) {
      setBlendDrafts((current) =>
        current[clientId] ? current : { ...current, [clientId]: makeBlendDraft(client.name, activeServiceIds[clientId]) },
      );
      setDraftBlendClientIds((current) =>
        current.includes(clientId) ? current : [...current, clientId],
      );
    }
    navigate("blend");
  }

  function createAdditionalBlend(clientId: string) {
    const client = clients.find((item) => item.id === clientId);
    if (!client || client.status !== "使用與回饋中") return;
    if (draftBlendClientIds.includes(clientId)) {
      openBlend(clientId);
      return;
    }
    setBlendDrafts((current) => ({ ...current, [clientId]: makeBlankBlendDraft(activeServiceIds[clientId]) }));
    setDraftBlendClientIds((current) => [...current, clientId]);
    setActiveClientId(clientId);
    setBlendReadOnly(false);
    setBlendBackView("detail");
    navigate("blend");
  }

  function deleteAdditionalBlendDraft(clientId: string) {
    const serviceId = activeServiceIds[clientId];
    const latestPublishedBlend = (publishedBlends[clientId] ?? [])
      .find((blend) => blend.serviceId === serviceId);
    if (!draftBlendClientIds.includes(clientId)) return;

    setBlendDrafts((current) => {
      const next = { ...current };
      delete next[clientId];
      return next;
    });
    setDraftBlendClientIds((current) => current.filter((id) => id !== clientId));
    setBlendReadOnly(false);
    setBlendBackView("detail");
    setActivePublishedBlendId(latestPublishedBlend?.id ?? "");
    if (!latestPublishedBlend) updateClientStatus(clientId, "待建立配方");
    navigate("detail");
  }

  function openFeedback(feedbackId: string, backView: View = view) {
    const feedback = feedbacks.find((item) => item.id === feedbackId);
    if (!feedback) return;
    setActiveFeedbackId(feedbackId);
    setActiveClientId(feedback.clientId);
    setFeedbackBackView(backView);
    navigate("feedback-detail");
  }

  function openFeedbackForClient(clientId: string, backView: View = "detail") {
    const serviceId = activeServiceIds[clientId];
    const feedback = feedbacks.find((item) => item.clientId === clientId && item.serviceId === serviceId && !item.viewed)
      ?? feedbacks.find((item) => item.clientId === clientId && item.serviceId === serviceId);
    if (feedback) openFeedback(feedback.id, backView);
    else {
      setFeedbackTab("尚未查看");
      setFeedbackQuery(clients.find((item) => item.id === clientId)?.name ?? "");
      navigate("feedbacks");
    }
  }

  function updateClientStatus(clientId: string, status: ClientStatus, serviceStart?: string) {
    setClients((current) =>
      current.map((client) =>
        client.id === clientId
          ? { ...client, status, lastUpdated: "剛剛", recentService: serviceStart?.slice(0, 7) ?? client.recentService }
          : client,
      ),
    );
  }

  function completeCurrentService(clientId: string) {
    const serviceId = activeServiceIds[clientId];
    const serviceBlends = (publishedBlends[clientId] ?? [])
      .filter((blend) => blend.serviceId === serviceId)
      .map((blend) => ({
        ...blend,
        care: { ...blend.care },
        bases: blend.bases.map((item) => ({ ...item })),
        oils: blend.oils.map((item) => ({ ...item })),
      }));
    const serviceFeedbacks = feedbacks
      .filter((feedback) => feedback.clientId === clientId && feedback.serviceId === serviceId)
      .map((feedback) => ({ ...feedback }));

    if (serviceBlends.length > 0) {
      const startedAt = serviceStarts[clientId];
      const storedQuestionnaire = questionnaireSnapshots.find((snapshot) => snapshot.clientId === clientId && snapshot.serviceId === serviceId);
      const clientForArchive = clients.find((client) => client.id === clientId) ?? demoClient;
      const fallbackProfile = profileFromClient(clientForArchive);
      const questionnaireSnapshot: QuestionnaireSnapshot = {
        id: storedQuestionnaire?.id ?? `questionnaire-${clientId}-${serviceId}`,
        clientId,
        serviceId,
        submittedAt: storedQuestionnaire?.submittedAt ?? "",
        data: cloneQuestionnaire(storedQuestionnaire?.data ?? (clientId === demoClient.id ? clientQuestionnaire : makeFirstQuestionnaire(fallbackProfile))),
      };
      const monthParts = startedAt.match(/(\d{4})／(\d{2})/);
      const monthLabel = monthParts ? `${monthParts[1]} 年 ${Number(monthParts[2])} 月` : "本次服務";
      const archive: HistoricalService = {
        id: serviceId,
        clientId,
        monthLabel,
        startedAt,
        completedAt: formatTaipeiDate(new Date()),
        status: "已完成",
        summary: serviceBlends[0]?.care.direction || "個人芳香照護",
        questionnaire: questionnaireSnapshot,
        blends: serviceBlends,
        feedbacks: serviceFeedbacks,
      };
      setHistoricalServices((current) => current.some((service) => service.id === serviceId)
        ? current
        : [archive, ...current]);
      if (clientId === demoClient.id) setActiveHistoryServiceId(serviceId);
    }

    updateClientStatus(clientId, "已完成");
  }

  function canReplaceDemoQuestionnaire() {
    return !clientPhysiologyUpdateRequired || !clientUpdateStarted
      || window.confirm("目前的生理概況尚未送出。切換 Demo 個案會清除這份草稿。要繼續嗎？");
  }

  function startNewService(clientId: string, startedAt = formatTaipeiDate(new Date())) {
    const client = clients.find((item) => item.id === clientId);
    if (!client || client.status !== "已完成" || !canReplaceDemoQuestionnaire()) return false;
    const previousSnapshot = questionnaireSnapshots
      .filter((snapshot) => snapshot.clientId === clientId && snapshot.submittedAt)
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];
    const previousQuestionnaire = returningBaseline(previousSnapshot?.data ?? makeFirstQuestionnaire(profileFromClient(client)));
    const nextProfile = profileFromClient(client, previousQuestionnaire);
    const nextServiceId = `service-${clientId}-${Date.now()}`;
    updateClientStatus(clientId, "等待填寫生理概況", startedAt);
    setServiceStarts((current) => ({ ...current, [clientId]: startedAt }));
    setActiveServiceIds((current) => ({ ...current, [clientId]: nextServiceId }));
    setDraftBlendClientIds((current) => current.filter((id) => id !== clientId));
    setBlendDrafts((current) => {
      const next = { ...current };
      delete next[clientId];
      return next;
    });
    setFreshServiceIds((current) =>
      current.includes(clientId) ? current : [...current, clientId],
    );
    setDemoClientId(clientId);
    setClientLoggedIn(true);
    setClientProfile(nextProfile);
    setClientProfileDraft(nextProfile);
    setClientProfileEditing(false);
    setClientProfileChanges([]);
    setClientQuestionnaire(previousQuestionnaire);
    setClientQuestionnaireStarted(false);
    setClientQuestionnaireSubmitted(false);
    setClientQuestionnaireStep(0);
    setClientQuestionnaireReviewing(false);
    setClientPhysiologyUpdateRequired(true);
    setClientUpdateStarted(false);
    setClientUpdateProgress(INITIAL_RETURNING_PROGRESS);
    setClientUpdateDraft(makeReturningQuestionnaire(previousQuestionnaire, nextProfile));
    setClientCarryForwardModes(INITIAL_CARRY_FORWARD_MODES);
    setClientCareViewed(false);
    setClientPastCareBlendId(null);
    setClientFeedbackBlendId("");
    setClientFeedbackDrafts({});
    return true;
  }

  function createClient(client: Client, note?: string, serviceStart?: string) {
    if (!canReplaceDemoQuestionnaire()) return false;
    const profile = { ...profileFromClient(client), gender: "未填寫" };
    const questionnaire = { ...makeFirstQuestionnaire(profile), stress: null };
    setClients((current) => [client, ...current]);
    setActiveClientId(client.id);
    setDemoClientId(client.id);
    setServiceStarts((current) => ({
      ...current,
      [client.id]: serviceStart?.replaceAll("-", "／") || "2026／08／12",
    }));
    setActiveServiceIds((current) => ({ ...current, [client.id]: `service-${client.id}-${Date.now()}` }));
    setFreshServiceIds((current) => [...current, client.id]);
    setClientLoggedIn(false);
    setClientProfile(profile);
    setClientProfileDraft(profile);
    setClientProfileEditing(false);
    setClientProfileChanges([]);
    setClientQuestionnaire(questionnaire);
    setClientQuestionnaireStarted(false);
    setClientQuestionnaireSubmitted(false);
    setClientQuestionnaireStep(0);
    setClientQuestionnaireReviewing(false);
    setClientQuestionnaireEditingStep(null);
    setClientPhysiologyUpdateRequired(false);
    setClientUpdateStarted(false);
    setClientCareViewed(false);
    setClientPastCareBlendId(null);
    setClientFeedbackBlendId("");
    setClientFeedbackDrafts({});
    if (note?.trim()) {
      setInternalNotes((current) => ({
        ...current,
        [client.id]: [{ id: `${client.id}-initial-note`, content: note.trim(), time: "剛剛" }],
      }));
    }
    return true;
  }

  function addInternalNote(clientId: string, content: string) {
    const note: InternalNote = {
      id: `${clientId}-${Date.now()}`,
      content,
      time: "剛剛・陳芳療師",
    };
    setInternalNotes((current) => ({
      ...current,
      [clientId]: [note, ...(current[clientId] ?? [])],
    }));
  }

  function addWorkspaceInternalNote(clientId: string, content: string) {
    const now = new Date();
    const timestampParts = new Intl.DateTimeFormat("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Taipei",
    }).formatToParts(now);
    const timestamp = (type: Intl.DateTimeFormatPartTypes) => timestampParts.find((part) => part.type === type)?.value ?? "";
    const note: InternalNote = {
      id: `${clientId}-workspace-${Date.now()}`,
      content,
      time: `${timestamp("year")}／${timestamp("month")}／${timestamp("day")} ${timestamp("hour")}:${timestamp("minute")}`,
    };
    setInternalNotes((current) => ({
      ...current,
      [clientId]: [note, ...(current[clientId] ?? [])],
    }));
  }

  function deleteWorkspaceInternalNote(clientId: string, noteId: string) {
    setInternalNotes((current) => ({
      ...current,
      [clientId]: (current[clientId] ?? []).filter((note) => note.id !== noteId),
    }));
  }

  function addFeedbackNote(feedbackId: string, content: string) {
    const now = new Date();
    const timestampParts = new Intl.DateTimeFormat("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Taipei",
    }).formatToParts(now);
    const timestamp = (type: Intl.DateTimeFormatPartTypes) => timestampParts.find((part) => part.type === type)?.value ?? "";
    const note: InternalNote = {
      id: `${feedbackId}-${Date.now()}`,
      content,
      time: `${timestamp("year")}／${timestamp("month")}／${timestamp("day")} ${timestamp("hour")}:${timestamp("minute")}`,
    };
    setFeedbackNotes((current) => ({
      ...current,
      [feedbackId]: [note, ...(current[feedbackId] ?? [])],
    }));
  }

  function deleteFeedbackNote(feedbackId: string, noteId: string) {
    setFeedbackNotes((current) => ({
      ...current,
      [feedbackId]: (current[feedbackId] ?? []).filter((note) => note.id !== noteId),
    }));
  }

  function publishBlend(clientId: string, draft: BlendDraft) {
    const snapshot: PublishedBlend = {
      ...draft,
      care: { ...draft.care },
      bases: draft.bases.map((item) => ({ ...item })),
      oils: draft.oils.map((item) => ({ ...item })),
      clientId,
      publishedAt: `${draft.date.replaceAll("-", "／")} 11:26`,
    };
    setBlendDrafts((current) => {
      const next = { ...current };
      delete next[clientId];
      return next;
    });
    setPublishedBlends((current) => ({
      ...current,
      [clientId]: [snapshot, ...(current[clientId] ?? []).filter((blend) => blend.id !== snapshot.id)],
    }));
    const usedMaterialNames = new Set([...draft.bases, ...draft.oils].map((item) => item.name.trim()).filter(Boolean));
    const blendClientName = clients.find((client) => client.id === clientId)?.name ?? "個案";
    setMaterials((current) => current.map((material) => {
      if (!usedMaterialNames.has(material.name) || material.usageHistory.some((usage) => usage.blendId === snapshot.id)) return material;
      return {
        ...material,
        usageHistory: [{
          blendId: snapshot.id,
          clientName: blendClientName,
          productName: snapshot.productName,
          date: snapshot.date.replaceAll("-", "／"),
        }, ...material.usageHistory],
      };
    }));
    setActivePublishedBlendId(snapshot.id);
    setDraftBlendClientIds((current) => current.filter((id) => id !== clientId));
    setFreshServiceIds((current) => current.filter((id) => id !== clientId));
    updateClientStatus(clientId, "使用與回饋中");
    if (clientId === demoClient.id) {
      setClientCareViewed(false);
      setClientCareTab("care-book");
      setClientPastCareBlendId(null);
      setClientFeedbackBlendId(snapshot.id);
      setClientFeedbackDrafts((current) => {
        const next = { ...current };
        delete next[snapshot.id];
        return next;
      });
    }
    navigate("detail");
  }

  function markFeedbackViewed(feedbackId: string) {
    setFeedbacks((current) =>
      current.map((feedback) =>
        feedback.id === feedbackId
          ? { ...feedback, viewed: true, viewer: "陳芳療師", viewedAt: "2026／08／12 11:32" }
          : feedback,
      ),
    );
  }

  function openMaterial(materialId: string) {
    setActiveMaterialId(materialId);
    navigate("material-detail");
  }

  function createMaterial(draft: MaterialDraft) {
    const material: MaterialRecord = {
      ...draft,
      tags: [...draft.tags],
      productTypes: [...draft.productTypes],
      id: `material-${Date.now()}`,
      usageHistory: [],
    };
    setMaterials((current) => [material, ...current]);
    setActiveMaterialId(material.id);
    navigate("material-detail");
  }

  function updateMaterial(materialId: string, draft: MaterialDraft) {
    setMaterials((current) => current.map((material) => material.id === materialId
      ? { ...material, ...draft, tags: [...draft.tags], productTypes: [...draft.productTypes] }
      : material));
  }

  function deactivateMaterial(materialId: string) {
    setMaterials((current) => current.map((material) => material.id === materialId ? { ...material, status: "停用" } : material));
  }

  function deleteMaterial(materialId: string) {
    const material = materials.find((item) => item.id === materialId);
    if (!material || material.usageHistory.length > 0) return;
    setMaterials((current) => current.filter((item) => item.id !== materialId));
    navigate("materials");
  }

  function importDemoMaterials() {
    const imported: MaterialRecord[] = [
      {
        ...EMPTY_MATERIAL_DRAFT,
        id: `material-imported-${Date.now()}`,
        name: "羅文莎葉",
        category: "精油",
        botanicalName: "Cinnamomum camphora ct. cineole",
        englishName: "Ravintsara",
        family: "樟科",
        plantPart: "葉片",
        extraction: "蒸餾",
        origin: "馬達加斯加",
        supplier: "批次匯入示範供應商",
        aromaType: "清新、樟腦",
        tags: ["批次匯入"],
        productTypes: ["按摩油", "薰香", "空間噴霧"],
        usageHistory: [],
      },
      {
        ...EMPTY_MATERIAL_DRAFT,
        id: `material-imported-base-${Date.now()}`,
        name: "荷荷芭油",
        category: "基底／植物油",
        botanicalName: "Simmondsia chinensis",
        englishName: "Jojoba Oil",
        supplier: "批次匯入示範供應商",
        tags: ["批次匯入", "植物油"],
        productTypes: ["按摩油"],
        unit: "mL",
        usageHistory: [],
      },
    ];
    setMaterials((current) => [...imported, ...current.filter((item) => !imported.some((entry) => entry.name === item.name))]);
    navigate("materials");
  }

  if (demoRole === "client") {
    return (
      <ClientExperience
        view={view}
        loggedIn={clientLoggedIn}
        client={demoClient}
        blend={demoClientBlend}
        blends={demoClientBlends}
        feedbacks={demoClientFeedbacks}
        historicalServices={demoClientHistoricalServices}
        activeHistoryService={activeHistoryService}
        activeHistoryBlendId={activeHistoryBlendId}
        pastCareBlend={clientPastCareBlend}
        feedbackBlend={clientFeedbackBlend}
        questionnaire={clientQuestionnaire}
        questionnaireStarted={clientQuestionnaireStarted}
        questionnaireSubmitted={clientQuestionnaireSubmitted}
        questionnaireSubmittedAt={demoClientQuestionnaireSnapshot?.submittedAt}
        questionnaireStep={clientQuestionnaireStep}
        questionnaireReviewing={clientQuestionnaireReviewing}
        questionnaireEditingStep={clientQuestionnaireEditingStep}
        physiologyUpdateRequired={clientPhysiologyUpdateRequired}
        updateStarted={clientUpdateStarted}
        updateProgress={clientUpdateProgress}
        updateDraft={clientUpdateDraft}
        carryForwardModes={clientCarryForwardModes}
        previousQuestionnaireDate={latestQuestionnaireSnapshot?.submittedAt}
        careViewed={clientCareViewed}
        careTab={clientCareTab}
        feedbackForm={clientFeedbackForm}
        feedbackSubmitted={Boolean(clientFeedbackRecord)}
        latestFeedbackForm={clientLatestFeedbackForm}
        latestFeedbackSubmitted={Boolean(demoClientLatestFeedback)}
        profile={clientProfile}
        profileDraft={clientProfileDraft}
        profileEditing={clientProfileEditing}
        profileChanges={clientProfileChanges}
        onSwitchRole={switchRole}
        onLogin={loginDemoClient}
        onLogout={() => {
          setClientLoggedIn(false);
          navigate("client-login");
        }}
        onNavigate={navigate}
        onStartQuestionnaire={startOrContinueQuestionnaire}
        onQuestionnaireChange={updateQuestionnaire}
        onQuestionnaireStepChange={setClientQuestionnaireStep}
        onQuestionnaireReviewChange={setClientQuestionnaireReviewing}
        onQuestionnaireEditingStepChange={setClientQuestionnaireEditingStep}
        onQuestionnaireSubmit={submitClientQuestionnaire}
        onStartPhysiologyUpdate={startClientPhysiologyUpdate}
        onUpdateProgressChange={setClientUpdateProgress}
        onUpdateDraftChange={updateClientUpdateDraft}
        onCarryForwardModeChange={updateClientCarryForwardMode}
        onSubmitPhysiologyUpdate={submitClientPhysiologyUpdate}
        onOpenCare={openClientCare}
        onCareTabChange={selectClientCareTab}
        onOpenPastCare={openClientPastCare}
        onClosePastCare={() => {
          setClientPastCareBlendId(null);
          setClientCareTab("records");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenFeedback={openClientFeedback}
        onOpenHistoryService={openClientHistoryService}
        onSelectHistoryBlend={setActiveHistoryBlendId}
        onCloseHistoryBlend={() => setActiveHistoryBlendId(null)}
        onFeedbackChange={updateClientFeedbackDraft}
        onFeedbackSubmit={submitClientFeedback}
        onBeginProfileEdit={beginClientProfileEdit}
        onProfileDraftChange={setClientProfileDraft}
        onCancelProfileEdit={() => {
          setClientProfileDraft(clientProfile);
          setClientProfileEditing(false);
        }}
        onSaveProfile={saveClientProfile}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-lockup">
            <span className="brand-mark" aria-hidden="true">香</span>
            <div>
              <p className="brand-title">芳香照護管理</p>
            </div>
          </div>

          <button className="primary-button sidebar-add" onClick={() => navigate("new")}>
            <span aria-hidden="true">＋</span> 新增個案
          </button>

          <nav className="main-nav" aria-label="主要導覽">
            {NAV_ITEMS.map((item, index) => {
              const isActive =
                (view === item.id ||
                  (item.id === "clients" && ["detail", "historical-service", "new", "physiology", "blend"].includes(view)) ||
                  (item.id === "feedbacks" && view === "feedback-detail") ||
                  (item.id === "materials" && ["material-new", "material-detail", "material-import"].includes(view)));
              return (
                <button
                  className={`nav-item ${isActive ? "active" : ""}`}
                  key={`${item.label}-${index}`}
                  onClick={() => navigate(item.id)}
                >
                  <item.Icon className="nav-symbol" aria-hidden="true" size={18} strokeWidth={1.8} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-account">
          <div className="avatar" aria-hidden="true">陳</div>
          <div className="account-copy">
            <strong>陳芳療師</strong>
          </div>
        </div>
      </aside>

      <div className="workspace has-mobile-nav">
        <header className="topbar">
          <button className="mobile-brand" onClick={() => navigate("home")}>芳香照護管理</button>
          <div className="topbar-spacer" />
          <DemoRoleSwitch role="therapist" onSwitch={switchRole} />
        </header>

        <main className="page-area">
          {view === "home" && (
            <Dashboard
              clients={clients}
              feedbacks={feedbacks}
              profileUpdateClientId={profileUpdateClientId}
              onNavigate={navigate}
              onOpenClient={openClient}
              onOpenPhysiology={openPhysiology}
              onOpenFeedback={(feedbackId) => openFeedback(feedbackId, "home")}
            />
          )}
          {view === "clients" && (
            <ClientsPage
              query={query}
              setQuery={setQuery}
              segment={segment}
              setSegment={setSegment}
              clients={filteredClients}
              hasAnyClients={clients.length > 0}
              onOpenClient={openClient}
              onAdd={() => navigate("new")}
            />
          )}
          {view === "new" && (
            <NewClientPage
              clients={clients}
              onBack={() => navigate("clients")}
              onOpenClient={openClient}
              onCreate={createClient}
              onStartService={(clientId) => {
                if (startNewService(clientId)) openClient(clientId);
              }}
              onOpenCreated={() => navigate("detail")}
            />
          )}
          {view === "detail" && activeClient && (
            <ClientDetailPage
              key={activeClient.id}
              client={activeClient}
              serviceStart={serviceStarts[activeClient.id] ?? "2026／08／12"}
              notes={internalNotes[activeClient.id] ?? []}
              isFreshService={freshServiceIds.includes(activeClient.id)}
              questionnaireData={activeClientQuestionnaireSnapshot?.data}
              historicalServices={activeClientHistoricalServices}
              publishedBlends={activeClientPublishedBlends}
              feedbacks={activeClientFeedbacks}
              hasBlendDraft={draftBlendClientIds.includes(activeClient.id)}
              onBack={() => navigate("clients")}
              onAddNote={(content) => addWorkspaceInternalNote(activeClient.id, content)}
              onDeleteNote={(noteId) => deleteWorkspaceInternalNote(activeClient.id, noteId)}
              onComplete={() => completeCurrentService(activeClient.id)}
              onStartService={(startedAt) => startNewService(activeClient.id, startedAt)}
              onOpenPhysiology={() => openPhysiology(activeClient.id)}
              onOpenBlend={() => openBlend(activeClient.id)}
              onCreateAdditionalBlend={() => createAdditionalBlend(activeClient.id)}
              onDeleteDraft={() => deleteAdditionalBlendDraft(activeClient.id)}
              onOpenPublishedBlend={(blendId) => openBlend(activeClient.id, true, "detail", blendId)}
              onOpenFeedback={(feedbackId) => feedbackId ? openFeedback(feedbackId, "detail") : openFeedbackForClient(activeClient.id, "detail")}
              onOpenHistoricalService={openAdminHistoricalService}
            />
          )}
          {view === "historical-service" && activeClient && activeAdminHistoryService && (
            <HistoricalServiceDetailPage
              client={activeClient}
              service={activeAdminHistoryService}
              notes={internalNotes[activeClient.id] ?? []}
              onBack={() => navigate("detail")}
              onOpenPhysiology={openHistoricalPhysiology}
              onOpenBlend={(blendId) => openBlend(activeClient.id, true, "historical-service", blendId)}
              onOpenFeedback={openHistoricalFeedback}
            />
          )}
          {view === "physiology" && activeClient && (
            <PhysiologyReviewPage
              client={activeClient}
              isReturning={physiologyBackView !== "historical-service" && (Boolean(activeClientPreviousQuestionnaireSnapshot) || (CLIENT_DETAILS[activeClient.id]?.pastServices.length ?? 0) > 0)}
              data={physiologyBackView === "historical-service" && activeAdminHistoryService
                ? activeAdminHistoryService.questionnaire.data
                : activeClientQuestionnaireSnapshot?.data ?? (activeClient.id === demoClient.id ? clientQuestionnaire : makeFirstQuestionnaire(profileFromClient(activeClient)))}
              previousData={activeClientPreviousQuestionnaireSnapshot?.data}
              canConfirm={physiologyBackView !== "historical-service" && activeClient.status === "問卷待確認"}
              historicalReadOnly={physiologyBackView === "historical-service"}
              submittedAt={physiologyBackView === "historical-service" ? activeAdminHistoryService?.questionnaire.submittedAt : activeClientQuestionnaireSnapshot?.submittedAt}
              onBack={() => navigate(physiologyBackView)}
              onAddNote={(content) => addInternalNote(activeClient.id, content)}
              onComplete={() => {
                updateClientStatus(activeClient.id, "待建立配方");
                navigate("detail");
              }}
            />
          )}
          {view === "blend" && activeClient && (blendReadOnly ? activePublishedBlend : blendDrafts[activeClient.id]) && (
            <BlendRecordPage
              client={activeClient}
              draft={blendReadOnly ? activePublishedBlend : blendDrafts[activeClient.id]}
              published={blendReadOnly ? activePublishedBlend : undefined}
              readOnly={blendReadOnly}
              onBack={() => {
                if (blendBackView === "feedback-detail") setFeedbackBackView("blend");
                navigate(blendBackView);
              }}
              onChange={(draft) => setBlendDrafts((current) => ({ ...current, [activeClient.id]: draft }))}
              onPublish={(draft) => publishBlend(activeClient.id, draft)}
              onDeleteDraft={() => deleteAdditionalBlendDraft(activeClient.id)}
              materialOptions={materials.filter((material) => material.status === "啟用").map((material) => material.name)}
            />
          )}
          {view === "feedbacks" && (
            <FeedbackListPage
              feedbacks={feedbacks}
              clients={clients}
              tab={feedbackTab}
              query={feedbackQuery}
              onTabChange={setFeedbackTab}
              onQueryChange={setFeedbackQuery}
              onOpen={(feedbackId) => openFeedback(feedbackId, "feedbacks")}
            />
          )}
          {view === "feedback-detail" && activeFeedback && (
            <FeedbackDetailPage
              feedback={activeFeedback}
              client={clients.find((client) => client.id === activeFeedback.clientId) ?? activeClient}
              internalNotes={feedbackNotes[activeFeedback.id] ?? []}
              backLabel={feedbackBackView === "historical-service" ? "返回歷次服務詳情" : feedbackBackView === "detail" ? "返回個案工作中心" : feedbackBackView === "blend" ? "返回調油紀錄" : feedbackBackView === "home" ? "返回首頁" : "返回使用回饋"}
              historicalReadOnly={feedbackBackView === "historical-service"}
              onBack={() => navigate(feedbackBackView)}
              onAddNote={(content) => addFeedbackNote(activeFeedback.id, content)}
              onDeleteNote={(noteId) => deleteFeedbackNote(activeFeedback.id, noteId)}
              onMarkViewed={() => markFeedbackViewed(activeFeedback.id)}
              onOpenBlend={() => openBlend(activeFeedback.clientId, true, feedbackBackView === "historical-service" ? "historical-service" : "feedback-detail", activeFeedback.blendRecordId)}
              onOpenClient={() => openClient(activeFeedback.clientId)}
            />
          )}
          {view === "materials" && (
            <MaterialLibraryPage
              materials={materials}
              onAdd={() => navigate("material-new")}
              onImport={() => navigate("material-import")}
              onOpen={openMaterial}
            />
          )}
          {view === "material-new" && (
            <MaterialFormPage onBack={() => navigate("materials")} onSave={createMaterial} />
          )}
          {view === "material-detail" && activeMaterial && (
            <MaterialDetailPage
              material={activeMaterial}
              onBack={() => navigate("materials")}
              onSave={(draft) => updateMaterial(activeMaterial.id, draft)}
              onDeactivate={() => deactivateMaterial(activeMaterial.id)}
              onDelete={() => deleteMaterial(activeMaterial.id)}
            />
          )}
          {view === "material-import" && (
            <MaterialImportPage
              existingMaterials={materials}
              onBack={() => navigate("materials")}
              onConfirm={importDemoMaterials}
            />
          )}
        </main>

        <nav className="mobile-bottom-nav" aria-label="手機快速導覽">
          <button className={view === "home" ? "active" : ""} aria-current={view === "home" ? "page" : undefined} onClick={() => navigate("home")}><span aria-hidden="true">⌂</span><small>首頁</small></button>
          <button className={["clients", "detail", "historical-service", "physiology", "blend"].includes(view) ? "active" : ""} aria-current={["clients", "detail", "historical-service", "physiology", "blend"].includes(view) ? "page" : undefined} onClick={() => navigate("clients")}><span aria-hidden="true">○</span><small>個案</small></button>
          <button className="mobile-nav-add" onClick={() => navigate("new")}><span aria-hidden="true">＋</span><small>新增</small></button>
          <button className={["feedbacks", "feedback-detail"].includes(view) ? "active" : ""} aria-current={["feedbacks", "feedback-detail"].includes(view) ? "page" : undefined} onClick={() => navigate("feedbacks")}><span aria-hidden="true">↗</span><small>回饋</small></button>
          <button className={["materials", "material-new", "material-detail", "material-import"].includes(view) ? "active" : ""} aria-current={["materials", "material-new", "material-detail", "material-import"].includes(view) ? "page" : undefined} onClick={() => navigate("materials")}><span aria-hidden="true">◇</span><small>原料庫</small></button>
        </nav>
      </div>
    </div>
  );
}

function Dashboard({
  clients,
  feedbacks,
  profileUpdateClientId,
  onNavigate,
  onOpenClient,
  onOpenPhysiology,
  onOpenFeedback,
}: {
  clients: Client[];
  feedbacks: FeedbackRecord[];
  profileUpdateClientId: string;
  onNavigate: (view: View) => void;
  onOpenClient: (id: string) => void;
  onOpenPhysiology: (id: string) => void;
  onOpenFeedback: (id: string) => void;
}) {
  const physiologyClient = clients.find((client) => client.status === "問卷待確認");
  const blendClient = clients.find((client) => client.status === "待建立配方");
  const newFeedback = feedbacks.find((feedback) => !feedback.viewed);
  const feedbackClient = clients.find((client) => client.id === newFeedback?.clientId);
  const profileUpdateClient = clients.find((client) => client.id === profileUpdateClientId);
  const tasks = [
    { label: "生理概況待確認", count: physiologyClient ? 1 : 0, client: physiologyClient?.name ?? "目前沒有待確認", time: physiologyClient?.lastUpdated ?? "—", action: () => physiologyClient && onOpenPhysiology(physiologyClient.id) },
    { label: "待建立配方", count: blendClient ? 1 : 0, client: blendClient?.name ?? "目前沒有待建立", time: blendClient?.lastUpdated ?? "—", action: () => blendClient && onOpenClient(blendClient.id) },
    { label: "新使用回饋", count: feedbacks.filter((feedback) => !feedback.viewed).length, client: feedbackClient?.name ?? "目前沒有新回饋", time: newFeedback?.submittedAt ?? "—", action: () => newFeedback && onOpenFeedback(newFeedback.id) },
    { label: "個案資料更新", count: profileUpdateClient ? 1 : 0, client: profileUpdateClient?.name ?? "目前沒有資料更新", time: profileUpdateClient?.lastUpdated ?? "—", action: () => profileUpdateClient && onOpenClient(profileUpdateClient.id) },
  ];
  const visibleTasks = tasks.filter((task) => task.count > 0);
  const taskCount = visibleTasks.reduce((total, task) => total + task.count, 0);

  return (
    <div className="page-container dashboard-page">
      <section className="page-heading dashboard-heading">
        <div>
          <p className="eyebrow">芳療師首頁</p>
          <h1>早安，陳芳療師</h1>
          <p>{taskCount > 0 ? `今天有 ${taskCount} 件事情需要你確認。` : "今天沒有待處理事項。"}</p>
        </div>
        <p className="today">2026 年 8 月 12 日・星期三</p>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><h2>目前待處理</h2></div>
          <span className="pending-count">{taskCount} 件</span>
        </div>
        {taskCount > 0 ? (
          <div className="task-list">
            {visibleTasks.map((task) => (
              <button className="task-row" key={task.label} onClick={task.action}>
                <span className="task-row-copy"><strong>{task.label}</strong><small>{task.client} · {task.time}</small></span>
                <span className="task-row-side">{task.label === "新使用回饋" && <em className="new-task-tag">新</em>}<Chevron /></span>
              </button>
            ))}
          </div>
        ) : (
          <div className="dashboard-empty-state"><span aria-hidden="true">✓</span><div><strong>首頁沒有待辦</strong><p>目前所有需要確認的工作都已處理完成。</p></div></div>
        )}
      </section>

      <div className="dashboard-columns">
        <section className="section-block recent-section">
          <div className="section-heading inline-heading">
            <div>
              <h2>最近個案</h2>
            </div>
            <button className="text-button" onClick={() => onNavigate("clients")}>查看全部</button>
          </div>
          {clients.length > 0 ? (
            <div className="surface-list">
              {clients.slice(0, 5).map((client) => (
                <button className="recent-row" key={client.id} onClick={() => onOpenClient(client.id)}>
                  <span className="person-initial" aria-hidden="true">{client.name.slice(0, 1)}</span>
                  <span className="recent-person">
                    <strong>{client.name}</strong>
                    <small>{client.lastUpdated}</small>
                  </span>
                  <StatusPill status={client.status} />
                  <Chevron />
                </button>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty-state compact"><span aria-hidden="true">人</span><div><strong>尚無個案</strong><p>新增第一位個案後，會顯示在這裡。</p></div></div>
          )}
        </section>

      </div>
    </div>
  );
}

function ClientsPage({
  query,
  setQuery,
  segment,
  setSegment,
  clients,
  hasAnyClients,
  onOpenClient,
  onAdd,
}: {
  query: string;
  setQuery: (value: string) => void;
  segment: "全部" | "服務中" | "已完成";
  setSegment: (value: "全部" | "服務中" | "已完成") => void;
  clients: Client[];
  hasAnyClients: boolean;
  onOpenClient: (id: string) => void;
  onAdd: () => void;
}) {
  return (
    <div className="page-container clients-page">
      <section className="page-heading split-heading">
        <div>
          <p className="eyebrow">個案管理</p>
          <h1>個案</h1>
          <p>搜尋個案，查看目前服務進度與歷史。</p>
        </div>
        <button className="primary-button" onClick={onAdd}>＋ 新增個案</button>
      </section>

      <section className="list-panel">
        <div className="list-toolbar">
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <span className="sr-only">搜尋個案</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜尋姓名、電話、Email 或 LINE ID"
            />
            {query && <button aria-label="清除搜尋" onClick={() => setQuery("")}>×</button>}
          </label>
          <div className="segments" role="group" aria-label="個案分類">
            {(["全部", "服務中", "已完成"] as const).map((item) => (
              <button
                key={item}
                className={segment === item ? "active" : ""}
                onClick={() => setSegment(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="client-table" role="table" aria-label="個案列表">
          <div className="client-table-head" role="row">
            <span role="columnheader">姓名</span>
            <span role="columnheader">目前服務狀態</span>
            <span role="columnheader">最近服務月份</span>
            <span role="columnheader">必要提醒</span>
            <span aria-hidden="true" />
          </div>
          {clients.length > 0 ? (
            clients.map((client) => (
              <button className="client-row" key={client.id} onClick={() => onOpenClient(client.id)} role="row">
                <span className="client-name-cell" role="cell">
                  <span className="person-initial" aria-hidden="true">{client.name.slice(0, 1)}</span>
                  <span><strong>{client.name}</strong>{client.preferredName && <small>{client.preferredName}</small>}</span>
                </span>
                <span role="cell"><StatusPill status={client.status} /></span>
                <span className="muted-cell" role="cell">{client.recentService}</span>
                <span className="reminder-cell" role="cell">{client.reminder || "—"}</span>
                <Chevron />
              </button>
            ))
          ) : (
            <div className="empty-list">
              <span className="empty-symbol">{hasAnyClients ? "⌕" : "人"}</span>
              <strong>{hasAnyClients ? "找不到符合的個案" : "尚無個案"}</strong>
              <p>{hasAnyClients ? "請調整搜尋內容或分類後再試一次。" : "新增第一位個案後，服務進度會顯示在這裡。"}</p>
              {!hasAnyClients && <button className="primary-button" onClick={onAdd}>＋ 新增個案</button>}
            </div>
          )}
        </div>
        <p className="list-count">共 {clients.length} 位個案</p>
      </section>
    </div>
  );
}

function NewClientPage({
  clients,
  onBack,
  onOpenClient,
  onCreate,
  onStartService,
  onOpenCreated,
}: {
  clients: Client[];
  onBack: () => void;
  onOpenClient: (id: string) => void;
  onCreate: (client: Client, note?: string, serviceStart?: string) => boolean;
  onStartService: (clientId: string) => void;
  onOpenCreated: () => void;
}) {
  const [step, setStep] = useState<"search" | "form" | "success">("search");
  const [searchText, setSearchText] = useState("");
  const [searchedText, setSearchedText] = useState("");
  const [searchError, setSearchError] = useState("");
  const [formError, setFormError] = useState("");
  const [copied, setCopied] = useState(false);
  const [createdLink, setCreatedLink] = useState("");
  const [form, setForm] = useState({
    name: "",
    preferredName: "",
    contactType: "LINE",
    contactInfo: "",
    note: "",
    serviceStart: "2026-08-12",
  });

  const matches = useMemo(() => {
    const needle = searchedText.trim().toLowerCase();
    if (!needle) return [];
    return clients.filter((client) =>
      [client.name, client.preferredName, client.phone, client.email, client.lineId]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [clients, searchedText]);

  function runSearch(event: FormEvent) {
    event.preventDefault();
    if (!searchText.trim()) {
      setSearchError("請先輸入姓名、電話、Email 或聯絡資訊。");
      return;
    }
    setSearchError("");
    setSearchedText(searchText.trim());
  }

  function goToCreateForm() {
    setForm((current) => ({
      ...current,
      name: searchedText && !/[@\d]/.test(searchedText) ? searchedText : current.name,
    }));
    setStep("form");
  }

  function submitClient(event: FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.contactInfo.trim() || !form.serviceStart) {
      setFormError("請完成姓名、聯絡資訊與服務開始日期。");
      return;
    }

    const id = `demo-${Date.now()}`;
    const client: Client = {
      id,
      name: form.name.trim(),
      preferredName: form.preferredName.trim() || undefined,
      status: "等待填寫生理概況",
      lastUpdated: "剛剛",
      recentService: "2026／08",
      reminder: form.note.trim() || undefined,
      phone: form.contactType === "手機" ? form.contactInfo.trim() : "",
      email: form.contactType === "Email" ? form.contactInfo.trim() : "",
      lineId: form.contactType === "LINE" ? form.contactInfo.trim() : "",
    };

    const inviteLink = `https://demo.example/invite/${id.replace("demo-", "")}`;
    if (!onCreate(client, form.note, form.serviceStart)) return;
    setCreatedLink(inviteLink);
    setFormError("");
    setStep("success");
  }

  async function copyInviteLink() {
    try {
      await navigator.clipboard.writeText(createdLink);
    } catch {
      // The visible confirmation keeps the prototype useful when clipboard access is unavailable.
    }
    setCopied(true);
  }

  return (
    <div className="page-container new-client-page">
      <button className="back-link" onClick={onBack}>← 返回個案列表</button>

      {step === "search" && (
        <>
          <section className="page-heading narrow-heading">
            <p className="eyebrow">ADM-03・新增個案</p>
            <h1>先確認是否已有個案</h1>
            <p>搜尋既有資料，避免建立重複個案或同時進行兩次服務。</p>
          </section>

          <section className="new-client-card search-stage-card">
            <div className="step-label"><span>1</span> 搜尋個案</div>
            <form className="client-lookup" onSubmit={runSearch}>
              <label htmlFor="new-client-search">姓名／聯絡資訊</label>
              <div className="search-action-row">
                <input
                  id="new-client-search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="輸入姓名、電話、Email 或 LINE ID"
                />
                <button className="primary-button" type="submit">搜尋</button>
              </div>
              <p className="field-hint">會比對目前個案資料，但不會在列表直接顯示完整聯絡資訊。</p>
              {searchError && <p className="form-error" role="alert">{searchError}</p>}
            </form>
          </section>

          {searchedText && (
            <section className="lookup-results" aria-live="polite">
              <div className="section-heading">
                <h2>搜尋結果</h2>
                <p>搜尋「{searchedText}」</p>
              </div>
              {matches.length > 0 ? (
                <div className="match-list">
                  {matches.map((client) => {
                    const hasActiveService = client.status !== "已完成";
                    return (
                      <article className="match-card" key={client.id}>
                        <div className="match-person">
                          <span className="person-initial" aria-hidden="true">{client.name.slice(0, 1)}</span>
                          <div>
                            <h3>{client.name}</h3>
                            <p>最近服務：{client.recentService}</p>
                          </div>
                          <StatusPill status={client.status} />
                        </div>
                        <div className="match-message">
                          {hasActiveService
                            ? "此個案已有進行中的服務，請勿重複建立。"
                            : "此個案目前沒有進行中的服務。"}
                        </div>
                        <div className="match-actions">
                          {!hasActiveService && (
                            <button className="secondary-button" onClick={() => onOpenClient(client.id)}>
                              查看個案
                            </button>
                          )}
                          <button
                            className="primary-button"
                            onClick={() =>
                              hasActiveService ? onOpenClient(client.id) : onStartService(client.id)
                            }
                          >
                            {hasActiveService ? "前往目前服務" : "建立新的服務"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="no-match-card">
                  <span className="placeholder-mark" aria-hidden="true">＋</span>
                  <div>
                    <h3>沒有找到相符的個案</h3>
                    <p>確認搜尋內容正確後，可建立一位新個案。</p>
                  </div>
                  <button className="primary-button" onClick={goToCreateForm}>建立新個案</button>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {step === "form" && (
        <>
          <section className="page-heading narrow-heading">
            <p className="eyebrow">ADM-03・新增個案</p>
            <h1>建立個案基本資料</h1>
            <p>這裡只建立聯絡與服務資料；生理概況由個案透過邀請連結填寫。</p>
          </section>

          <form className="new-client-card create-form" onSubmit={submitClient}>
            <div className="step-label"><span>2</span> 基本資料</div>
            <div className="form-grid">
              <label className="field full-field">
                <span>姓名 <em>必填</em></span>
                <input
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="例如：林小姐"
                />
              </label>
              <label className="field full-field">
                <span>慣用稱呼 <small>選填</small></span>
                <input
                  value={form.preferredName}
                  onChange={(event) => setForm({ ...form, preferredName: event.target.value })}
                  placeholder="例如：小林"
                />
              </label>
              <label className="field">
                <span>聯絡方式類型</span>
                <select
                  value={form.contactType}
                  onChange={(event) => setForm({ ...form, contactType: event.target.value })}
                >
                  <option>LINE</option>
                  <option>手機</option>
                  <option>Email</option>
                  <option>其他</option>
                </select>
              </label>
              <label className="field">
                <span>聯絡資訊 <em>必填</em></span>
                <input
                  value={form.contactInfo}
                  onChange={(event) => setForm({ ...form, contactInfo: event.target.value })}
                  placeholder={form.contactType === "LINE" ? "LINE ID 或顯示名稱" : "輸入聯絡資訊"}
                />
              </label>
              <label className="field full-field">
                <span>內部備註 <small>選填</small></span>
                <textarea
                  rows={3}
                  value={form.note}
                  onChange={(event) => setForm({ ...form, note: event.target.value })}
                  placeholder="只有芳療師看得到的簡短備註"
                />
              </label>
              <label className="field full-field date-field">
                <span>服務開始日期 <em>必填</em></span>
                <input
                  type="date"
                  value={form.serviceStart}
                  onChange={(event) => setForm({ ...form, serviceStart: event.target.value })}
                />
              </label>
            </div>
            <div className="form-boundary-note">
              <strong>生理概況不在這裡填寫</strong>
              <p>建立後，系統會產生一份新的生理概況表與一次性邀請連結。</p>
            </div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="form-actions">
              <button className="secondary-button" type="button" onClick={() => setStep("search")}>上一步</button>
              <button className="primary-button" type="submit">建立個案</button>
            </div>
          </form>
        </>
      )}

      {step === "success" && (
        <section className="success-card">
          <span className="success-check" aria-hidden="true">✓</span>
          <p className="eyebrow">建立完成</p>
          <h1>個案已建立</h1>
          <p>已建立 Client、進行中的 Service 與新的生理概況表。</p>
          <div className="invite-box">
            <label>一次性邀請連結</label>
            <div>
              <code>{createdLink}</code>
              <button className="secondary-button" onClick={copyInviteLink}>{copied ? "已複製" : "複製連結"}</button>
            </div>
          </div>
          <p className="line-instruction">請透過原本的 LINE 對話將邀請連結傳給個案。</p>
          <button className="primary-button success-primary" onClick={onOpenCreated}>前往個案工作中心</button>
        </section>
      )}
    </div>
  );
}

function ClientDetailPage({
  client,
  serviceStart,
  notes,
  isFreshService,
  questionnaireData,
  historicalServices,
  publishedBlends,
  feedbacks,
  hasBlendDraft,
  onBack,
  onAddNote,
  onDeleteNote,
  onComplete,
  onStartService,
  onOpenPhysiology,
  onOpenBlend,
  onCreateAdditionalBlend,
  onDeleteDraft,
  onOpenPublishedBlend,
  onOpenFeedback,
  onOpenHistoricalService,
}: {
  client: Client;
  serviceStart: string;
  notes: InternalNote[];
  isFreshService: boolean;
  questionnaireData?: QuestionnaireData;
  historicalServices: HistoricalService[];
  publishedBlends: PublishedBlend[];
  feedbacks: FeedbackRecord[];
  hasBlendDraft: boolean;
  onBack: () => void;
  onAddNote: (content: string) => void;
  onDeleteNote: (noteId: string) => void;
  onComplete: () => void;
  onStartService: (startedAt: string) => boolean;
  onOpenPhysiology: () => void;
  onOpenBlend: () => void;
  onCreateAdditionalBlend: () => void;
  onDeleteDraft: () => void;
  onOpenPublishedBlend: (blendId?: string) => void;
  onOpenFeedback: (feedbackId?: string) => void;
  onOpenHistoricalService: (serviceId: string) => void;
}) {
  const [noteEditorOpen, setNoteEditorOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [newServiceStart, setNewServiceStart] = useState<string | null>(null);
  const [deleteDraftModalOpen, setDeleteDraftModalOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [inviteCopied, setInviteCopied] = useState(false);
  const [serviceCreated, setServiceCreated] = useState(false);
  const [showAllRecords, setShowAllRecords] = useState(false);
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);

  const baseData: DetailData = CLIENT_DETAILS[client.id] ?? {
    care: null,
    physiology: [],
    records: [],
    pastServices: [],
  };
  const questionnairePhysiology = questionnaireData ? [
    { label: "睡眠", value: questionnaireData.sleep || "未填寫" },
    { label: "壓力", value: formatQuestionnaireStress(questionnaireData.stress) },
    { label: "本次需求", value: [...questionnaireData.careNeeds, questionnaireData.careNeedsOther].filter(Boolean).join("、") || "未填寫" },
    { label: "過敏／不適", value: [questionnaireData.allergy, questionnaireData.allergyDetail].filter(Boolean).join("・") || "未填寫" },
  ] : [];
  const detail = {
    ...baseData,
    care: isFreshService ? null : baseData.care,
    physiology: questionnairePhysiology.length > 0 ? questionnairePhysiology : isFreshService ? [] : baseData.physiology,
  };
  const latestBlend = publishedBlends[0];
  const latestFeedback = latestBlend
    ? feedbacks.find((feedback) => feedback.blendRecordId === latestBlend.id)
    : undefined;
  const newFeedback = feedbacks.find((feedback) => !feedback.viewed);
  const snapshotCare: CareProduct | null = !isFreshService && latestBlend
    ? {
        name: latestBlend.productName,
        meta: `${latestBlend.productType}｜${latestBlend.volume} mL`,
        publishedAt: latestBlend.date.replaceAll("-", "／"),
        usage: `${latestBlend.care.timing}，${latestBlend.care.usageAmount}使用於${latestBlend.care.usageParts}。`,
      }
    : detail.care;
  const hasPublishedCare = Boolean(snapshotCare);
  const canDeleteAdditionalDraft = hasBlendDraft && publishedBlends.length > 0;
  const careRecordGroups = [...publishedBlends]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((blend) => ({
      blend,
      feedback: feedbacks.find((feedback) => feedback.blendRecordId === blend.id),
    }));
  const visibleRecordGroups = showAllRecords ? careRecordGroups : careRecordGroups.slice(0, 3);
  const serviceActionMode = client.status !== "使用與回饋中"
    ? "none"
    : newFeedback
      ? "new-feedback"
      : hasBlendDraft
        ? "draft"
        : latestFeedback?.viewed
          ? "viewed-feedback"
          : "care";

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(`https://demo.example/invite/${client.id}`);
    } catch {
      // Clipboard permission may be unavailable in a prototype preview.
    }
    setInviteCopied(true);
  }

  function saveNote(event: FormEvent) {
    event.preventDefault();
    if (!noteDraft.trim()) return;
    onAddNote(noteDraft.trim());
    setNoteDraft("");
    setNoteEditorOpen(false);
  }

  function confirmComplete() {
    onComplete();
    setCompleteModalOpen(false);
  }

  function confirmNewService() {
    if (!newServiceStart) return;
    if (!onStartService(newServiceStart)) return;
    setServiceCreated(true);
    setNewServiceStart(null);
  }

  function toggleCareRecord(blendId: string) {
    setExpandedRecordId((current) => current === blendId ? null : blendId);
  }

  const completedHistory = historicalServices.map((service) => ({
    id: service.id,
    range: formatHistoricalServiceRange(service.startedAt, service.completedAt),
    recordCount: service.blends.length,
  }));
  return (
    <div className="page-container detail-page">
      <button className="back-link" onClick={onBack}>← 返回個案列表</button>
      <section className="page-heading detail-heading">
        <div>
          <p className="eyebrow">個案工作中心</p>
          <div className="detail-name-line">
            <h1>{client.name}</h1>
            <button type="button" className="compact-outline-button" onClick={() => setContactModalOpen(true)}>聯絡資料</button>
            <StatusPill status={client.status} />
          </div>
          <p>
            {client.status === "已完成" ? "最近一次服務" : "進行中的服務"}
            <span className="meta-divider">・</span>開始於 {serviceStart}
          </p>
        </div>
      </section>

      {serviceCreated && (
        <div className="inline-success" role="status">
          <span>✓</span>
          <div><strong>新的服務已建立</strong><p>歷次服務已保留，新的生理概況表與邀請連結也已產生。</p></div>
        </div>
      )}

      <section className="detail-section current-action-section">
        <div className="section-content">
          <div className="section-heading"><h2>目前狀態</h2></div>
          <div className={`action-card action-${client.status === "已完成" ? "quiet" : "active"}`}>
            <div className="action-icon" aria-hidden="true">{client.status === "已完成" ? "✓" : "→"}</div>
            <div className="action-copy">
              {client.status === "問卷待確認" && (
                <><h3>生理概況已送出</h3><p>請查看本次填寫內容並完成確認。</p></>
              )}
              {client.status === "待建立配方" && (
                hasBlendDraft
                  ? <><h3>調油紀錄尚未完成。</h3><p>草稿已保留，可以從上次的位置繼續編輯。</p></>
                  : <><h3>生理概況已完成確認。</h3><p>可以開始建立本次服務的調油紀錄。</p></>
              )}
              {client.status === "等待填寫生理概況" && (
                <><h3>等待個案填寫生理概況。</h3><p>邀請連結已建立，可透過原本的 LINE 對話傳送。</p></>
              )}
              {client.status === "使用與回饋中" && (
                serviceActionMode === "new-feedback"
                  ? <><h3>收到新的使用回饋</h3><p>請先查看個案這次的使用感受。</p></>
                  : serviceActionMode === "draft"
                    ? <><h3>調油紀錄尚未完成</h3><p>目前服務已有一筆草稿，請繼續完成後再發布。</p></>
                    : serviceActionMode === "viewed-feedback"
                      ? <><h3>已查看本次使用回饋</h3><p>如果需要調整，可以建立新的調油紀錄；若本次芳香照護已結束，也可以完成本次服務。</p></>
                      : <><h3>目前芳香照護使用中。</h3></>
              )}
              {client.status === "已完成" && (
                <><h3>目前沒有進行中的服務。</h3><p>這次服務已封存；未來有新需求時可建立新的服務。</p></>
              )}
            </div>
            <div className="action-buttons">
              {client.status === "問卷待確認" && (
                <button className="primary-button" onClick={onOpenPhysiology}>查看並確認</button>
              )}
              {client.status === "待建立配方" && (
                <button className="primary-button" onClick={onOpenBlend}>{hasBlendDraft ? "繼續編輯" : "建立調油紀錄"}</button>
              )}
              {client.status === "等待填寫生理概況" && (
                <button className="secondary-button" onClick={copyInvite}>{inviteCopied ? "邀請連結已複製" : "複製邀請連結"}</button>
              )}
              {client.status === "使用與回饋中" && (
                serviceActionMode === "new-feedback"
                  ? <><button className="primary-button" onClick={() => onOpenFeedback(newFeedback?.id)}>查看回饋</button><button className="secondary-button" onClick={onCreateAdditionalBlend}>＋ 新增調油紀錄</button></>
                  : serviceActionMode === "draft"
                    ? <><button className="primary-button" onClick={onOpenBlend}>繼續編輯調油紀錄</button>{canDeleteAdditionalDraft && <button className="delete-draft-button" onClick={() => setDeleteDraftModalOpen(true)}>刪除草稿</button>}</>
                    : serviceActionMode === "viewed-feedback"
                      ? <><button className="primary-button" onClick={onCreateAdditionalBlend}>＋ 新增調油紀錄</button><button className="secondary-button" onClick={() => setCompleteModalOpen(true)}>完成本次服務</button></>
                      : <><button className="primary-button" onClick={onCreateAdditionalBlend}>＋ 新增調油紀錄</button><button className="outline-button" onClick={() => onOpenPublishedBlend(latestBlend?.id)}>查看芳香照護</button></>
              )}
              {client.status === "已完成" && (
                <button className="primary-button" onClick={() => setNewServiceStart(formatTaipeiDate(new Date()))}>建立新的服務</button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="detail-section">
        <div className="section-content">
          <div className="section-heading section-heading-with-action">
            <div><h2>目前芳香照護</h2></div>
          </div>
          {snapshotCare ? (
            <article className="care-card">
              <div className="care-main">
                <div className="care-title-line"><h3>{snapshotCare.name}</h3><span>{client.status === "已完成" ? "已封存" : "已發布"}</span></div>
                <p className="care-meta">{snapshotCare.meta}　・　{snapshotCare.publishedAt}</p>
                <p className="care-usage">{snapshotCare.usage}</p>
              </div>
              <div className="care-card-actions"><button className="outline-button" onClick={() => onOpenPublishedBlend(latestBlend?.id)}>查看芳香照護</button></div>
            </article>
          ) : (
            <div className="empty-detail-card">
              <span aria-hidden="true">◇</span>
              <div><strong>尚未發布芳香照護</strong></div>
            </div>
          )}
        </div>
      </section>

      <section className="detail-section">
        <div className="section-content">
          <div className="section-heading section-heading-with-action">
            <div><h2>目前生理概況</h2></div>
            {detail.physiology.length > 0 && <button className="outline-button" onClick={onOpenPhysiology}>查看完整生理概況</button>}
          </div>
          {detail.physiology.length > 0 ? (
            <div className="physiology-summary">
              {detail.physiology.map((item) => (
                <div key={item.label}><span>{item.label}</span><strong>{item.value}</strong></div>
              ))}
            </div>
          ) : (
            <div className="empty-detail-card compact-empty"><span aria-hidden="true">…</span><div><strong>尚未取得目前生理概況</strong><p>個案送出後，摘要會顯示在這裡。</p></div></div>
          )}
        </div>
      </section>

      <section className="detail-section">
        <div className="section-content">
          <div className="section-heading care-record-section-heading"><h2>本次照護紀錄</h2><span>共 {careRecordGroups.length} 筆</span></div>
          {careRecordGroups.length > 0 ? (
            <div className="care-record-accordion">
              {visibleRecordGroups.map(({ blend, feedback }) => {
                const isExpanded = expandedRecordId === blend.id;
                const feedbackStatus = !feedback
                  ? "尚未收到回饋"
                  : feedback.discomfort
                    ? "有不適回饋"
                    : feedback.viewed
                      ? "✓ 回饋已查看"
                      : "新回饋";
                const feedbackStatusClass = !feedback
                  ? ""
                  : feedback.discomfort
                    ? "is-discomfort"
                    : feedback.viewed
                      ? "is-viewed"
                      : "is-new";

                return (
                  <article className={`care-record-accordion-item ${isExpanded ? "is-expanded" : ""}`} key={blend.id}>
                    <button
                      type="button"
                      className="care-record-summary"
                      aria-expanded={isExpanded}
                      aria-controls={`care-record-detail-${blend.id}`}
                      onClick={() => toggleCareRecord(blend.id)}
                    >
                      <span className="care-record-summary-copy">
                        <strong>{blend.productName}</strong>
                      </span>
                      <span className="care-record-summary-side">
                        <span className={`care-record-status ${feedbackStatusClass}`}>{feedbackStatus}</span>
                        <span className="care-record-toggle" aria-hidden="true" />
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="care-record-detail" id={`care-record-detail-${blend.id}`}>
                        <section className="care-record-detail-panel care-record-formula-panel">
                          <div className="care-record-formula-context">
                            <h3>配方摘要</h3>
                            <p className="care-record-formula-summary">{blend.date.replaceAll("-", "／")} · {blend.productType} · {blend.volume} mL · {blend.concentration}%</p>
                          </div>
                          <div className="care-record-actions">
                            <button type="button" className="outline-button care-record-action" onClick={() => onOpenPublishedBlend(blend.id)}>調油紀錄</button>
                            <button type="button" className="outline-button care-record-action" disabled={!feedback} onClick={feedback ? () => onOpenFeedback(feedback.id) : undefined}>使用回饋</button>
                          </div>
                        </section>
                      </div>
                    )}
                  </article>
                );
              })}
              {careRecordGroups.length > 3 && (
                <button type="button" className="care-record-show-all" onClick={() => setShowAllRecords((current) => !current)}>
                  {showAllRecords ? "收起" : `顯示全部 ${careRecordGroups.length} 筆`}
                </button>
              )}
            </div>
          ) : (
            <div className="empty-detail-card compact-empty"><span aria-hidden="true">○</span><div><strong>本次尚無調油紀錄</strong></div></div>
          )}
        </div>
      </section>

      <section className="detail-section">
        <div className="section-content">
          <div className="section-heading section-heading-with-action">
            <div className="heading-with-note"><h2>內部紀錄</h2><span>僅芳療師可見</span></div>
            {!noteEditorOpen && <button className="outline-button" onClick={() => setNoteEditorOpen(true)}>＋ 新增紀錄</button>}
          </div>
          <div className="feedback-note-surface">
            {noteEditorOpen && (
              <form className="feedback-note-editor" onSubmit={saveNote}>
                <label className="field"><span>紀錄內容</span><textarea autoFocus rows={4} value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="輸入確認內容……" /></label>
                <div className="feedback-note-actions">
                  <button type="button" className="text-button" onClick={() => { setNoteEditorOpen(false); setNoteDraft(""); }}>取消</button>
                  <button className="secondary-button" type="submit" disabled={!noteDraft.trim()}>儲存紀錄</button>
                </div>
              </form>
            )}
            {notes.length > 0 ? (
              <div className="feedback-note-list">
                {notes.map((note) => (
                  <article key={note.id}>
                    <div className="feedback-note-meta"><time>{note.time}</time><button type="button" className="record-delete-button" onClick={() => setNoteToDelete(note.id)}>刪除</button></div>
                    <p>{note.content}</p>
                  </article>
                ))}
              </div>
            ) : !noteEditorOpen ? <p className="feedback-note-empty">尚無內部紀錄。</p> : null}
          </div>
        </div>
      </section>

      {hasPublishedCare && client.status !== "已完成" && (
        <section className="review-footer complete-service-zone">
          <div><h2>完成本次服務</h2><p>完成後，此服務將移入歷次服務。</p></div>
          <button className="primary-button" onClick={() => setCompleteModalOpen(true)}>完成本次服務</button>
        </section>
      )}

      <section className="detail-section history-section">
        <div className="section-content">
          <div className="section-heading"><h2>歷次服務</h2></div>
          {completedHistory.length > 0 ? (
            <div className="history-list">
              {completedHistory.map((service) => (
                <button type="button" className="history-row history-service-row history-service-link" key={service.id} onClick={() => onOpenHistoricalService(service.id)}>
                  <span className="history-service-summary">{service.range} · 共 {service.recordCount} 筆照護紀錄</span>
                  <span className="history-service-chevron" aria-hidden="true" />
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-detail-card compact-empty"><span aria-hidden="true">—</span><div><strong>尚無歷次服務</strong></div></div>
          )}
        </div>
      </section>

      {contactModalOpen && (
        <Modal title={client.name} onClose={() => setContactModalOpen(false)}>
          <section className="contact-read-section">
            <h3>聯絡資料</h3>
            <dl>
              <div><dt>手機</dt><dd>{client.phone || "—"}</dd></div>
              <div><dt>LINE</dt><dd>{client.lineId || "—"}</dd></div>
              <div><dt>Email</dt><dd>{client.email || "—"}</dd></div>
            </dl>
          </section>
        </Modal>
      )}

      {noteToDelete && (
        <Modal title="刪除這筆內部紀錄？" onClose={() => setNoteToDelete(null)}>
          <p className="modal-description">刪除後無法復原。</p>
          <div className="modal-actions"><button className="secondary-button" onClick={() => setNoteToDelete(null)}>取消</button><button className="danger-button" onClick={() => { onDeleteNote(noteToDelete); setNoteToDelete(null); }}>確認刪除</button></div>
        </Modal>
      )}

      {completeModalOpen && (
        <Modal title="確定要完成這次服務嗎？" onClose={() => setCompleteModalOpen(false)}>
          <p className="modal-description">完成後，本次服務會移至歷次服務。<br />尚未填寫的使用回饋將不再開放填寫。</p>
          <div className="modal-actions"><button className="secondary-button" onClick={() => setCompleteModalOpen(false)}>取消</button><button className="primary-button" onClick={confirmComplete}>確認完成</button></div>
        </Modal>
      )}

      {deleteDraftModalOpen && (
        <Modal title="刪除這筆調油草稿？" onClose={() => setDeleteDraftModalOpen(false)}>
          <p className="modal-description">這只會刪除目前尚未發布的新增草稿；先前已發布的調油紀錄與使用回饋都會保留。刪除後會回到上一個服務狀態。</p>
          <div className="modal-actions"><button className="secondary-button" onClick={() => setDeleteDraftModalOpen(false)}>取消</button><button className="danger-button" onClick={onDeleteDraft}>確認刪除草稿</button></div>
        </Modal>
      )}

      {newServiceStart && (
        <Modal title="建立新的服務？" onClose={() => setNewServiceStart(null)}>
          <p className="modal-description">系統會保留所有過去紀錄，並新增一份生理概況表與一次性邀請連結。</p>
          <div className="new-service-date"><span>服務開始日期</span><strong>{newServiceStart}</strong></div>
          <div className="modal-actions"><button className="secondary-button" onClick={() => setNewServiceStart(null)}>取消</button><button className="primary-button" onClick={confirmNewService}>建立服務</button></div>
        </Modal>
      )}
    </div>
  );
}

function HistoricalServiceDetailPage({
  client,
  service,
  notes,
  onBack,
  onOpenPhysiology,
  onOpenBlend,
  onOpenFeedback,
}: {
  client: Client;
  service: HistoricalService;
  notes: InternalNote[];
  onBack: () => void;
  onOpenPhysiology: () => void;
  onOpenBlend: (blendId: string) => void;
  onOpenFeedback: (feedbackId: string) => void;
}) {
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const normalizeDate = (value: string) => value.replaceAll("／", "/");
  const start = normalizeDate(service.startedAt);
  const end = normalizeDate(service.completedAt);
  const startParts = start.split("/");
  const endParts = end.split("/");
  const serviceRange = startParts.length === 3 && endParts.length === 3 && startParts[0] === endParts[0]
    ? `${start}–${endParts[1]}/${endParts[2]}`
    : `${start}–${end}`;
  const questionnaire = service.questionnaire.data;
  const physiology = [
    { label: "睡眠", value: questionnaire.sleep || "未填寫" },
    { label: "壓力", value: formatQuestionnaireStress(questionnaire.stress) },
    { label: "本次需求", value: [...questionnaire.careNeeds, questionnaire.careNeedsOther].filter(Boolean).join("、") || "未填寫" },
    { label: "過敏／不適", value: [questionnaire.allergy, questionnaire.allergyDetail].filter(Boolean).join("・") || "未填寫" },
  ];
  const serviceNotes = notes.filter((note) => {
    const date = note.time.match(/\d{4}[／/]\d{2}[／/]\d{2}/)?.[0];
    if (!date) return false;
    const normalizedDate = normalizeDate(date);
    return normalizedDate >= start && normalizedDate <= end;
  });
  const careRecords = [...service.blends]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((blend) => ({
      blend,
      feedback: service.feedbacks.find((feedback) => feedback.blendRecordId === blend.id),
    }));

  return (
    <div className="page-container detail-page historical-service-page">
      <button className="back-link" onClick={onBack}>← 返回個案工作中心</button>
      <section className="page-heading detail-heading historical-service-heading">
        <div>
          <p className="eyebrow">歷次服務詳情</p>
          <div className="detail-name-line">
            <h1>{client.name}</h1>
            <button type="button" className="compact-outline-button" onClick={() => setContactModalOpen(true)}>聯絡資料</button>
          </div>
          <p>{serviceRange} · 共 {service.blends.length} 筆照護紀錄</p>
        </div>
      </section>

      <section className="detail-section">
        <div className="section-content">
          <div className="section-heading care-record-section-heading"><h2>照護紀錄</h2><span>共 {careRecords.length} 筆</span></div>
          {careRecords.length > 0 ? (
            <div className="care-record-accordion">
              {careRecords.map(({ blend, feedback }) => {
                const isExpanded = expandedRecordId === blend.id;
                return (
                  <article className={`care-record-accordion-item ${isExpanded ? "is-expanded" : ""}`} key={blend.id}>
                    <button
                      type="button"
                      className="care-record-summary"
                      aria-expanded={isExpanded}
                      aria-controls={`historical-care-record-detail-${blend.id}`}
                      onClick={() => setExpandedRecordId((current) => current === blend.id ? null : blend.id)}
                    >
                      <span className="care-record-summary-copy"><strong>{blend.productName}</strong></span>
                      <span className="care-record-summary-side">
                        {!feedback && <span className="care-record-status">未有使用回饋</span>}
                        {feedback?.discomfort && <span className="care-record-status is-discomfort">有不適回饋</span>}
                        <span className="care-record-toggle" aria-hidden="true" />
                      </span>
                    </button>
                    {isExpanded && (
                      <div className="care-record-detail" id={`historical-care-record-detail-${blend.id}`}>
                        <section className="care-record-detail-panel care-record-formula-panel">
                          <div className="care-record-formula-context">
                            <h3>配方摘要</h3>
                            <p className="care-record-formula-summary">{blend.date.replaceAll("-", "／")} · {blend.productType} · {blend.volume} mL · {blend.concentration}%</p>
                          </div>
                          <div className="care-record-actions">
                            <button type="button" className="outline-button care-record-action" onClick={() => onOpenBlend(blend.id)}>調油紀錄</button>
                            <button type="button" className="outline-button care-record-action" disabled={!feedback} onClick={feedback ? () => onOpenFeedback(feedback.id) : undefined}>使用回饋</button>
                          </div>
                        </section>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : <p className="feedback-note-empty">此服務沒有照護紀錄。</p>}
        </div>
      </section>

      <section className="detail-section">
        <div className="section-content">
          <div className="section-heading section-heading-with-action">
            <div><h2>生理概況</h2></div>
            <button className="outline-button" onClick={onOpenPhysiology}>查看完整生理概況</button>
          </div>
          <div className="physiology-summary">
            {physiology.map((item) => <div key={item.label}><span>{item.label}</span><strong>{item.value}</strong></div>)}
          </div>
        </div>
      </section>

      <section className="detail-section">
        <div className="section-content">
          <div className="section-heading"><h2>內部紀錄</h2></div>
          {serviceNotes.length > 0 ? (
            <div className="feedback-note-surface">
              <div className="feedback-note-list">
                {serviceNotes.map((note) => <article key={note.id}><div className="feedback-note-meta"><time>{note.time}</time></div><p>{note.content}</p></article>)}
              </div>
            </div>
          ) : <p className="historical-notes-empty">此服務沒有內部紀錄。</p>}
        </div>
      </section>

      {contactModalOpen && (
        <Modal title={client.name} onClose={() => setContactModalOpen(false)}>
          <section className="contact-read-section">
            <h3>聯絡資料</h3>
            <dl>
              <div><dt>手機</dt><dd>{client.phone || "—"}</dd></div>
              <div><dt>LINE</dt><dd>{client.lineId || "—"}</dd></div>
              <div><dt>Email</dt><dd>{client.email || "—"}</dd></div>
            </dl>
          </section>
        </Modal>
      )}
    </div>
  );
}

function PhysiologyReviewPage({
  client,
  isReturning,
  data,
  previousData,
  canConfirm,
  historicalReadOnly = false,
  submittedAt,
  onBack,
  onAddNote,
  onComplete,
}: {
  client: Client;
  isReturning: boolean;
  data: QuestionnaireData;
  previousData?: QuestionnaireData;
  canConfirm: boolean;
  historicalReadOnly?: boolean;
  submittedAt?: string;
  onBack: () => void;
  onAddNote: (content: string) => void;
  onComplete: () => void;
}) {
  const [noteDraft, setNoteDraft] = useState("");
  const [savedNotes, setSavedNotes] = useState<InternalNote[]>([]);
  const [noteEditorOpen, setNoteEditorOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);

  const display = (value: string) => value.trim() || "未填寫";
  const displayList = (values: string[]) => values.length ? values.join("、") : "未勾選";
  const joinValues = (values: string[], extra = "") => [...values, extra].filter(Boolean).join("、") || "未填寫";
  const medicalValue = (answer: string, detail: string) => answer ? `${answer}${detail ? `：${detail}` : ""}` : "未填寫";
  const needs = joinValues(data.careNeeds, data.careNeedsOther);
  const profileSections = [
    {
      title: "基本資料",
      details: [
        { label: "姓名", value: display(data.name) },
        { label: "性別", value: data.gender === "其他" ? display(data.genderOther) : display(data.gender) },
        { label: "年齡", value: data.age ? `${data.age} 歲` : "未填寫" },
        { label: "職業", value: display(data.occupation) },
      ],
    },
    {
      title: "飲食與生活習慣",
      details: [
        { label: "飲食方式", value: display(data.diet) },
        { label: "生活習慣", value: displayList(data.lifestyle), wide: true },
      ],
    },
    {
      title: "肌膚與過敏狀況",
      details: [
        { label: "肌膚狀況", value: displayList(data.skin), wide: true },
        { label: "過敏狀況", value: display(data.allergy) },
        { label: "過敏補充", value: display(data.allergyDetail), wide: true },
      ],
    },
    {
      title: "睡眠、壓力與情緒",
      details: [
        { label: "睡眠狀況", value: display(data.sleep) },
        { label: "壓力程度", value: formatQuestionnaireStress(data.stress) },
        { label: "睡眠情況", value: joinValues(data.sleepIssues, data.sleepOther), wide: true },
        { label: "情緒或壓力補充", value: display(data.emotionNote), wide: true },
      ],
    },
    {
      title: "生理狀況與特殊提醒",
      details: [
        { label: "近期狀況", value: displayList(data.physiology), wide: true },
        { label: "其他補充", value: display(data.physiologyOther), wide: true },
      ],
    },
    {
      title: "用藥、治療與手術紀錄",
      details: [
        { label: "固定用藥", value: display(data.medication) },
        { label: "用藥補充", value: display(data.medicationDetail), wide: true },
        { label: "治療或追蹤", value: display(data.treatment) },
        { label: "治療補充", value: display(data.treatmentDetail), wide: true },
        { label: "手術紀錄", value: display(data.surgery) },
        { label: "手術補充", value: display(data.surgeryDetail), wide: true },
      ],
    },
    {
      title: "芳香照護需求",
      details: [
        { label: "照護方向", value: needs, wide: true },
        { label: "喜歡的香氣", value: display(data.scentPreference) },
        { label: "想避免的氣味", value: display(data.avoidScents) },
        { label: "其他補充", value: display(data.additionalNote), wide: true },
      ],
    },
  ];
  const comparisonItems = previousData ? [
    { label: "目前用藥", previous: medicalValue(previousData.medication, previousData.medicationDetail), current: medicalValue(data.medication, data.medicationDetail) },
    { label: "香氣偏好", previous: previousData.scentPreference || "未填寫", current: data.scentPreference || "未填寫" },
    { label: "本次需求", previous: joinValues(previousData.careNeeds, previousData.careNeedsOther), current: needs },
  ].filter((item) => item.previous !== item.current) : [];

  function saveSupplement() {
    const content = noteDraft.trim();
    if (!content) return;
    const now = new Date();
    const timestampParts = new Intl.DateTimeFormat("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Taipei",
    }).formatToParts(now);
    const timestamp = (type: Intl.DateTimeFormatPartTypes) => timestampParts.find((part) => part.type === type)?.value ?? "";
    const createdAt = `${timestamp("year")}／${timestamp("month")}／${timestamp("day")} ${timestamp("hour")}:${timestamp("minute")}`;
    onAddNote(`生理概況補充確認：${content}`);
    setSavedNotes((current) => [{ id: `confirmation-${Date.now()}`, content, time: createdAt }, ...current]);
    setNoteDraft("");
    setNoteEditorOpen(false);
  }

  function cancelSupplement() {
    setNoteDraft("");
    setNoteEditorOpen(false);
  }

  function completeReview() {
    if (noteDraft.trim()) saveSupplement();
    onComplete();
  }

  return (
    <div className="page-container review-page">
      <button className="back-link" onClick={onBack}>← {historicalReadOnly ? "返回歷次服務詳情" : "返回個案工作中心"}</button>
      <section className="page-heading split-heading review-heading">
        <div>
          <p className="eyebrow">生理概況確認</p>
          <h1>{client.name}的生理概況</h1>
          {submittedAt && <p>{submittedAt} 送出</p>}
        </div>
      </section>

      <section className="review-section submitted-profile" aria-label="個案送出的生理概況">
        {profileSections.map((section, index) => (
          <section className={`profile-answer-group${index === 0 ? " is-primary" : ""}${index === profileSections.length - 1 ? " is-care-needs" : ""}`} key={section.title}>
            <header><span>{String(index + 1).padStart(2, "0")}</span><h2>{section.title}</h2></header>
            <dl className="profile-answer-grid">
              {section.details.map((item) => (
                <div className={item.wide ? "profile-answer is-wide" : "profile-answer"} key={`${section.title}-${item.label}`}>
                  <dt>{item.label}</dt><dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </section>

      {!historicalReadOnly && isReturning && comparisonItems.length > 0 && (
        <section className="review-section">
          <div className="section-heading"><h2>本次更新</h2></div>
          <div className="comparison-list">
            {comparisonItems.map((item) => <div key={item.label}><span>{item.label}</span><p><del>上次：{item.previous}</del><strong>本次：{item.current}</strong></p></div>)}
          </div>
        </section>
      )}

      {!historicalReadOnly && <section className="review-section therapist-note-section">
        <div className="therapist-note-heading">
          <div><h2>芳療師確認紀錄</h2><span>{savedNotes.length} 筆</span><small>僅芳療師可見</small></div>
          {!noteEditorOpen && <button className="outline-button add-confirmation" onClick={() => setNoteEditorOpen(true)}>＋ 新增確認紀錄</button>}
        </div>
        <div className="therapist-note-surface">
          {noteEditorOpen && (
            <div className="confirmation-note-editor">
              <h3>新增確認紀錄</h3>
              <label className="field"><span>確認內容</span><textarea rows={4} value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="輸入確認內容……" /></label>
              <div className="confirmation-note-actions"><button className="text-button" onClick={cancelSupplement}>取消</button><button className="secondary-button" onClick={saveSupplement} disabled={!noteDraft.trim()}>儲存紀錄</button></div>
            </div>
          )}
          {savedNotes.length > 0 ? (
            <div className="confirmation-note-list">
              {savedNotes.map((note) => <article key={note.id}><div className="confirmation-note-meta"><time>{note.time}</time><button className="record-delete-button" onClick={() => setNoteToDelete(note.id)}>刪除</button></div><p>{note.content}</p></article>)}
            </div>
          ) : !noteEditorOpen ? <p className="confirmation-note-empty">尚無確認紀錄。</p> : null}
        </div>
      </section>}

      {!historicalReadOnly && <div className="review-footer">
        <p>{canConfirm ? "完成後，服務狀態會更新為「待建立配方」。" : "這份生理概況已完成確認，內容以當時版本保存。"}</p>
        <button className={canConfirm ? "primary-button" : "outline-button"} onClick={canConfirm ? completeReview : onBack}>{canConfirm ? "完成確認" : "返回個案工作中心"}</button>
      </div>}
      {!historicalReadOnly && noteToDelete && (
        <Modal title="刪除這筆確認紀錄？" onClose={() => setNoteToDelete(null)}>
          <p className="modal-description">刪除後無法復原。</p>
          <div className="modal-actions"><button className="secondary-button" onClick={() => setNoteToDelete(null)}>取消</button><button className="danger-button" onClick={() => { setSavedNotes((current) => current.filter((note) => note.id !== noteToDelete)); setNoteToDelete(null); }}>確認刪除</button></div>
        </Modal>
      )}
    </div>
  );
}

function BlendRecordPage({
  client,
  draft,
  published,
  readOnly,
  materialOptions,
  onBack,
  onChange,
  onPublish,
  onDeleteDraft,
}: {
  client: Client;
  draft: BlendDraft;
  published?: PublishedBlend;
  readOnly: boolean;
  materialOptions: string[];
  onBack: () => void;
  onChange: (draft: BlendDraft) => void;
  onPublish: (draft: BlendDraft) => void;
  onDeleteDraft: () => void;
}) {
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [deleteDraftModalOpen, setDeleteDraftModalOpen] = useState(false);
  const [commonReminderOpen, setCommonReminderOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<(typeof BLEND_SECTION_NAV)[number]["id"]>("blend-summary");
  const [draftSaveStatus, setDraftSaveStatus] = useState<"saving" | "saved">("saved");

  useEffect(() => {
    if (readOnly) return;
    setDraftSaveStatus("saving");
    const saveTimer = window.setTimeout(() => setDraftSaveStatus("saved"), 450);
    return () => window.clearTimeout(saveTimer);
  }, [draft, readOnly]);

  if (readOnly && published) {
    return <PublishedBlendView client={client} blend={published} onBack={onBack} />;
  }

  const targetOilMl = (Number(draft.volume) || 0) * (Number(draft.concentration) || 0) / 100;
  const targetDrops = targetOilMl * (Number(draft.dropsPerMl) || 0);
  const enteredDrops = draft.oils.reduce((total, oil) => total + (Number(oil.amount) || 0), 0);
  const enteredOilMl = draft.dropsPerMl ? enteredDrops / draft.dropsPerMl : 0;
  const enteredConcentration = draft.volume ? enteredOilMl / draft.volume * 100 : 0;
  const usageHint = draft.productType === "乳液" || draft.productType === "乳霜"
    ? "例如：每次約一顆珍珠大小"
    : draft.productType === "薰香"
      ? "例如：每次使用 20–30 分鐘"
    : draft.productType === "空間噴霧"
      ? "例如：每次 2–3 下"
      : draft.productType === "嗅吸棒"
        ? "例如：距離鼻前輕嗅 2–3 次"
        : "例如：每次約 1–2 滴管量";

  function updateRoot<K extends keyof BlendDraft>(key: K, value: BlendDraft[K]) {
    onChange({ ...draft, [key]: value });
  }

  function updateIngredient(group: "bases" | "oils", id: string, patchValue: Partial<BlendIngredient>) {
    updateRoot(group, draft[group].map((item) => item.id === id ? { ...item, ...patchValue } : item));
  }

  function addOil() {
    updateRoot("oils", [
      ...draft.oils,
      { id: `oil-${Date.now()}`, name: "", amount: 0, unit: "滴", reason: "" },
    ]);
  }

  function updateCare(key: keyof CareContent, value: string) {
    updateRoot("care", { ...draft.care, [key]: value });
  }

  function updateProductType(productType: string) {
    const currentTemplate = getProductCareTemplate(draft.productType);
    const nextTemplate = getProductCareTemplate(productType);
    const nextCare = { ...draft.care };

    (["cautions", "discomfort", "storage"] as CareTemplateField[]).forEach((field) => {
      const currentValue = draft.care[field];
      if (!currentValue.trim() || currentValue === currentTemplate[field]) {
        nextCare[field] = nextTemplate[field];
      }
    });

    onChange({ ...draft, productType, care: nextCare });
  }

  function restoreTemplateField(field: CareTemplateField) {
    const template = getProductCareTemplate(draft.productType)[field];
    if (draft.care[field] === template) return;
    const labels: Record<CareTemplateField, string> = {
      cautions: "注意事項",
      discomfort: "使用後若感到不舒服",
      storage: "保存方式",
    };
    const shouldRestore = window.confirm(`恢復「${labels[field]}」的${draft.productType}預設文字？目前已編輯的內容會被取代。`);
    if (shouldRestore) updateCare(field, template);
  }

  function insertCommonReminder(reminder: string) {
    const current = draft.care.personalReminder.trim();
    updateCare("personalReminder", current ? `${current}\n${reminder}` : reminder);
    setCommonReminderOpen(false);
  }

  return (
    <div className="page-container blend-page">
      <button className="back-link" onClick={onBack}>← 返回個案工作中心</button>
      <section className="page-heading split-heading blend-heading">
        <div>
          <h1>建立調油紀錄</h1>
          <p>{client.name}</p>
        </div>
        <div className="draft-heading-actions">
          <span className={`draft-badge${draftSaveStatus === "saving" ? " is-saving" : ""}`} aria-live="polite">{draftSaveStatus === "saving" ? "儲存中…" : "已自動儲存草稿"}</span>
          <button className="delete-draft-button" onClick={() => setDeleteDraftModalOpen(true)}>刪除草稿</button>
        </div>
      </section>

      <nav className="blend-tabs" role="tablist" aria-label="調油紀錄內容">
        {BLEND_SECTION_NAV.map((item) => (
          <button
            type="button"
            role="tab"
            id={`${item.id}-tab`}
            className={activeSection === item.id ? "active" : ""}
            aria-selected={activeSection === item.id}
            aria-controls={`${item.id}-panel`}
            key={item.id}
            onClick={() => setActiveSection(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {activeSection === "blend-summary" && <section id="blend-summary-panel" className="blend-tab-panel" role="tabpanel" aria-labelledby="blend-summary-tab">
        <div className="blend-section-head"><h2>配方概要</h2></div>
        <div className="blend-surface form-grid blend-summary-grid">
          <label className="field"><span>日期</span><input type="date" value={draft.date} onChange={(event) => updateRoot("date", event.target.value)} /></label>
          <label className="field"><span>個案</span><input value={client.name} readOnly /></label>
          <label className="field full-field"><span>產品名稱</span><input value={draft.productName} onChange={(event) => updateRoot("productName", event.target.value)} /></label>
          <label className="field"><span>產品類型</span><select value={draft.productType} onChange={(event) => updateProductType(event.target.value)}><option>按摩油</option><option>乳霜</option><option>乳液</option><option>薰香</option><option>空間噴霧</option><option>嗅吸棒</option></select></label>
          <label className="field"><span>成品容量（mL）</span><input type="number" min="0" step="1" value={draft.volume} onChange={(event) => updateRoot("volume", Number(event.target.value))} /></label>
          <label className="field"><span>目標精油濃度（%）</span><input type="number" min="0" step="0.1" value={draft.concentration} onChange={(event) => updateRoot("concentration", Number(event.target.value))} /></label>
          <label className="field"><span>{draft.productType === "空間噴霧" || draft.productType === "薰香" ? "使用空間" : "使用部位"}</span><input value={draft.bodyParts} onChange={(event) => updateRoot("bodyParts", event.target.value)} /></label>
          <label className="field full-field"><span>使用情境</span><input value={draft.context} onChange={(event) => updateRoot("context", event.target.value)} /></label>
        </div>
      </section>}

      {activeSection === "blend-materials" && <section id="blend-materials-panel" className="blend-tab-panel" role="tabpanel" aria-labelledby="blend-materials-tab">
        <div className="blend-section-head"><h2>基底與原料</h2></div>
        <datalist id="material-options">{materialOptions.map((material) => <option value={material} key={material} />)}</datalist>
        <div className="blend-surface materials-surface">
          <div className="material-group-head"><div><h3>基底</h3></div></div>
          {draft.bases.map((item) => (
            <div className="material-row base-material-row" key={item.id}>
              <label className="field material-name"><span>搜尋原料庫</span><input list="material-options" value={item.name} onChange={(event) => updateIngredient("bases", item.id, { name: event.target.value })} /></label>
              <label className="field material-amount"><span>使用量</span><div className="unit-input"><input type="number" min="0" step="0.1" value={item.amount} onChange={(event) => updateIngredient("bases", item.id, { amount: Number(event.target.value) })} /><b>{item.unit}</b></div></label>
              <label className="field material-reason"><span>使用原因</span><input value={item.reason} onChange={(event) => updateIngredient("bases", item.id, { reason: event.target.value })} /></label>
            </div>
          ))}

          <div className="material-group-head oil-group-head"><div><h3>精油</h3></div><button className="secondary-button secondary-action-button" onClick={addOil}>＋ 新增精油</button></div>
          {draft.oils.map((item, index) => (
            <div className="material-row" key={item.id}>
              <span className="material-index">{String(index + 1).padStart(2, "0")}</span>
              <label className="field material-name"><span>原料名稱</span><input list="material-options" value={item.name} onChange={(event) => updateIngredient("oils", item.id, { name: event.target.value })} placeholder="搜尋或輸入精油" /></label>
              <label className="field material-amount"><span>使用量</span><div className="unit-input"><input type="number" min="0" step="1" value={item.amount} onChange={(event) => updateIngredient("oils", item.id, { amount: Number(event.target.value) })} /><b>滴</b></div></label>
              <label className="field material-reason"><span>使用原因</span><input value={item.reason} onChange={(event) => updateIngredient("oils", item.id, { reason: event.target.value })} /></label>
              {draft.oils.length > 1 && <button className="remove-material" aria-label={`移除${item.name || `第 ${index + 1} 筆精油`}`} onClick={() => updateRoot("oils", draft.oils.filter((oil) => oil.id !== item.id))}>×</button>}
            </div>
          ))}

          <div className="calculation-card">
            <div className="calculation-head"><div><h3>濃度驗算</h3></div><p className="drop-basis-note">換算基準：<strong>{draft.dropsPerMl} 滴／mL</strong></p></div>
            <div className="calculation-grid">
              <div><span>目標精油總量</span><strong>{targetOilMl.toFixed(2)} mL</strong><small>{targetDrops.toFixed(1)} 滴</small></div>
              <div><span>目前輸入滴數</span><strong>{enteredDrops} 滴</strong><small>{enteredOilMl.toFixed(2)} mL</small></div>
              <div><span>依目前輸入換算濃度</span><strong>{enteredConcentration.toFixed(2)}%</strong><small>{draft.volume} mL 成品容量</small></div>
            </div>
          </div>
        </div>
      </section>}

      {activeSection === "blend-care" && <section id="blend-care-panel" className="blend-tab-panel" role="tabpanel" aria-labelledby="blend-care-tab">
        <div className="blend-section-head"><h2>芳香照護內容</h2></div>
        <div className="blend-surface care-form-grid">
          <label className="field full-field"><span>芳香照護方向</span><textarea rows={4} value={draft.care.direction} onChange={(event) => updateCare("direction", event.target.value)} /><small>可包含主要照護方向、適合使用情境，以及香氣給人的感受。</small></label>
          <div className="care-form-subheading full-field"><span>使用方式</span></div>
          <label className="field"><span>使用量</span><input value={draft.care.usageAmount} placeholder={usageHint} onChange={(event) => updateCare("usageAmount", event.target.value)} /></label>
          <label className="field"><span>{draft.productType === "空間噴霧" || draft.productType === "薰香" ? "使用空間" : "使用部位"}</span><input value={draft.care.usageParts} onChange={(event) => updateCare("usageParts", event.target.value)} /></label>
          <label className="field"><span>使用頻率</span><input value={draft.care.frequency} onChange={(event) => updateCare("frequency", event.target.value)} /></label>
          <label className="field"><span>使用時間</span><input value={draft.care.timing} onChange={(event) => updateCare("timing", event.target.value)} /></label>
          <label className="field full-field"><span>使用步驟</span><textarea rows={4} value={draft.care.steps} onChange={(event) => updateCare("steps", event.target.value)} /></label>
          <div className="care-form-subheading full-field"><span>提醒與保存</span></div>
          <div className="care-personal-reminder full-field">
            <label className="field"><span>個別提醒 <small>（選填）</small></span><textarea rows={3} value={draft.care.personalReminder} placeholder="填寫這位個案在本次照護中需要特別知道的提醒" onChange={(event) => updateCare("personalReminder", event.target.value)} /></label>
            <button className="care-inline-action" type="button" aria-expanded={commonReminderOpen} onClick={() => setCommonReminderOpen((current) => !current)}>＋ 插入常用文字</button>
            {commonReminderOpen && (
              <div className="common-reminder-options">
                <p>選擇後會插入文字框，仍可繼續修改。</p>
                <div>{COMMON_PERSONAL_REMINDERS.map((reminder) => <button type="button" key={reminder} onClick={() => insertCommonReminder(reminder)}>{reminder}</button>)}</div>
              </div>
            )}
          </div>
          <div className="field full-field care-template-field">
            <div className="care-template-label"><label htmlFor="care-cautions">注意事項</label><button type="button" disabled={draft.care.cautions === getProductCareTemplate(draft.productType).cautions} onClick={() => restoreTemplateField("cautions")}>恢復預設文字</button></div>
            <textarea id="care-cautions" rows={4} value={draft.care.cautions} onChange={(event) => updateCare("cautions", event.target.value)} />
          </div>
          <div className="field full-field care-template-field">
            <div className="care-template-label"><label htmlFor="care-discomfort">使用後若感到不舒服</label><button type="button" disabled={draft.care.discomfort === getProductCareTemplate(draft.productType).discomfort} onClick={() => restoreTemplateField("discomfort")}>恢復預設文字</button></div>
            <textarea id="care-discomfort" rows={3} value={draft.care.discomfort} onChange={(event) => updateCare("discomfort", event.target.value)} />
          </div>
          <div className="field care-template-field">
            <div className="care-template-label"><label htmlFor="care-storage">保存方式</label><button type="button" disabled={draft.care.storage === getProductCareTemplate(draft.productType).storage} onClick={() => restoreTemplateField("storage")}>恢復預設文字</button></div>
            <textarea id="care-storage" rows={3} value={draft.care.storage} onChange={(event) => updateCare("storage", event.target.value)} />
          </div>
          <label className="field"><span>使用期限</span><textarea rows={3} value={draft.care.shelfLife} onChange={(event) => updateCare("shelfLife", event.target.value)} /></label>
        </div>
      </section>}

      {activeSection === "blend-publish" && <section id="blend-publish-panel" className="blend-tab-panel publish-section" role="tabpanel" aria-labelledby="blend-publish-tab">
        <div className="blend-section-head"><h2>預覽與發佈</h2></div>
        <CareBookPreview blend={draft} />
        <div className="publish-action-bar"><button className="primary-button" onClick={() => setPublishModalOpen(true)} disabled={!draft.productName.trim()}>發布</button></div>
      </section>}

      {publishModalOpen && (
        <Modal title="確定發布這筆芳香照護？" onClose={() => setPublishModalOpen(false)}>
          <p className="modal-description">發布後將保存為正式紀錄。</p>
          <div className="modal-actions"><button className="secondary-button" onClick={() => setPublishModalOpen(false)}>取消</button><button className="primary-button" onClick={() => onPublish(draft)}>確認發布</button></div>
        </Modal>
      )}

      {deleteDraftModalOpen && (
        <Modal title="確定刪除這筆未發布的調油草稿嗎？" onClose={() => setDeleteDraftModalOpen(false)}>
          <p className="modal-description">刪除後無法復原。</p>
          <div className="modal-actions"><button className="secondary-button" onClick={() => setDeleteDraftModalOpen(false)}>取消</button><button className="danger-button" onClick={onDeleteDraft}>刪除草稿</button></div>
        </Modal>
      )}
    </div>
  );
}

function PublishedBlendView({ client, blend, onBack }: { client: Client; blend: PublishedBlend; onBack: () => void }) {
  const enteredDrops = blend.oils.reduce((total, oil) => total + oil.amount, 0);
  const [activeTab, setActiveTab] = useState<"record" | "care-book">("record");
  return (
    <div className="page-container blend-page published-blend-page">
      <button className="back-link" onClick={onBack}>← 返回上一頁</button>
      <section className="page-heading split-heading published-heading">
        <div><div className="published-title-row"><h1>{blend.productName}</h1><span className="published-status">已發布</span></div><p>{client.name}・{blend.publishedAt}</p><p className="published-content-note">此為當時發布的內容。</p></div>
      </section>

      <nav className="blend-tabs published-blend-tabs" role="tablist" aria-label="已發布調油紀錄內容">
        <button type="button" role="tab" id="published-record-tab" aria-selected={activeTab === "record"} aria-controls="published-record-panel" className={activeTab === "record" ? "active" : ""} onClick={() => setActiveTab("record")}>調油紀錄</button>
        <button type="button" role="tab" id="published-care-book-tab" aria-selected={activeTab === "care-book"} aria-controls="published-care-book-panel" className={activeTab === "care-book" ? "active" : ""} onClick={() => setActiveTab("care-book")}>芳香照護書</button>
      </nav>

      {activeTab === "record" && <section id="published-record-panel" className="blend-tab-panel published-record-panel" role="tabpanel" aria-labelledby="published-record-tab">
        <section className="read-section"><div className="section-heading"><h2>配方概要</h2></div><dl className="read-summary-grid"><div><dt>日期</dt><dd>{blend.date.replaceAll("-", "／")}</dd></div><div><dt>個案</dt><dd>{client.name}</dd></div><div><dt>產品名稱</dt><dd>{blend.productName}</dd></div><div><dt>產品類型</dt><dd>{blend.productType}</dd></div><div><dt>成品容量</dt><dd>{blend.volume} mL</dd></div><div><dt>目標精油濃度</dt><dd>{blend.concentration}%</dd></div><div><dt>滴數換算基準</dt><dd>{blend.dropsPerMl} 滴／mL</dd></div><div><dt>{blend.productType === "空間噴霧" || blend.productType === "薰香" ? "使用空間" : "使用部位"}</dt><dd>{blend.bodyParts}</dd></div><div className="read-full"><dt>使用情境</dt><dd>{blend.context}</dd></div></dl></section>

        <section className="read-section"><div className="section-heading"><h2>基底與原料</h2></div><div className="read-material-table"><div className="read-material-head"><span>原料</span><span>使用量</span><span>使用原因</span></div>{[...blend.bases, ...blend.oils].map((item) => <div className="read-material-row" key={item.id}><strong>{item.name}</strong><span>{item.amount} {item.unit}</span><p>{item.reason}</p></div>)}</div><p className="read-calculation">本筆精油共 {enteredDrops} 滴；換算基準為 {blend.dropsPerMl} 滴／mL。</p></section>
      </section>}

      {activeTab === "care-book" && <section id="published-care-book-panel" className="blend-tab-panel published-care-book-panel" role="tabpanel" aria-labelledby="published-care-book-tab">
        <div className="section-heading"><h2>芳香照護書</h2></div>
        <CareBookPreview blend={blend} />
      </section>}
    </div>
  );
}

function CareBookPreview({ blend }: { blend: BlendDraft }) {
  const materialNames = [...blend.bases, ...blend.oils].map((item) => item.name).filter(Boolean);
  const combinedCautions = [blend.care.cautions.trim(), blend.care.discomfort.trim()].filter(Boolean).join("\n");
  const usageAreaLabel = blend.productType === "空間噴霧" || blend.productType === "薰香" ? "使用空間" : "使用部位";
  const display = (value: string) => value.trim() || "尚未填寫";
  const careDirection = [blend.care.direction.trim(), blend.care.aroma.trim()].filter(Boolean).join("\n\n");
  return (
    <div className="care-book-preview">
      <div className="care-book-cover"><span>PERSONAL AROMA CARE</span><h2>{blend.productName || "未命名芳香照護"}</h2><p className="care-book-meta">{blend.productType}・{blend.volume} mL・調配於 {blend.date.replaceAll("-", "／")}</p></div>
      <section>
        <p className="care-book-label">芳香照護方向</p>
        <p className="care-book-preline">{display(careDirection)}</p>
      </section>
      <section>
        <p className="care-book-label">使用方式</p>
        <dl className="care-book-detail-grid">
          <div><dt>使用量</dt><dd>{display(blend.care.usageAmount)}</dd></div>
          <div><dt>{usageAreaLabel}</dt><dd>{display(blend.care.usageParts)}</dd></div>
          <div><dt>使用頻率</dt><dd>{display(blend.care.frequency)}</dd></div>
          <div><dt>使用時間</dt><dd>{display(blend.care.timing)}</dd></div>
        </dl>
        <div className="care-book-steps"><strong>使用步驟</strong><p>{display(blend.care.steps)}</p></div>
      </section>
      {blend.care.personalReminder.trim() && <section className="care-book-emphasis"><p className="care-book-label">個別提醒</p><p>{blend.care.personalReminder}</p></section>}
      <section>
        <p className="care-book-label">注意事項</p>
        <p className="care-book-preline">{combinedCautions || "尚未填寫"}</p>
      </section>
      <section>
        <p className="care-book-label">產品資訊與成分</p>
        <dl className="care-book-product-list">
          <div><dt>產品類型</dt><dd>{blend.productType}</dd></div>
          <div><dt>成品容量</dt><dd>{blend.volume} mL</dd></div>
          <div><dt>調配日期</dt><dd>{blend.date.replaceAll("-", "／")}</dd></div>
          <div><dt>主要原料</dt><dd>{materialNames.join("、") || "依芳療師發布內容顯示"}</dd></div>
        </dl>
      </section>
      <section>
        <p className="care-book-label">保存與期限</p>
        <dl className="care-book-storage-grid"><div><dt>保存方式</dt><dd>{display(blend.care.storage)}</dd></div><div><dt>使用期限</dt><dd>{display(blend.care.shelfLife)}</dd></div></dl>
      </section>
      <section className="care-book-feedback-guide"><p className="care-book-label">使用回饋</p><p>使用一段時間後，可於「使用回饋」查看或留下這筆照護的使用感受。</p></section>
      <footer>本內容為個人芳香照護紀錄，不取代醫療診斷或治療。</footer>
    </div>
  );
}

function FeedbackListPage({
  feedbacks,
  clients,
  tab,
  query,
  onTabChange,
  onQueryChange,
  onOpen,
}: {
  feedbacks: FeedbackRecord[];
  clients: Client[];
  tab: "尚未查看" | "已查看";
  query: string;
  onTabChange: (tab: "尚未查看" | "已查看") => void;
  onQueryChange: (query: string) => void;
  onOpen: (feedbackId: string) => void;
}) {
  const [pageByTab, setPageByTab] = useState<Record<"尚未查看" | "已查看", number>>({ "尚未查看": 1, "已查看": 1 });
  const pageSize = 10;
  const normalizedQuery = query.trim().toLowerCase();
  const tabFeedbacks = feedbacks.filter((feedback) => tab === "已查看" ? feedback.viewed : !feedback.viewed);
  const filteredFeedbacks = tabFeedbacks.filter((feedback) => {
    const clientName = clients.find((client) => client.id === feedback.clientId)?.name ?? "";
    return !normalizedQuery || `${clientName} ${feedback.productName}`.toLowerCase().includes(normalizedQuery);
  });
  const totalPages = Math.max(1, Math.ceil(filteredFeedbacks.length / pageSize));
  const currentPage = Math.min(pageByTab[tab], totalPages);
  const visibleFeedbacks = filteredFeedbacks.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function setCurrentPage(page: number) {
    setPageByTab((current) => ({ ...current, [tab]: page }));
  }

  return (
    <div className="page-container feedback-list-page">
      <section className="page-heading"><h1>使用回饋</h1></section>
      <section className="list-panel feedback-list-panel">
        <div className="list-toolbar feedback-toolbar">
          <div className="segments feedback-tabs" role="tablist" aria-label="回饋狀態"><button className={tab === "尚未查看" ? "active" : ""} onClick={() => onTabChange("尚未查看")}>尚未查看</button><button className={tab === "已查看" ? "active" : ""} onClick={() => onTabChange("已查看")}>已查看</button></div>
          <label className="search-box"><span aria-hidden="true">⌕</span><span className="sr-only">搜尋回饋</span><input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="搜尋個案或產品" />{query && <button aria-label="清除搜尋" onClick={() => onQueryChange("")}>×</button>}</label>
        </div>
        <div className="feedback-list-count">共 {tabFeedbacks.length} 筆</div>
        <div className="feedback-table-head"><span>個案／產品</span><span>整體使用感受</span><span>香氣感受</span><span>不舒服</span><span>希望調整</span><span>送出時間</span><span /></div>
        {visibleFeedbacks.length > 0 ? visibleFeedbacks.map((feedback) => {
          const client = clients.find((item) => item.id === feedback.clientId);
          return (
            <button className={`feedback-table-row ${feedback.discomfort ? "feedback-attention" : ""}`} key={feedback.id} onClick={() => onOpen(feedback.id)}>
              <span className="feedback-product-cell"><strong>{client?.name ?? "示範個案"}</strong><small>{feedback.productName}</small></span>
              <span>{feedback.overall}</span><span>{feedback.aroma}</span><span>{feedback.discomfort ? "有，已補充說明" : "沒有"}</span><span>{feedback.adjustment}</span><time>{feedback.submittedAt}</time><Chevron />
            </button>
          );
        }) : <div className="empty-list"><span className="empty-symbol">✓</span><strong>{query ? "找不到符合的回饋" : `尚無${tab}的使用回饋`}</strong><p>{query ? "請調整搜尋內容後再試一次。" : "新的回饋送出後會顯示在這裡。"}</p></div>}
        {filteredFeedbacks.length > pageSize && (
          <nav className="feedback-pagination" aria-label={`${tab}分頁`}>
            <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}>上一頁</button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => <button className={page === currentPage ? "active" : ""} aria-current={page === currentPage ? "page" : undefined} key={page} onClick={() => setCurrentPage(page)}>{page}</button>)}
            <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}>下一頁</button>
          </nav>
        )}
      </section>
    </div>
  );
}

function FeedbackDetailPage({
  feedback,
  client,
  internalNotes,
  backLabel,
  historicalReadOnly = false,
  onBack,
  onAddNote,
  onDeleteNote,
  onMarkViewed,
  onOpenBlend,
  onOpenClient,
}: {
  feedback: FeedbackRecord;
  client: Client;
  internalNotes: InternalNote[];
  backLabel: string;
  historicalReadOnly?: boolean;
  onBack: () => void;
  onAddNote: (content: string) => void;
  onDeleteNote: (noteId: string) => void;
  onMarkViewed: () => void;
  onOpenBlend: () => void;
  onOpenClient: () => void;
}) {
  const [noteDraft, setNoteDraft] = useState("");
  const [noteEditorOpen, setNoteEditorOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const answers = [
    { question: "1. 整體使用感受如何？", answer: feedback.overall },
    { question: "2. 對香氣的感受如何？", answer: feedback.aroma },
    { question: "4. 希望調整哪些地方？", answer: feedback.adjustment },
    { question: "5. 還有其他想告訴芳療師的事嗎？", answer: feedback.other },
  ];

  function saveNote() {
    const content = noteDraft.trim();
    if (!content) return;
    onAddNote(content);
    setNoteDraft("");
    setNoteEditorOpen(false);
  }

  return (
    <div className="page-container feedback-detail-page">
      <button className="back-link" onClick={onBack}>← {backLabel}</button>
      <section className="page-heading feedback-detail-heading"><h1>使用回饋詳情</h1><p>{client.name}・送出於 {feedback.submittedAt}</p></section>

      <section className="feedback-product-summary">
        <div className="feedback-product-title"><p className="eyebrow">對應調油紀錄</p><h2>{feedback.productName}</h2><small className="feedback-record-linkage">此回饋只對應 {feedback.productDate} 發布的這一筆產品</small></div>
        <dl>
          <div><dt>日期</dt><dd>{feedback.productDate}</dd></div>
          <div><dt>類型</dt><dd>{feedback.productType}</dd></div>
          <div><dt>容量</dt><dd>{feedback.volume}</dd></div>
          <div><dt>濃度</dt><dd>{feedback.concentration}</dd></div>
        </dl>
        <div className="feedback-summary-actions"><button className="outline-button" onClick={onOpenClient}>查看個案資料</button><button className="secondary-button feedback-soft-button" onClick={onOpenBlend}>查看完整調油紀錄</button></div>
      </section>

      <section className="feedback-answer-section">
        <div className="section-heading"><h2>使用回饋</h2></div>
        <div className="feedback-answer-list">
          {answers.slice(0, 2).map((item) => <article key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></article>)}
          <article className={feedback.discomfort ? "feedback-answer-attention" : undefined}>
            <h3>3. 使用後是否有不舒服？</h3>
            <p>{feedback.discomfort ? "有" : "沒有"}</p>
            {feedback.discomfort && (
              <dl className="feedback-discomfort-details">
                <div><dt>情況</dt><dd>{feedback.discomfortSituation || feedback.discomfortDetail}</dd></div>
                {feedback.discomfortArea && <div><dt>部位</dt><dd>{feedback.discomfortArea}</dd></div>}
                {feedback.discomfortTiming && <div><dt>時間</dt><dd>{feedback.discomfortTiming}</dd></div>}
              </dl>
            )}
          </article>
          {answers.slice(2).map((item) => <article key={item.question}><h3>{item.question}</h3><p>{item.answer}</p></article>)}
        </div>
      </section>

      <section className="feedback-note-section">
        <div className="feedback-note-heading"><h2>內部紀錄</h2>{!historicalReadOnly && !noteEditorOpen && <button className="outline-button" onClick={() => setNoteEditorOpen(true)}>＋ 新增紀錄</button>}</div>
        <div className="feedback-note-surface">
          {!historicalReadOnly && noteEditorOpen && (
            <div className="feedback-note-editor">
              <label className="field"><span>新增紀錄</span><textarea rows={4} value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="輸入紀錄內容……" /></label>
              <div className="feedback-note-actions"><button className="text-button" onClick={() => { setNoteDraft(""); setNoteEditorOpen(false); }}>取消</button><button className="secondary-button" onClick={saveNote} disabled={!noteDraft.trim()}>儲存紀錄</button></div>
            </div>
          )}
          {internalNotes.length > 0 ? (
            <div className="feedback-note-list">
              {internalNotes.map((note) => <article key={note.id}><div className="feedback-note-meta"><time>{note.time}</time>{!historicalReadOnly && <button className="record-delete-button" onClick={() => setNoteToDelete(note.id)}>刪除</button>}</div><p>{note.content}</p></article>)}
            </div>
          ) : !noteEditorOpen ? <p className="feedback-note-empty">尚無內部紀錄。</p> : null}
        </div>
      </section>

      {!historicalReadOnly && <section className="feedback-review-footer">
        <div><span>查看狀態</span>{feedback.viewed ? <strong>✓ 已查看{feedback.viewedAt ? ` · ${feedback.viewedAt}` : ""}</strong> : <strong>尚未查看</strong>}</div>
        {feedback.viewed ? <button className="outline-button" onClick={onBack}>{backLabel}</button> : <button className="primary-button" onClick={onMarkViewed}>標記為已查看</button>}
      </section>}

      {!historicalReadOnly && noteToDelete && (
        <Modal title="刪除這筆內部紀錄？" onClose={() => setNoteToDelete(null)}>
          <p className="modal-description">刪除後無法復原。</p>
          <div className="modal-actions"><button className="secondary-button" onClick={() => setNoteToDelete(null)}>取消</button><button className="danger-button" onClick={() => { onDeleteNote(noteToDelete); setNoteToDelete(null); }}>確認刪除</button></div>
        </Modal>
      )}
    </div>
  );
}

function ClientExperience({
  view,
  loggedIn,
  client,
  blend,
  blends,
  feedbacks,
  historicalServices,
  activeHistoryService,
  activeHistoryBlendId,
  pastCareBlend,
  feedbackBlend,
  questionnaire,
  questionnaireStarted,
  questionnaireSubmitted,
  questionnaireSubmittedAt,
  questionnaireStep,
  questionnaireReviewing,
  questionnaireEditingStep,
  physiologyUpdateRequired,
  updateStarted,
  updateProgress,
  updateDraft,
  carryForwardModes,
  previousQuestionnaireDate,
  careViewed,
  careTab,
  feedbackForm,
  feedbackSubmitted,
  latestFeedbackForm,
  latestFeedbackSubmitted,
  profile,
  profileDraft,
  profileEditing,
  profileChanges,
  onSwitchRole,
  onLogin,
  onLogout,
  onNavigate,
  onStartQuestionnaire,
  onQuestionnaireChange,
  onQuestionnaireStepChange,
  onQuestionnaireReviewChange,
  onQuestionnaireEditingStepChange,
  onQuestionnaireSubmit,
  onStartPhysiologyUpdate,
  onUpdateProgressChange,
  onUpdateDraftChange,
  onCarryForwardModeChange,
  onSubmitPhysiologyUpdate,
  onOpenCare,
  onCareTabChange,
  onOpenPastCare,
  onClosePastCare,
  onOpenFeedback,
  onOpenHistoryService,
  onSelectHistoryBlend,
  onCloseHistoryBlend,
  onFeedbackChange,
  onFeedbackSubmit,
  onBeginProfileEdit,
  onProfileDraftChange,
  onCancelProfileEdit,
  onSaveProfile,
}: {
  view: View;
  loggedIn: boolean;
  client: Client;
  blend?: PublishedBlend;
  blends: PublishedBlend[];
  feedbacks: FeedbackRecord[];
  historicalServices: HistoricalService[];
  activeHistoryService?: HistoricalService;
  activeHistoryBlendId: string | null;
  pastCareBlend?: PublishedBlend;
  feedbackBlend?: PublishedBlend;
  questionnaire: QuestionnaireData;
  questionnaireStarted: boolean;
  questionnaireSubmitted: boolean;
  questionnaireSubmittedAt?: string;
  questionnaireStep: number;
  questionnaireReviewing: boolean;
  questionnaireEditingStep: number | null;
  physiologyUpdateRequired: boolean;
  updateStarted: boolean;
  updateProgress: ReturningQuestionnaireProgress;
  updateDraft: QuestionnaireData;
  carryForwardModes: CarryForwardModes;
  previousQuestionnaireDate?: string;
  careViewed: boolean;
  careTab: ClientCareTab;
  feedbackForm: ClientFeedbackForm;
  feedbackSubmitted: boolean;
  latestFeedbackForm: ClientFeedbackForm;
  latestFeedbackSubmitted: boolean;
  profile: ClientProfile;
  profileDraft: ClientProfile;
  profileEditing: boolean;
  profileChanges: ProfileChange[];
  onSwitchRole: (role: DemoRole) => void;
  onLogin: () => void;
  onLogout: () => void;
  onNavigate: (view: View) => void;
  onStartQuestionnaire: () => void;
  onQuestionnaireChange: <K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) => void;
  onQuestionnaireStepChange: (step: number) => void;
  onQuestionnaireReviewChange: (reviewing: boolean) => void;
  onQuestionnaireEditingStepChange: (step: number | null) => void;
  onQuestionnaireSubmit: () => void;
  onStartPhysiologyUpdate: () => void;
  onUpdateProgressChange: (progress: ReturningQuestionnaireProgress) => void;
  onUpdateDraftChange: <K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) => void;
  onCarryForwardModeChange: (section: CarryForwardSection, mode: "unchanged" | "edit") => void;
  onSubmitPhysiologyUpdate: () => void;
  onOpenCare: (tab?: ClientCareTab) => void;
  onCareTabChange: (tab: ClientCareTab) => void;
  onOpenPastCare: (blendId: string) => void;
  onClosePastCare: () => void;
  onOpenFeedback: (blendId?: string) => void;
  onOpenHistoryService: (serviceId: string) => void;
  onSelectHistoryBlend: (blendId: string | null) => void;
  onCloseHistoryBlend: () => void;
  onFeedbackChange: (form: ClientFeedbackForm) => void;
  onFeedbackSubmit: () => void;
  onBeginProfileEdit: () => void;
  onProfileDraftChange: (profile: ClientProfile) => void;
  onCancelProfileEdit: () => void;
  onSaveProfile: () => void;
}) {
  const showPrivacy = view === "client-privacy";
  const showLogin = !loggedIn || view === "client-login";
  const currentView = showLogin && !showPrivacy ? "client-login" : view;
  const openPhysiologyUpdate = () => onNavigate("client-update-physiology");
  const fillingUpdate = currentView === "client-update-physiology" && updateStarted;
  const editingUpdateProfile = currentView === "client-update-profile";
  const questionnaireAction = !questionnaireSubmitted && client.status === "等待填寫生理概況"
    ? {
        label: physiologyUpdateRequired ? "更新生理概況" : questionnaireStarted ? "繼續填寫" : "填寫生理概況",
        onClick: physiologyUpdateRequired ? openPhysiologyUpdate : onStartQuestionnaire,
      }
    : undefined;

  return (
    <div className={`client-app ${loggedIn ? "client-app-logged-in" : ""}${fillingUpdate ? " client-app-filling-update" : ""}`}>
      <header className="client-topbar">
        <button className="client-brand" onClick={() => onNavigate(loggedIn ? "client-home" : "client-login")}>
          <span aria-hidden="true">香</span>
          <strong>個人芳香照護紀錄</strong>
        </button>
        <DemoRoleSwitch role="client" onSwitch={onSwitchRole} />
      </header>

      <main className="client-main">
        {currentView === "client-login" && (
          <ClientLoginPage onLogin={onLogin} onPrivacy={() => onNavigate("client-privacy")} />
        )}
        {currentView === "client-home" && loggedIn && (
          <ClientHomePage
            client={client}
            blend={blend}
            questionnaireStarted={questionnaireStarted}
            questionnaireSubmitted={questionnaireSubmitted}
            questionnaireSubmittedAt={questionnaireSubmittedAt}
            physiologyUpdateRequired={physiologyUpdateRequired}
            careViewed={careViewed}
            feedbackSubmitted={latestFeedbackSubmitted}
            onQuestionnaire={onStartQuestionnaire}
            onUpdateQuestionnaire={openPhysiologyUpdate}
            onOpenPhysiology={() => onOpenCare("physiology")}
            onOpenCare={() => onOpenCare("care-book")}
            onOpenFeedback={() => onOpenFeedback(blend?.id)}
          />
        )}
        {currentView === "client-physiology" && loggedIn && (
          <ClientQuestionnairePage
            data={questionnaire}
            step={questionnaireStep}
            reviewing={questionnaireReviewing}
            editingStep={questionnaireEditingStep}
            submitted={questionnaireSubmitted}
            onChange={onQuestionnaireChange}
            onStepChange={onQuestionnaireStepChange}
            onReviewChange={onQuestionnaireReviewChange}
            onEditingStepChange={onQuestionnaireEditingStepChange}
            onPrivacy={() => onNavigate("client-privacy")}
            onSubmit={onQuestionnaireSubmit}
            onBackHome={() => onNavigate("client-home")}
          />
        )}
        {currentView === "client-update-physiology" && loggedIn && physiologyUpdateRequired && (
          <ClientUpdatePhysiologyPage
            profile={profile}
            previous={questionnaire}
            previousDate={previousQuestionnaireDate}
            data={updateDraft}
            started={updateStarted}
            progress={updateProgress}
            carryForwardModes={carryForwardModes}
            onStart={onStartPhysiologyUpdate}
            onProgressChange={onUpdateProgressChange}
            onChange={onUpdateDraftChange}
            onCarryForwardModeChange={onCarryForwardModeChange}
            onEditProfile={() => {
              onCancelProfileEdit();
              onNavigate("client-update-profile");
            }}
            onPrivacy={() => onNavigate("client-update-privacy")}
            onSubmit={onSubmitPhysiologyUpdate}
            onBackHome={() => onNavigate("client-home")}
          />
        )}
        {currentView === "client-privacy" && (
          <ClientPrivacyPage onBack={() => onNavigate(loggedIn && questionnaireStarted ? "client-physiology" : "client-login")} />
        )}
        {currentView === "client-update-privacy" && <ClientPrivacyPage onBack={openPhysiologyUpdate} />}
        {currentView === "client-care" && loggedIn && (
          pastCareBlend
            ? <ClientPastCarePage client={client} blend={pastCareBlend} onBack={onClosePastCare} />
            : <ClientCarePage
                client={client}
                blend={blend}
                blends={blends}
                feedbacks={feedbacks}
                serviceActive={client.status !== "已完成"}
                questionnaire={questionnaire}
                questionnaireSubmitted={questionnaireSubmitted}
                questionnaireSubmittedAt={questionnaireSubmittedAt}
                questionnaireAction={questionnaireAction}
                feedbackForm={latestFeedbackForm}
                feedbackSubmitted={latestFeedbackSubmitted}
                activeTab={careTab}
                onTabChange={onCareTabChange}
                onOpenPastCare={onOpenPastCare}
                onFeedback={onOpenFeedback}
              />
        )}
        {currentView === "client-feedback" && loggedIn && (
          <ClientFeedbackPage blend={feedbackBlend} form={feedbackForm} submitted={feedbackSubmitted} onChange={onFeedbackChange} onSubmit={onFeedbackSubmit} onBack={() => onOpenCare(feedbackBlend && blend && feedbackBlend.id !== blend.id ? "records" : "feedback")} />
        )}
        {currentView === "client-history" && loggedIn && (
          <ClientHistoryPage
            historicalServices={historicalServices}
            onOpenService={onOpenHistoryService}
          />
        )}
        {currentView === "client-history-detail" && loggedIn && activeHistoryService && (
          <ClientHistoryDetailPage
            client={client}
            service={activeHistoryService}
            selectedBlendId={activeHistoryBlendId}
            onSelectBlend={onSelectHistoryBlend}
            onCloseBlend={onCloseHistoryBlend}
            onBack={() => onNavigate("client-history")}
          />
        )}
        {(currentView === "client-profile" || editingUpdateProfile) && loggedIn && (
          <ClientProfilePage
            profile={profile}
            draft={profileDraft}
            editing={profileEditing}
            changes={profileChanges}
            onEdit={onBeginProfileEdit}
            onDraftChange={onProfileDraftChange}
            onCancel={onCancelProfileEdit}
            onSave={onSaveProfile}
            onLogout={onLogout}
            onBackToQuestionnaire={editingUpdateProfile ? () => {
              onCancelProfileEdit();
              openPhysiologyUpdate();
            } : undefined}
          />
        )}
      </main>

      {loggedIn && currentView !== "client-login" && !fillingUpdate && (
        <ClientBottomNav view={editingUpdateProfile ? "client-profile" : currentView} onNavigate={onNavigate} onOpenCare={() => onOpenCare("care-book")} />
      )}
    </div>
  );
}

function ClientBottomNav({
  view,
  onNavigate,
  onOpenCare,
}: {
  view: View;
  onNavigate: (view: View) => void;
  onOpenCare: () => void;
}) {
  const items = [
    { label: "首頁", Icon: House, active: ["client-home", "client-update-physiology"].includes(view), action: () => onNavigate("client-home") },
    { label: "目前照護", Icon: HeartHandshake, active: ["client-care", "client-feedback"].includes(view), action: onOpenCare },
    { label: "歷次紀錄", Icon: History, active: ["client-history", "client-history-detail"].includes(view), action: () => onNavigate("client-history") },
    { label: "我的資料", Icon: UserRound, active: view === "client-profile", action: () => onNavigate("client-profile") },
  ];
  return (
    <nav className="client-bottom-nav" aria-label="個案底部導覽">
      {items.map((item) => (
        <button key={item.label} className={item.active ? "active" : ""} aria-current={item.active ? "page" : undefined} onClick={item.action}>
          <span aria-hidden="true"><item.Icon size={20} strokeWidth={1.8} /></span><small>{item.label}</small>
        </button>
      ))}
    </nav>
  );
}

function ClientLoginPage({ onLogin, onPrivacy }: { onLogin: () => void; onPrivacy: () => void }) {
  return (
    <div className="client-login-page">
      <section className="client-login-card">
        <span className="client-login-mark" aria-hidden="true">香</span>
        <p className="client-kicker">CLI-00・邀請入口</p>
        <h1>查看你的芳香照護紀錄</h1>
        <p>登入後可填寫本次生理概況、查看芳香照護內容，並針對每筆調油紀錄送出使用回饋。</p>
        <button className="line-login-button" onClick={onLogin}><span aria-hidden="true">LINE</span>使用 LINE 登入</button>
        <p className="client-login-note">這是 Prototype，點擊後會直接登入 Demo 個案，不會連接真實 LINE。</p>
        <button className="client-text-link" onClick={onPrivacy}>個人資料蒐集與使用說明</button>
      </section>
    </div>
  );
}

function ClientHomePage({
  client,
  blend,
  questionnaireStarted,
  questionnaireSubmitted,
  questionnaireSubmittedAt,
  physiologyUpdateRequired,
  careViewed,
  feedbackSubmitted,
  onQuestionnaire,
  onUpdateQuestionnaire,
  onOpenPhysiology,
  onOpenCare,
  onOpenFeedback,
}: {
  client: Client;
  blend?: PublishedBlend;
  questionnaireStarted: boolean;
  questionnaireSubmitted: boolean;
  questionnaireSubmittedAt?: string;
  physiologyUpdateRequired: boolean;
  careViewed: boolean;
  feedbackSubmitted: boolean;
  onQuestionnaire: () => void;
  onUpdateQuestionnaire: () => void;
  onOpenPhysiology: () => void;
  onOpenCare: () => void;
  onOpenFeedback: () => void;
}) {
  let title = questionnaireStarted ? "繼續填寫生理概況" : "開始填寫生理概況";
  let description = questionnaireStarted ? "已自動保留上次進度，可以從尚未完成的部分繼續。" : "請先提供這次照護需要的資料，約需 6–8 分鐘。";
  let actionLabel = questionnaireStarted ? "繼續填寫" : "開始填寫";
  let action = onQuestionnaire;
  let waiting = false;

  if (physiologyUpdateRequired) {
    title = "新的芳香照護已開始";
    description = "請確認目前的生理概況。";
    actionLabel = "更新生理概況";
    action = onUpdateQuestionnaire;
  } else if (questionnaireSubmitted && !blend) {
    title = "等待芳療師確認";
    description = "生理概況已送出，芳療師確認後會為你準備芳香照護內容。";
    actionLabel = "查看已送出生理概況";
    action = onOpenPhysiology;
    waiting = true;
  } else if (blend && client.status === "已完成") {
    title = "本次芳香照護已完成";
    description = "尚未填寫的使用回饋已關閉，你仍可以查看本次最新芳香照護內容。";
    actionLabel = "查看目前芳香照護";
    action = onOpenCare;
  } else if (blend && !careViewed) {
    title = "新的芳香照護已更新";
    description = `「${blend.productName}」已發布，請先閱讀這筆產品的使用方式與提醒。`;
    actionLabel = "查看目前芳香照護";
    action = onOpenCare;
  } else if (blend && !feedbackSubmitted) {
    title = "填寫使用回饋";
    description = "閱讀照護內容後，可針對這筆調油紀錄送出一次使用回饋。";
    actionLabel = "填寫使用回饋";
    action = onOpenFeedback;
  } else if (blend && feedbackSubmitted) {
    title = "查看服務紀錄";
    description = "使用回饋已送出。你仍可回來查看本次芳香照護內容。";
    actionLabel = "查看目前芳香照護";
    action = onOpenCare;
  }

  return (
    <div className="client-page client-home-page">
      <section className="client-welcome">
        <p className="client-kicker">CLI-01・個案首頁</p>
        <h1>{client.name}，你好</h1>
        <p>這裡會顯示你目前最需要完成的一件事。</p>
      </section>

      <section className={`client-primary-task ${waiting ? "is-waiting" : ""}`}>
        <h2>{title}</h2>
        <p className="client-task-description">{description}</p>
        {waiting && <span className="waiting-pill">已送出・等待確認</span>}
        {actionLabel && <button className="client-primary-button" onClick={action}>{actionLabel}</button>}
      </section>

      {blend && (
        <section className="client-quiet-section">
          <div className="client-section-title"><div><p>目前照護</p><h2>{blend.productName}</h2></div><button onClick={onOpenCare}>查看</button></div>
          <div className="client-care-summary"><span aria-hidden="true">香</span><div><strong>{blend.productType}・{blend.volume} mL</strong><p>{blend.care.direction}</p></div></div>
        </section>
      )}

      <section className="client-quiet-section">
        <div className="client-section-title"><div><p>最近紀錄</p><h2>本次服務</h2></div></div>
        <div className="client-recent-list">
          {questionnaireSubmitted
            ? <div><span>✓</span><p><strong>生理概況已送出</strong>{questionnaireSubmittedAt && <small>{questionnaireSubmittedAt}</small>}</p></div>
            : <div><span>○</span><p><strong>{physiologyUpdateRequired ? "等待更新生理概況" : "等待填寫生理概況"}</strong><small>本次服務</small></p></div>}
          {blend && <div><span>✓</span><p><strong>芳香照護已發布</strong><small>{blend.publishedAt}</small></p></div>}
          {feedbackSubmitted && <div><span>✓</span><p><strong>使用回饋已送出</strong><small>剛剛</small></p></div>}
        </div>
      </section>
    </div>
  );
}

function ClientPrivacyPage({ onBack }: { onBack: () => void }) {
  const sections = [
    { title: "蒐集哪些資料", body: "包含基本與聯絡資料、生活習慣、肌膚與過敏狀況、睡眠與壓力、生理狀況、用藥治療與手術紀錄、芳香照護需求及使用回饋。" },
    { title: "使用目的", body: "僅用於本次及後續芳香照護服務的資料確認、配方與照護內容建立、使用回饋追蹤及歷史紀錄保存。" },
    { title: "誰可以查看", body: "提供本次服務的芳療師可以查看；個案可查看自己的資料與已發布照護內容。" },
    { title: "保存方式", body: "每次送出的問卷、同意、已發布照護內容與回饋會依當時版本保存，不會被日後修改覆蓋。" },
    { title: "如何要求更正或刪除", body: "若要更正或刪除資料，請透過原本的 LINE 對話向芳療師提出。已完成服務的歷史紀錄會依適用規範處理。" },
    { title: "LINE Login 使用的登入資料", body: "正式版本預計只取得辨識登入所需的基本帳號資訊；本 Prototype 不會真的連接 LINE 或取得任何登入資料。" },
    { title: "第三方 AI 的使用", body: "若芳療師使用第三方 AI 協助整理，僅使用移除姓名、電話、Email、LINE ID 等識別資訊後的匿名化資料作為參考，且不由 AI 自動發布正式配方。" },
  ];
  return (
    <div className="client-page client-privacy-page">
      <button className="client-back-button" onClick={onBack}>← 返回</button>
      <header className="client-page-heading"><p className="client-kicker">CLI-P01</p><h1>個人資料蒐集與使用說明</h1><p>請在同意前閱讀資料如何被蒐集、使用與保存。</p></header>
      <div className="privacy-reading-list">
        {sections.map((section, index) => <section key={section.title}><span>{String(index + 1).padStart(2, "0")}</span><div><h2>{section.title}</h2><p>{section.body}</p></div></section>)}
      </div>
      <button className="client-secondary-button privacy-back" onClick={onBack}>我已閱讀，返回上一頁</button>
    </div>
  );
}

function ClientQuestionnairePage({
  data,
  step,
  reviewing,
  editingStep,
  submitted,
  onChange,
  onStepChange,
  onReviewChange,
  onEditingStepChange,
  onPrivacy,
  onSubmit,
  onBackHome,
}: {
  data: QuestionnaireData;
  step: number;
  reviewing: boolean;
  editingStep: number | null;
  submitted: boolean;
  onChange: <K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) => void;
  onStepChange: (step: number) => void;
  onReviewChange: (reviewing: boolean) => void;
  onEditingStepChange: (step: number | null) => void;
  onPrivacy: () => void;
  onSubmit: () => void;
  onBackHome: () => void;
}) {
  const [invalidQuestion, setInvalidQuestion] = useState<FirstQuestionnaireRequiredQuestion | null>(null);
  const showErrors = invalidQuestion?.step === step;
  const consentComplete = hasQuestionnaireConsent(data);

  useEffect(() => {
    if (!invalidQuestion || invalidQuestion.step !== step || reviewing) return;
    const field = document.getElementById(`first-questionnaire-${invalidQuestion.key}`);
    const control = field?.querySelector<HTMLElement>("textarea[aria-invalid='true']") ?? field?.querySelector("input");
    control?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  }, [invalidQuestion, reviewing, step]);

  function toggleList<K extends "lifestyle" | "skin" | "sleepIssues" | "physiology" | "careNeeds">(key: K, value: string) {
    const current = data[key];
    onChange(key, (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]) as QuestionnaireData[K]);
  }

  function validateQuestions(targetStep?: number) {
    const question = FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS.find((item) =>
      (targetStep === undefined || item.step === targetStep) && firstQuestionnaireIssue(item, data),
    );
    if (!question) {
      setInvalidQuestion(null);
      return true;
    }
    setInvalidQuestion({ ...question });
    onStepChange(question.step);
    if (reviewing) onEditingStepChange(question.step);
    onReviewChange(false);
    return false;
  }

  function goNext() {
    if (step === 7 && !consentComplete) return;
    if (!validateQuestions(step === 7 ? undefined : step)) return;
    if (step < 7) onStepChange(step + 1);
    else onReviewChange(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setInvalidQuestion(null);
    if (step === 0) onBackHome();
    else onStepChange(step - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function confirmEdit() {
    if (step === 7 && !consentComplete) return;
    if (!validateQuestions(step)) return;
    onEditingStepChange(null);
    onReviewChange(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (submitted) {
    return (
      <div className="client-page client-locked-page">
        <span aria-hidden="true">✓</span><p className="client-kicker">CLI-02・已送出</p><h1>生理概況已送出</h1><p>送出後不能自行修改，這份資料會依送出當時的版本保存。</p><button className="client-primary-button" onClick={onBackHome}>返回首頁</button>
      </div>
    );
  }

  if (reviewing) {
    return (
      <QuestionnaireReview
        data={data}
        onEdit={(targetStep) => {
          setInvalidQuestion(null);
          onStepChange(targetStep);
          onEditingStepChange(targetStep);
          onReviewChange(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onBack={() => {
          onEditingStepChange(null);
          onReviewChange(false);
        }}
        onSubmit={() => {
          if (validateQuestions() && consentComplete) onSubmit();
        }}
      />
    );
  }

  return (
    <div className="client-page questionnaire-page">
      <QuestionnaireStepHeading sections={CLIENT_QUESTION_SECTIONS} step={step} editing={editingStep !== null} />

      <section className="questionnaire-surface">
        {step === 0 && (
          <>
            <p className="first-questionnaire-guidance">這些資料只用於辨識本次服務與後續聯絡。</p>
            <div className="client-form-grid">
              <ClientInput label="姓名" value={data.name} onChange={(value) => onChange("name", value)} required />
              <QuestionBlock title="性別">
                <ChoiceRows name="gender" value={data.gender} options={["女性", "男性", "其他"]} onChange={(value) => onChange("gender", value)} />
                {data.gender === "其他" && <ClientInput label="請填寫性別" value={data.genderOther} onChange={(value) => onChange("genderOther", value)} />}
              </QuestionBlock>
              <ClientInput label="年齡" value={data.age} onChange={(value) => onChange("age", value)} suffix="歲" inputMode="numeric" />
              <ClientInput label="職業" value={data.occupation} onChange={(value) => onChange("occupation", value)} />
              <ClientInput label="電話" value={data.phone} onChange={(value) => onChange("phone", value)} inputMode="tel" />
              <ClientInput label="Email" value={data.email} onChange={(value) => onChange("email", value)} inputMode="email" />
              <ClientInput label={FIRST_QUESTIONNAIRE_LINE_ID_LABEL} value={data.lineId} onChange={(value) => onChange("lineId", value)} hint="供芳療師聯絡使用，若未設定可留白。" />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <p className="first-questionnaire-guidance">請依最近一個月的日常狀況選擇。</p>
            <QuestionBlock title="平常的飲食方式">
              <ChoiceRows name="diet" value={data.diet} options={["一般飲食", "蛋奶素", "全素", "海鮮素"]} onChange={(value) => onChange("diet", value)} />
            </QuestionBlock>
            <QuestionBlock title="符合你的生活習慣（可複選）">
              <ChoiceRows multiple values={data.lifestyle} options={["每天喝咖啡", "有飲酒習慣", "有吸菸習慣", "每週運動 1–2 次", "每週運動 3 次以上", "作息時間不固定"]} onToggle={(value) => toggleList("lifestyle", value)} />
            </QuestionBlock>
          </>
        )}

        {step === 2 && (
          <>
            <QuestionBlock title="目前的肌膚狀況（可複選）">
              <ChoiceRows multiple values={data.skin} options={["一般膚質", "偏乾", "偏油", "容易敏感", "有傷口或發炎部位"]} onToggle={(value) => toggleList("skin", value)} />
            </QuestionBlock>
          </>
        )}

        {step === 3 && (
          <>
            <p className="first-questionnaire-guidance">依最近兩週最常出現的狀況填寫即可。</p>
            <QuestionBlock title="最近的睡眠狀況">
              <ChoiceRows name="sleep" value={data.sleep} options={["大致睡得不錯", "偶爾睡不好", "經常睡不好"]} onChange={(value) => onChange("sleep", value)} />
            </QuestionBlock>
            <QuestionBlock title="較常遇到的睡眠情況（可複選）">
              <ChoiceRows multiple values={data.sleepIssues} options={["入睡需要較長時間", "夜間容易醒來", "太早醒來", "起床後仍覺得疲累", "其他"]} onToggle={(value) => toggleList("sleepIssues", value)} />
              {data.sleepIssues.includes("其他") && <ClientInput label="其他睡眠情況" value={data.sleepOther} onChange={(value) => onChange("sleepOther", value)} />}
            </QuestionBlock>
            <QuestionnaireStressField id="first-questionnaire-stress" stress={data.stress} onChange={(value) => onChange("stress", value)} />
            <ClientTextarea label="近期情緒或壓力補充（選填）" value={data.emotionNote} onChange={(value) => onChange("emotionNote", value)} />
          </>
        )}

        {step === 4 && (
          <>
            <QuestionBlock title="目前或近期的狀況（可複選）">
              <ChoiceRows multiple values={data.physiology} options={["肩頸容易緊繃", "容易頭痛", "消化狀況不穩定", "懷孕或哺乳中", "近期正在生理期", "有慢性疾病追蹤", "其他"]} onToggle={(value) => toggleList("physiology", value)} />
              {data.physiology.includes("其他") && <ClientTextarea label="其他生理狀況或提醒" value={data.physiologyOther} onChange={(value) => onChange("physiologyOther", value)} />}
            </QuestionBlock>
          </>
        )}

        {step === 5 && <p className="first-questionnaire-guidance">請提供與本次照護相關的資訊。若不清楚詳細名稱，可用自己的話描述，芳療師會親自確認。</p>}
        {FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS.filter((question) => question.step === step).map((question) => (
          <FirstQuestionnaireRequiredField key={question.key} question={question} data={data} showErrors={showErrors} onChange={onChange} />
        ))}

        {step === 6 && (
          <>
            <QuestionBlock title="希望的照護方向（可複選）">
              <ChoiceRows multiple values={data.careNeeds} options={["睡前放鬆", "舒緩工作後的緊繃感", "白天提振精神", "建立日常休息儀式", "其他"]} onToggle={(value) => toggleList("careNeeds", value)} />
              {data.careNeeds.includes("其他") && <ClientInput label="其他照護需求" value={data.careNeedsOther} onChange={(value) => onChange("careNeedsOther", value)} />}
            </QuestionBlock>
            <ClientInput label="喜歡的香氣或感覺" value={data.scentPreference} onChange={(value) => onChange("scentPreference", value)} />
            <ClientInput label="想避免的氣味" value={data.avoidScents} onChange={(value) => onChange("avoidScents", value)} />
            <ClientTextarea label="其他想讓芳療師知道的內容（選填）" value={data.additionalNote} onChange={(value) => onChange("additionalNote", value)} />
          </>
        )}

        {step === 7 && (
          <QuestionnaireConsentFields data={data} onChange={onChange} onPrivacy={onPrivacy} />
        )}
      </section>

      {editingStep !== null ? (
        <footer className="questionnaire-actions questionnaire-edit-actions">
          <button className="client-primary-button" onClick={confirmEdit} disabled={step === 7 && !consentComplete}>確認修改</button>
        </footer>
      ) : (
        <footer className="questionnaire-actions">
          <button className="client-secondary-button" onClick={goBack}>{step === 0 ? "返回首頁" : "上一步"}</button>
          <button className="client-primary-button" onClick={goNext} disabled={step === 7 && !consentComplete}>{step === 7 ? "送出前確認" : "下一步"}</button>
        </footer>
      )}
    </div>
  );
}

function QuestionnaireStepHeading({ sections, step, editing, title }: { sections: readonly string[]; step: number; editing: boolean; title?: string }) {
  return (
    <header className="questionnaire-heading">
      {title && <h1 className="questionnaire-context-title">{title}</h1>}
      <p>{editing ? "正在修改第" : "第"} {step + 1}／{sections.length} 部分</p>
      {title ? <h2>{sections[step]}</h2> : <h1>{sections[step]}</h1>}
      <div className="question-progress" role="progressbar" aria-label="問卷進度" aria-valuemin={0} aria-valuemax={sections.length} aria-valuenow={step + 1}>
        {sections.map((section, index) => <span className={index <= step ? "filled" : ""} key={section} />)}
      </div>
    </header>
  );
}

function QuestionnaireStressField({ id, stress, onChange, invalid = false }: {
  id: string;
  stress: QuestionnaireData["stress"];
  onChange: (value: number) => void;
  invalid?: boolean;
}) {
  const scaleId = `${id}-scale`;
  const errorId = `${id}-error`;
  return (
    <QuestionBlock title="目前的壓力程度" id={id} descriptionId={invalid ? `${scaleId} ${errorId}` : scaleId} invalid={invalid}>
      <div className="first-questionnaire-stress-grid">
        {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
          <label key={value}>
            <input className="sr-only" type="radio" name={id} value={value} checked={stress === value} onChange={() => onChange(value)} />
            <span>{value}</span>
          </label>
        ))}
      </div>
      <div className="first-questionnaire-stress-scale" id={scaleId}><span>1 — 壓力很低</span><span>10 — 壓力很高</span></div>
      {stress === 0 && <p className="first-questionnaire-guidance">原填寫值：0／10</p>}
      {invalid && <p className="form-error first-questionnaire-error" id={errorId} role="alert">請選擇本次壓力程度。</p>}
    </QuestionBlock>
  );
}

function QuestionnaireConsentFields({ data, onChange, onPrivacy }: {
  data: QuestionnaireData;
  onChange: <K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) => void;
  onPrivacy: () => void;
}) {
  return (
    <>
      <div className="consent-choice-list">
        <label><input type="checkbox" checked={data.consentAccuracy} onChange={(event) => onChange("consentAccuracy", event.target.checked)} /><span><strong>我確認以上資料依目前所知如實填寫</strong><small>若資料有變動，會主動告知芳療師。</small></span></label>
        <label><input type="checkbox" checked={data.consentCare} onChange={(event) => onChange("consentCare", event.target.checked)} /><span><strong>我了解芳香照護不取代醫療診斷或治療</strong><small>如有醫療需求，應諮詢合格醫療專業人員。</small></span></label>
        <label><input type="checkbox" checked={data.consentPrivacy} onChange={(event) => onChange("consentPrivacy", event.target.checked)} /><span><strong>我同意依本次服務目的蒐集與使用資料</strong><small>完整內容可從下方閱讀。</small></span></label>
      </div>
      <button className="privacy-link-card" onClick={onPrivacy}><span aria-hidden="true">▤</span><span><strong>個人資料蒐集與使用說明</strong></span><Chevron /></button>
    </>
  );
}

function FirstQuestionnaireRequiredField({ question, data, showErrors, onChange }: {
  question: FirstQuestionnaireRequiredQuestion;
  data: QuestionnaireData;
  showErrors: boolean;
  onChange: <K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) => void;
}) {
  const id = `first-questionnaire-${question.key}`;
  const errorId = `${id}-error`;
  const issue = showErrors ? firstQuestionnaireIssue(question, data) : null;

  return (
    <QuestionBlock title={question.title} id={id} descriptionId={issue === "answer" ? errorId : undefined} invalid={issue === "answer"}>
      <ChoiceRows name={question.key} value={data[question.key]} options={question.options} onChange={(value) => onChange(question.key, value)} required />
      {hasFirstQuestionnaireDetail(question, data) && (
        <ClientTextarea label={question.detailLabel} value={data[question.detail]} onChange={(value) => onChange(question.detail, value)} errorId={issue === "detail" ? errorId : undefined} required />
      )}
      {issue && <p className="form-error first-questionnaire-error" id={errorId} role="alert">{issue === "answer" ? "請選擇一個答案。" : "請填寫補充內容。"}</p>}
    </QuestionBlock>
  );
}

function ClientUpdatePhysiologyPage({
  profile,
  previous,
  previousDate,
  data,
  started,
  progress,
  carryForwardModes,
  onStart,
  onProgressChange,
  onChange,
  onCarryForwardModeChange,
  onEditProfile,
  onPrivacy,
  onSubmit,
  onBackHome,
}: {
  profile: ClientProfile;
  previous: QuestionnaireData;
  previousDate?: string;
  data: QuestionnaireData;
  started: boolean;
  progress: ReturningQuestionnaireProgress;
  carryForwardModes: CarryForwardModes;
  onStart: () => void;
  onProgressChange: (progress: ReturningQuestionnaireProgress) => void;
  onChange: <K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) => void;
  onCarryForwardModeChange: (section: CarryForwardSection, mode: "unchanged" | "edit") => void;
  onEditProfile: () => void;
  onPrivacy: () => void;
  onSubmit: () => void;
  onBackHome: () => void;
}) {
  const { step, reviewing, editing } = progress;
  const [issue, setIssue] = useState<ReturningQuestionnaireIssue>();
  const [repairingCarry, setRepairingCarry] = useState(false);
  const [allergy, ...medicalQuestions] = FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS;
  const answers = resolveReturningQuestionnaire(data, previous, carryForwardModes);
  const consentComplete = hasQuestionnaireConsent(data);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [started, step, reviewing]);

  useEffect(() => {
    if (!issue || issue.step !== step || reviewing) return;
    const field = document.getElementById(issue.field);
    const control = field?.querySelector<HTMLElement>("[aria-invalid='true']") ?? field?.querySelector("input");
    control?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  }, [issue, reviewing, step]);

  function toggleList<K extends "lifestyle" | "skin" | "sleepIssues" | "physiology" | "careNeeds">(key: K, value: string) {
    const current = data[key];
    onChange(key, (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]) as QuestionnaireData[K]);
  }

  function moveTo(nextStep: number, nextReviewing = false, nextEditing = false) {
    setIssue(undefined);
    setRepairingCarry(false);
    onProgressChange({ step: nextStep, reviewing: nextReviewing, editing: nextEditing });
  }

  function validate(targetStep?: number) {
    const nextIssue = returningQuestionnaireIssue(answers, targetStep);
    if (!nextIssue) return true;

    const section = nextIssue.step === 2 ? "skinAllergy" : nextIssue.step === 4 ? "medical" : undefined;
    const needsCarryRepair = section !== undefined && carryForwardModes[section] === "unchanged";
    if (needsCarryRepair) onCarryForwardModeChange(section, "edit");
    setRepairingCarry(needsCarryRepair);
    setIssue(nextIssue);
    onProgressChange({ step: nextIssue.step, reviewing: false, editing: reviewing || editing });
    return false;
  }

  function goNext() {
    const goingToReview = editing || step === LAST_RETURNING_STEP;
    if (!validate(goingToReview ? undefined : step)) return;
    moveTo(goingToReview ? step : step + 1, goingToReview);
  }

  function healthSummary(question: FirstQuestionnaireRequiredQuestion) {
    const detail = hasFirstQuestionnaireDetail(question, previous) ? previous[question.detail].trim() : "";
    return { label: question.summaryLabel, value: [previous[question.key], detail].filter(Boolean).join("・") };
  }

  if (!started) {
    return (
      <div className="client-page client-update-start-page">
        <button className="client-back-button" onClick={onBackHome}>← 返回首頁</button>
        <header className="client-page-heading">
          <h1>更新生理概況</h1>
          <p>{previousDate ? "已帶入上次填寫的資料，請依照目前的身體狀況確認或修改。" : "請依照目前的身體狀況填寫。"}</p>
        </header>
        {previousDate && (
          <section className="client-update-start-card">
            <span aria-hidden="true">▤</span>
            <div><small>上次填寫</small><strong>{previousDate}</strong></div>
          </section>
        )}
        <button className="client-primary-button client-update-start-button" onClick={onStart}>開始確認</button>
      </div>
    );
  }

  const finalAnswers = withLatestQuestionnaireProfile(answers, profile);
  if (reviewing) {
    return (
      <QuestionnaireReview
        data={prepareFirstQuestionnaireSubmission(finalAnswers)}
        returning
        onEdit={(targetStep) => moveTo(targetStep, false, true)}
        onBack={() => moveTo(LAST_RETURNING_STEP)}
        onSubmit={() => { if (validate()) onSubmit(); }}
      />
    );
  }

  const showHealthErrors = issue?.step === step;
  const refillIssue = step === 5 && showHealthErrors ? returningQuestionnaireIssue(answers, 5)?.field : undefined;

  return (
    <div className="client-page questionnaire-page client-update-page">
      <QuestionnaireStepHeading sections={RETURNING_QUESTION_SECTIONS} step={step} editing={editing} title="更新生理概況" />

      <section className="questionnaire-surface">
        {step === 0 && (
          <div className="update-current-profile">
            <div className="update-profile-actions">
              <button className="compact-outline-button" onClick={onEditProfile}>修改我的資料</button>
            </div>
            <QuestionnaireDetails details={questionnaireProfileDetails(finalAnswers)} />
          </div>
        )}

        {step === 1 && (
          <CarryForwardConfirmation
            section="lifestyle"
            mode={carryForwardModes.lifestyle}
            summary={[{ label: "飲食方式", value: previous.diet }, { label: "生活習慣", value: previous.lifestyle.join("、") }]}
            onModeChange={onCarryForwardModeChange}
          >
            <QuestionBlock title="平常的飲食方式"><ChoiceRows name="update-diet" value={data.diet} options={["一般飲食", "蛋奶素", "全素", "海鮮素"]} onChange={(value) => onChange("diet", value)} /></QuestionBlock>
            <QuestionBlock title="符合你的生活習慣（可複選）"><ChoiceRows multiple values={data.lifestyle} options={["每天喝咖啡", "有飲酒習慣", "有吸菸習慣", "每週運動 1–2 次", "每週運動 3 次以上", "作息時間不固定"]} onToggle={(value) => toggleList("lifestyle", value)} /></QuestionBlock>
          </CarryForwardConfirmation>
        )}

        {step === 2 && (
          <CarryForwardConfirmation
            section="skinAllergy"
            mode={carryForwardModes.skinAllergy}
            summary={[{ label: "肌膚狀況", value: previous.skin.join("、") }, healthSummary(allergy)]}
            onModeChange={onCarryForwardModeChange}
            repairing={repairingCarry}
          >
            <QuestionBlock title="目前的肌膚狀況（可複選）"><ChoiceRows multiple values={data.skin} options={["一般膚質", "偏乾", "偏油", "容易敏感", "有傷口或發炎部位"]} onToggle={(value) => toggleList("skin", value)} /></QuestionBlock>
            <FirstQuestionnaireRequiredField question={allergy} data={data} showErrors={showHealthErrors} onChange={onChange} />
          </CarryForwardConfirmation>
        )}

        {step === 3 && (
          <CarryForwardConfirmation
            section="physiology"
            mode={carryForwardModes.physiology}
            summary={[
              { label: "近期狀況", value: previous.physiology.join("、") },
              ...(previous.physiology.includes("其他") ? [{ label: "其他補充", value: previous.physiologyOther }] : []),
            ]}
            onModeChange={onCarryForwardModeChange}
          >
            <QuestionBlock title="目前或近期的狀況（可複選）">
              <ChoiceRows multiple values={data.physiology} options={["肩頸容易緊繃", "容易頭痛", "消化狀況不穩定", "懷孕或哺乳中", "近期正在生理期", "有慢性疾病追蹤", "其他"]} onToggle={(value) => toggleList("physiology", value)} />
              {data.physiology.includes("其他") && <ClientTextarea label="其他生理狀況或提醒" value={data.physiologyOther} onChange={(value) => onChange("physiologyOther", value)} />}
            </QuestionBlock>
          </CarryForwardConfirmation>
        )}

        {step === 4 && (
          <CarryForwardConfirmation
            section="medical"
            mode={carryForwardModes.medical}
            summary={medicalQuestions.map(healthSummary)}
            onModeChange={onCarryForwardModeChange}
            repairing={repairingCarry}
          >
            <p className="first-questionnaire-guidance">請提供與本次照護相關的資訊。若不清楚詳細名稱，可用自己的話描述，芳療師會親自確認。</p>
            {medicalQuestions.map((question) => <FirstQuestionnaireRequiredField key={question.key} question={question} data={data} showErrors={showHealthErrors} onChange={onChange} />)}
          </CarryForwardConfirmation>
        )}

        {step === 5 && (
          <>
            <QuestionBlock title="最近的睡眠狀況" id="update-sleep" invalid={refillIssue === "update-sleep"} descriptionId={refillIssue === "update-sleep" ? "update-sleep-error" : undefined}>
              <ChoiceRows name="update-sleep" value={data.sleep} options={["大致睡得不錯", "偶爾睡不好", "經常睡不好"]} onChange={(value) => onChange("sleep", value)} required />
              {refillIssue === "update-sleep" && <p className="form-error first-questionnaire-error" id="update-sleep-error" role="alert">請選擇一個答案。</p>}
            </QuestionBlock>
            <QuestionBlock title="較常遇到的睡眠情況（可複選）"><ChoiceRows multiple values={data.sleepIssues} options={["入睡需要較長時間", "夜間容易醒來", "太早醒來", "起床後仍覺得疲累", "其他"]} onToggle={(value) => toggleList("sleepIssues", value)} />{data.sleepIssues.includes("其他") && <ClientInput label="其他睡眠情況" value={data.sleepOther} onChange={(value) => onChange("sleepOther", value)} />}</QuestionBlock>
            <QuestionnaireStressField id="update-questionnaire-stress" stress={data.stress} onChange={(value) => onChange("stress", value)} invalid={refillIssue === "update-questionnaire-stress"} />
            <ClientTextarea label="近期情緒或壓力補充（選填）" value={data.emotionNote} onChange={(value) => onChange("emotionNote", value)} />
            <QuestionBlock title="本次芳香照護需求（可複選）" id="update-care-needs" invalid={refillIssue === "update-care-needs"} descriptionId={refillIssue === "update-care-needs" ? "update-care-needs-error" : undefined}>
              <ChoiceRows multiple values={data.careNeeds} options={["睡前放鬆", "舒緩工作後的緊繃感", "白天提振精神", "建立日常休息儀式", "其他"]} onToggle={(value) => toggleList("careNeeds", value)} />
              {data.careNeeds.includes("其他") && <ClientInput label="其他照護需求" value={data.careNeedsOther} onChange={(value) => onChange("careNeedsOther", value)} />}
              {refillIssue === "update-care-needs" && <p className="form-error first-questionnaire-error" id="update-care-needs-error" role="alert">請至少選擇一項。</p>}
            </QuestionBlock>
            <div id="update-scent-preference"><ClientInput label="喜歡的香氣或感覺" value={data.scentPreference} onChange={(value) => onChange("scentPreference", value)} required error={refillIssue === "update-scent-preference" ? "請填寫內容。" : undefined} /></div>
            <div id="update-avoid-scents"><ClientInput label="想避免的氣味" value={data.avoidScents} onChange={(value) => onChange("avoidScents", value)} hint="若沒有，請填寫「沒有」。" required error={refillIssue === "update-avoid-scents" ? "請填寫內容。" : undefined} /></div>
            <ClientTextarea label="其他想讓芳療師知道的內容（選填）" value={data.additionalNote} onChange={(value) => onChange("additionalNote", value)} />
          </>
        )}

        {step === LAST_RETURNING_STEP && (
          <div id="update-consent">
            <QuestionnaireConsentFields data={data} onChange={onChange} onPrivacy={onPrivacy} />
          </div>
        )}
      </section>

      <footer className={`questionnaire-actions${editing ? " questionnaire-edit-actions" : ""}`}>
        {!editing && <button className="client-secondary-button" onClick={step === 0 ? onBackHome : () => moveTo(step - 1)}>{step === 0 ? "返回首頁" : "上一步"}</button>}
        <button className="client-primary-button" onClick={goNext} disabled={step === LAST_RETURNING_STEP && !consentComplete}>
          {editing ? "確認修改" : step === LAST_RETURNING_STEP ? "送出前確認" : "下一步"}
        </button>
      </footer>
    </div>
  );
}

function CarryForwardConfirmation({
  section,
  mode,
  summary,
  onModeChange,
  repairing,
  children,
}: {
  section: CarryForwardSection;
  mode: "unchanged" | "edit";
  summary: Array<{ label: string; value: string }>;
  onModeChange: (section: CarryForwardSection, mode: "unchanged" | "edit") => void;
  repairing?: boolean;
  children: ReactNode;
}) {
  const choice = mode === "unchanged" ? "沒有變化" : "需要更新";
  return (
    <div className="update-carry-section">
      <h3 className="update-previous-label">上次填寫摘要</h3>
      <QuestionnaireDetails details={summary} />
      <div className="update-change-choice"><ChoiceRows name={`carry-${section}`} value={choice} options={["沒有變化", "需要更新"]} onChange={(value) => onModeChange(section, value === "沒有變化" ? "unchanged" : "edit")} /></div>
      {mode === "edit" && (
        <div className="update-edit-fields">
          {repairing && <p className="first-questionnaire-guidance" role="status">上次的答案有缺漏，請在下方確認並補充。</p>}
          {children}
        </div>
      )}
    </div>
  );
}

function questionnaireProfileDetails(data: QuestionnaireData) {
  return [
    { label: "姓名", value: data.name },
    { label: "性別", value: data.gender },
    ...(data.gender === "其他" ? [{ label: "請填寫性別", value: data.genderOther }] : []),
    { label: "年齡", value: data.age ? `${data.age} 歲` : "" },
    { label: "職業", value: data.occupation },
    { label: "電話", value: data.phone },
    { label: "Email", value: data.email },
    { label: FIRST_QUESTIONNAIRE_LINE_ID_LABEL, value: data.lineId },
  ];
}

function QuestionnaireDetails({ details }: { details: Array<{ label: string; value: string }> }) {
  return (
    <dl className="questionnaire-review-details">
      {details.map((detail) => <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value.trim() || "未填寫"}</dd></div>)}
    </dl>
  );
}

function QuestionnaireReview({ data, onEdit, onBack, onSubmit, returning = false }: { data: QuestionnaireData; onEdit: (step: number) => void; onBack: () => void; onSubmit: () => void; returning?: boolean }) {
  const display = (value: string) => value.trim() || "未填寫";
  const displayList = (values: string[]) => values.length ? values.join("、") : "未勾選";
  const healthDetails = (step: number) => FIRST_QUESTIONNAIRE_REQUIRED_QUESTIONS.filter((question) => question.step === step).flatMap((question) => [
    { label: question.summaryLabel, value: display(data[question.key]) },
    ...(hasFirstQuestionnaireDetail(question, data) ? [{ label: question.summaryDetail, value: display(data[question.detail]) }] : []),
  ]);
  const summaries = [
    {
      title: "基本資料",
      details: questionnaireProfileDetails(data),
    },
    {
      title: "飲食與生活習慣",
      details: [
        { label: "飲食方式", value: display(data.diet) },
        { label: "生活習慣", value: displayList(data.lifestyle) },
      ],
    },
    {
      title: "肌膚與過敏狀況",
      details: [
        { label: "肌膚狀況", value: displayList(data.skin) },
        ...healthDetails(2),
      ],
    },
    {
      title: "睡眠、壓力與情緒",
      details: [
        { label: "睡眠狀況", value: display(data.sleep) },
        { label: "睡眠情況", value: displayList(data.sleepIssues) },
        ...(data.sleepIssues.includes("其他") ? [{ label: "其他睡眠情況", value: display(data.sleepOther) }] : []),
        { label: "壓力程度", value: formatQuestionnaireStress(data.stress) },
        { label: "情緒或壓力補充", value: display(data.emotionNote) },
      ],
    },
    {
      title: "生理狀況與特殊提醒",
      details: [
        { label: "近期狀況", value: displayList(data.physiology) },
        ...(data.physiology.includes("其他") ? [{ label: "其他補充", value: display(data.physiologyOther) }] : []),
      ],
    },
    {
      title: "用藥、治療與手術紀錄",
      details: healthDetails(5),
    },
    {
      title: "芳香照護需求",
      details: [
        { label: "照護方向", value: displayList(data.careNeeds) },
        ...(data.careNeeds.includes("其他") ? [{ label: "其他照護需求", value: display(data.careNeedsOther) }] : []),
        { label: "喜歡的香氣", value: display(data.scentPreference) },
        { label: "想避免的氣味", value: display(data.avoidScents) },
        { label: "其他補充", value: display(data.additionalNote) },
      ],
    },
    {
      title: "療程使用同意",
      details: [
        { label: "資料正確性", value: data.consentAccuracy ? "已同意" : "尚未同意" },
        { label: "芳香照護範圍", value: data.consentCare ? "已同意" : "尚未同意" },
        { label: "資料蒐集與使用", value: data.consentPrivacy ? "已同意" : "尚未同意" },
      ],
    },
  ];
  const orderedSummaries = returning ? [
    summaries[0], summaries[1], summaries[2], summaries[4], summaries[5],
    { details: [...summaries[3].details, ...summaries[6].details] },
    summaries[7],
  ].map((item, index) => ({ ...item, title: RETURNING_QUESTION_SECTIONS[index] })) : summaries;

  return (
    <div className="client-page questionnaire-review-page">
      <button className="client-back-button" onClick={onBack}>← 返回修改</button>
      <header className="client-page-heading"><h1>請確認填寫內容</h1><p>送出後不能自行修改。若有需要，請先返回對應區段調整。</p></header>
      <div className="questionnaire-review-list">
        {orderedSummaries.map((item, index) => (
          <section key={item.title}>
            <header className="questionnaire-review-section-heading">
              <div><span>{index + 1}／{orderedSummaries.length}</span><h2>{item.title}</h2></div>
              <button className="review-edit-button" onClick={() => onEdit(index)}>修改</button>
            </header>
            <QuestionnaireDetails details={item.details} />
          </section>
        ))}
      </div>
      <div className="submit-boundary-note"><strong>送出後會發生什麼事？</strong><p>芳療師會收到「生理概況待確認」提醒。這份問卷與同意內容會保存為本次服務的歷史版本。</p></div>
      <footer className="questionnaire-actions review-submit-actions"><button className="client-secondary-button" onClick={onBack}>返回修改</button><button className="client-primary-button" onClick={onSubmit} disabled={!hasQuestionnaireConsent(data)}>確認送出</button></footer>
    </div>
  );
}

function ClientSubmittedQuestionnaire({ data, submittedAt }: { data: QuestionnaireData; submittedAt?: string }) {
  const display = (value: string) => value.trim() || "未填寫";
  const displayList = (values: string[]) => values.length ? values.join("、") : "未勾選";
  const summaries = [
    {
      title: "基本資料",
      details: [
        { label: "性別", value: data.gender === "其他" ? display(data.genderOther) : display(data.gender) },
        { label: "年齡", value: data.age ? `${data.age} 歲` : "未填寫" },
        { label: "職業", value: display(data.occupation) },
      ],
    },
    {
      title: "飲食與生活習慣",
      details: [
        { label: "飲食方式", value: display(data.diet) },
        { label: "生活習慣", value: displayList(data.lifestyle) },
      ],
    },
    {
      title: "肌膚與過敏狀況",
      details: [
        { label: "肌膚狀況", value: displayList(data.skin) },
        { label: "過敏狀況", value: display(data.allergy) },
        { label: "過敏補充", value: display(data.allergyDetail) },
      ],
    },
    {
      title: "睡眠、壓力與情緒",
      details: [
        { label: "睡眠狀況", value: display(data.sleep) },
        { label: "睡眠情況", value: displayList(data.sleepIssues) },
        { label: "壓力程度", value: formatQuestionnaireStress(data.stress) },
        { label: "情緒或壓力補充", value: display(data.emotionNote) },
      ],
    },
    {
      title: "生理狀況與特殊提醒",
      details: [
        { label: "近期狀況", value: displayList(data.physiology) },
        { label: "其他補充", value: display(data.physiologyOther) },
      ],
    },
    {
      title: "用藥、治療與手術紀錄",
      details: [
        { label: "固定用藥", value: display(data.medication) },
        { label: "用藥補充", value: display(data.medicationDetail) },
        { label: "治療或追蹤", value: display(data.treatment) },
        { label: "治療補充", value: display(data.treatmentDetail) },
        { label: "手術紀錄", value: display(data.surgery) },
        { label: "手術補充", value: display(data.surgeryDetail) },
      ],
    },
    {
      title: "芳香照護需求",
      details: [
        { label: "照護方向", value: displayList(data.careNeeds) },
        { label: "喜歡的香氣", value: display(data.scentPreference) },
        { label: "想避免的氣味", value: display(data.avoidScents) },
        { label: "其他補充", value: display(data.additionalNote) },
      ],
    },
    {
      title: "療程使用同意",
      details: [
        { label: "資料正確性", value: data.consentAccuracy ? "已同意" : "尚未同意" },
        { label: "芳香照護範圍", value: data.consentCare ? "已同意" : "尚未同意" },
        { label: "資料蒐集與使用", value: data.consentPrivacy ? "已同意" : "尚未同意" },
      ],
    },
  ];

  return (
    <div className="client-submitted-questionnaire">
      {submittedAt && <p className="submitted-questionnaire-date">填寫日期：{submittedAt}</p>}
      <div className="questionnaire-review-list">
        {summaries.map((item) => (
          <section key={item.title}>
            <header className="questionnaire-review-section-heading"><h2>{item.title}</h2></header>
            <dl className="questionnaire-review-details">
              {item.details.map((detail) => <div key={`${item.title}-${detail.label}`}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}

function QuestionBlock({ title, description, children, id, descriptionId, invalid }: { title: string; description?: string; children: ReactNode; id?: string; descriptionId?: string; invalid?: boolean }) {
  return <fieldset className="question-block" id={id} aria-describedby={descriptionId} aria-invalid={invalid || undefined}><legend>{title}</legend>{description && <p>{description}</p>}{children}</fieldset>;
}

function ChoiceRows({ name, value, values = [], options, multiple = false, onChange, onToggle, required }: { name?: string; value?: string; values?: string[]; options: readonly string[]; multiple?: boolean; onChange?: (value: string) => void; onToggle?: (value: string) => void; required?: boolean }) {
  return (
    <div className="choice-rows">
      {options.map((option) => {
        const checked = multiple ? values.includes(option) : value === option;
        return <label className={checked ? "selected" : ""} key={option}><input type={multiple ? "checkbox" : "radio"} name={name} checked={checked} onChange={() => multiple ? onToggle?.(option) : onChange?.(option)} required={required} /><span>{option}</span><b aria-hidden="true">{checked ? "✓" : ""}</b></label>;
      })}
    </div>
  );
}

function ClientInput({ label, value, onChange, hint, suffix, inputMode, required = false, error }: { label: string; value: string; onChange: (value: string) => void; hint?: string; suffix?: string; inputMode?: "text" | "numeric" | "tel" | "email"; required?: boolean; error?: string }) {
  const errorId = useId();
  return <label className="client-field"><span>{label}{required && <em>必填</em>}</span><div className="client-input-wrap"><input value={value} inputMode={inputMode} onChange={(event) => onChange(event.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} />{suffix && <b>{suffix}</b>}</div>{hint && <small>{hint}</small>}{error && <small id={errorId} className="form-error" role="alert">{error}</small>}</label>;
}

function ClientTextarea({ label, ariaLabel, value, onChange, errorId, required }: { label?: string; ariaLabel?: string; value: string; onChange: (value: string) => void; errorId?: string; required?: boolean }) {
  return <label className="client-field">{label && <span>{label}</span>}<textarea aria-label={ariaLabel ?? label} aria-describedby={errorId} aria-invalid={errorId ? true : undefined} rows={4} value={value} onChange={(event) => onChange(event.target.value)} required={required} /></label>;
}

function ClientCarePage({
  client,
  blend,
  blends,
  feedbacks,
  serviceActive,
  questionnaire,
  questionnaireSubmitted,
  questionnaireSubmittedAt,
  questionnaireAction,
  feedbackForm,
  feedbackSubmitted,
  activeTab,
  onTabChange,
  onOpenPastCare,
  onFeedback,
}: {
  client: Client;
  blend?: PublishedBlend;
  blends: PublishedBlend[];
  feedbacks: FeedbackRecord[];
  serviceActive: boolean;
  questionnaire: QuestionnaireData;
  questionnaireSubmitted: boolean;
  questionnaireSubmittedAt?: string;
  questionnaireAction?: { label: string; onClick: () => void };
  feedbackForm: ClientFeedbackForm;
  feedbackSubmitted: boolean;
  activeTab: ClientCareTab;
  onTabChange: (tab: ClientCareTab) => void;
  onOpenPastCare: (blendId: string) => void;
  onFeedback: (blendId?: string) => void;
}) {
  const tabs: Array<{ id: ClientCareTab; label: string }> = [
    { id: "physiology", label: "生理概況" },
    { id: "care-book", label: "照護書" },
    { id: "feedback", label: "使用回饋" },
    { id: "records", label: "本次紀錄" },
  ];
  const pastBlends = blend ? blends.filter((item) => item.id !== blend.id) : [];

  return (
    <div className="client-page client-care-page">
      <header className="client-page-heading client-care-heading">
        <h1>目前芳香照護</h1>
      </header>

      <nav className="client-care-tabs" role="tablist" aria-label="目前芳香照護內容">
        {tabs.map((tab) => <button id={`client-care-tab-${tab.id}`} key={tab.id} role="tab" aria-selected={activeTab === tab.id} aria-controls={`client-care-panel-${tab.id}`} className={activeTab === tab.id ? "active" : ""} onClick={() => onTabChange(tab.id)}>{tab.label}</button>)}
      </nav>

      <section className="client-care-tab-panel" id={`client-care-panel-${activeTab}`} role="tabpanel" aria-labelledby={`client-care-tab-${activeTab}`}>
        {activeTab === "physiology" && (questionnaireSubmitted
          ? <ClientSubmittedQuestionnaire data={questionnaire} submittedAt={questionnaireSubmittedAt} />
          : <ClientCareEmptyState symbol="▤" title="尚未送出生理概況" description="完成並送出生理概況後，本次問卷內容會保留在這裡。">
              {questionnaireAction && (
                <button type="button" className="client-primary-button client-care-physiology-action" onClick={questionnaireAction.onClick}>
                  {questionnaireAction.label}
                </button>
              )}
            </ClientCareEmptyState>)}

        {activeTab === "care-book" && (blend
          ? <CareBookPreview blend={blend} />
          : <ClientCareEmptyState symbol="◇" title="尚無目前芳香照護" description="芳療師確認生理概況並發布照護內容後，照護書會顯示在這裡。" />)}

        {activeTab === "feedback" && (!blend
          ? <ClientCareEmptyState symbol="✎" title="使用回饋尚未開放" description="芳療師發布照護書後，這裡會開放本次使用回饋。" />
          : <ClientFeedbackTabContent blend={blend} form={feedbackForm} feedback={feedbacks.find((feedback) => feedback.blendRecordId === blend.id && feedback.serviceId === blend.serviceId)} submitted={feedbackSubmitted} serviceActive={serviceActive} onFeedback={() => onFeedback(blend.id)} />)}

        {activeTab === "records" && (pastBlends.length > 0 ? (
          <section className="client-service-records" aria-labelledby="client-service-records-title">
          <header className="client-service-records-heading">
            <h2 id="client-service-records-title">本次紀錄</h2>
            <span>同一次服務中較早發佈的芳香照護內容。</span>
          </header>
          <div className="client-service-record-list">
            {pastBlends.map((pastBlend) => {
              const pastFeedback = feedbacks.find((feedback) => feedback.blendRecordId === pastBlend.id);
              const feedbackStatus = pastFeedback?.discomfort ? "有不適回饋" : pastFeedback ? "回饋已送出" : serviceActive ? "尚未留下回饋" : "未填寫回饋";
              const feedbackClass = pastFeedback?.discomfort ? "feedback-discomfort" : pastFeedback ? "feedback-complete" : "feedback-open";
              return (
                <article className="client-service-record-card" key={pastBlend.id}>
                  <div className="client-service-record-main">
                    <div>
                      <h3>{pastBlend.productName}</h3>
                      <p>{pastBlend.date.replaceAll("-", "／")}・{pastBlend.productType}・{pastBlend.volume} mL</p>
                    </div>
                    <span className={feedbackClass}>{feedbackStatus}</span>
                  </div>
                  <div className="client-service-record-actions">
                    <button className="client-secondary-button" onClick={() => onOpenPastCare(pastBlend.id)}>查看照護書</button>
                    {pastFeedback ? (
                      <button className="client-secondary-button" onClick={() => onFeedback(pastBlend.id)}>查看我的回饋</button>
                    ) : serviceActive ? (
                      <button className="client-primary-button" onClick={() => onFeedback(pastBlend.id)}>填寫使用回饋</button>
                    ) : (
                      <p>本次服務已完成，未填寫的回饋不再開放。</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          </section>
        ) : <ClientCareEmptyState symbol="◇" title="尚無本次紀錄" description="同一次服務中較早發佈的照護內容會顯示在這裡。" />)}
      </section>
    </div>
  );
}

function ClientPastCarePage({ client, blend, onBack }: { client: Client; blend: PublishedBlend; onBack: () => void }) {
  return (
    <div className="client-page client-past-care-page">
      <button className="client-back-button" onClick={onBack}>← 返回目前照護</button>
      <header className="client-page-heading client-past-care-heading">
        <p className="client-kicker">本次芳香照護紀錄</p>
        <h1>{blend.productName}</h1>
        <p>{blend.date.replaceAll("-", "／")}</p>
      </header>
      <CareBookPreview blend={blend} />
    </div>
  );
}

function ClientCareEmptyState({ symbol, title, description, children }: { symbol: string; title: string; description: string; children?: ReactNode }) {
  return <div className="client-care-empty-state"><span aria-hidden="true">{symbol}</span><strong>{title}</strong><p>{description}</p>{children}</div>;
}

function ClientFeedbackTabContent({ blend, form, feedback, submitted, serviceActive, onFeedback }: { blend: PublishedBlend; form: ClientFeedbackForm; feedback?: FeedbackRecord; submitted: boolean; serviceActive: boolean; onFeedback: () => void }) {
  return (
    <section className="client-feedback-panel" aria-labelledby="client-feedback-panel-title">
      <div className="client-feedback-panel-heading"><h2 id="client-feedback-panel-title">{submitted ? "使用回饋已送出" : "告訴芳療師使用感受"}</h2><strong className="client-feedback-product-name">{blend.productName}</strong><small>{blend.productType}・{blend.volume} mL・{blend.date.replaceAll("-", "／")}</small></div>
      {submitted ? (
        <>
          {feedback && <p className="client-feedback-panel-copy">已於 {feedback.submittedAt} 留下使用回饋。</p>}
          <button className="client-secondary-button client-feedback-panel-button" onClick={onFeedback}>查看我的回饋</button>
        </>
      ) : serviceActive ? (
        <>
          <p className="client-feedback-panel-copy">使用一段時間後，可以透過 5 個簡單問題留下你的使用感受。</p>
          <button className="client-primary-button client-feedback-panel-button" onClick={onFeedback}>填寫使用回饋</button>
        </>
      ) : (
        <div className="client-feedback-closed"><strong>回饋填寫已關閉</strong><p>本次服務已完成，尚未送出的使用回饋不再開放。</p></div>
      )}
    </section>
  );
}

function FeedbackQuestionCard({ number, title, description, children }: { number: string; title: string; description?: string; children: ReactNode }) {
  const titleId = `feedback-question-${number}`;
  return (
    <section className="feedback-question-card" aria-labelledby={titleId}>
      <header className="feedback-question-heading"><span aria-hidden="true">{number}</span><div><h2 id={titleId}>{title}</h2>{description && <p>{description}</p>}</div></header>
      <div className="feedback-question-body">{children}</div>
    </section>
  );
}

function ClientFeedbackPage({ blend, form, submitted, onChange, onSubmit, onBack }: { blend?: PublishedBlend; form: ClientFeedbackForm; submitted: boolean; onChange: (form: ClientFeedbackForm) => void; onSubmit: () => void; onBack: () => void }) {
  function update<K extends keyof ClientFeedbackForm>(key: K, value: ClientFeedbackForm[K]) {
    onChange({ ...form, [key]: value });
  }
  const discomfortNeedsDetail = form.discomfort === "有";
  const complete = Boolean(
    form.overall.trim() &&
    form.aroma.trim() &&
    form.discomfort &&
    (!discomfortNeedsDetail || (form.discomfortSituation.trim() && form.discomfortArea.trim() && form.discomfortTiming.trim())) &&
    form.adjustments.trim(),
  );

  if (submitted) {
    return (
      <div className="client-page client-feedback-page client-feedback-read-page">
        <button className="client-back-button" onClick={onBack}>← 返回目前芳香照護</button>
        <header className="client-page-heading"><h1>已送出的使用回饋</h1></header>
        {blend && <div className="client-feedback-product-context"><span>對應產品</span><strong>{blend.productName}</strong><small>{blend.date.replaceAll("-", "／")}・{blend.productType}｜{blend.volume} mL</small></div>}
        <div className="feedback-review-list">
          <FeedbackQuestionCard number="1" title="整體使用感受"><p className="feedback-read-answer">{form.overall}</p></FeedbackQuestionCard>
          <FeedbackQuestionCard number="2" title="香氣感受"><p className="feedback-read-answer">{form.aroma}</p></FeedbackQuestionCard>
          <FeedbackQuestionCard number="3" title="使用後是否有不舒服">
            <p className="feedback-read-answer feedback-read-choice">{form.discomfort}</p>
            {form.discomfort === "有" && <dl className="feedback-read-details"><div><dt>情況</dt><dd>{form.discomfortSituation}</dd></div><div><dt>部位</dt><dd>{form.discomfortArea}</dd></div><div><dt>大約什麼時候發生</dt><dd>{form.discomfortTiming}</dd></div></dl>}
          </FeedbackQuestionCard>
          <FeedbackQuestionCard number="4" title="希望調整的地方"><p className="feedback-read-answer">{form.adjustments}</p></FeedbackQuestionCard>
          <FeedbackQuestionCard number="5" title="其他想告訴芳療師的內容"><p className="feedback-read-answer">{form.other.trim() || "未填寫"}</p></FeedbackQuestionCard>
        </div>
        <button className="client-secondary-button feedback-read-back" onClick={onBack}>返回目前芳香照護</button>
      </div>
    );
  }

  return (
    <div className="client-page client-feedback-page">
      <button className="client-back-button" onClick={onBack}>← 返回目前芳香照護</button>
      <header className="client-page-heading"><h1>告訴芳療師使用感受</h1></header>
      {blend && <div className="client-feedback-product-context"><span>本次回饋對應</span><strong>{blend.productName}</strong><small>{blend.date.replaceAll("-", "／")}・{blend.productType}｜{blend.volume} mL</small></div>}
      <div className="client-feedback-form">
        <FeedbackQuestionCard number="1" title="整體使用感受">
          <ClientTextarea ariaLabel="整體使用感受" value={form.overall} onChange={(value) => update("overall", value)} />
        </FeedbackQuestionCard>
        <FeedbackQuestionCard number="2" title="香氣感受">
          <ClientTextarea ariaLabel="香氣感受" value={form.aroma} onChange={(value) => update("aroma", value)} />
        </FeedbackQuestionCard>
        <FeedbackQuestionCard number="3" title="使用後是否有不舒服">
          <ChoiceRows name="feedback-discomfort" value={form.discomfort} options={["沒有", "有"]} onChange={(value) => update("discomfort", value)} />
          {discomfortNeedsDetail && <div className="discomfort-detail-fields"><ClientTextarea label="情況" value={form.discomfortSituation} onChange={(value) => update("discomfortSituation", value)} /><ClientInput label="部位" value={form.discomfortArea} onChange={(value) => update("discomfortArea", value)} /><ClientInput label="大約什麼時候發生" value={form.discomfortTiming} onChange={(value) => update("discomfortTiming", value)} /></div>}
        </FeedbackQuestionCard>
        <FeedbackQuestionCard number="4" title="希望調整的地方">
          <ClientTextarea ariaLabel="希望調整的地方" value={form.adjustments} onChange={(value) => update("adjustments", value)} />
        </FeedbackQuestionCard>
        <FeedbackQuestionCard number="5" title="其他想告訴芳療師的內容" description="選填">
          <ClientTextarea ariaLabel="其他想告訴芳療師的內容" value={form.other} onChange={(value) => update("other", value)} />
        </FeedbackQuestionCard>
      </div>
      <div className="submit-boundary-note"><p>送出後將無法修改，請確認填寫內容。</p></div>
      <footer className="questionnaire-actions"><button className="client-secondary-button" onClick={onBack}>取消</button><button className="client-primary-button" disabled={!complete} onClick={onSubmit}>送出使用回饋</button></footer>
    </div>
  );
}

function ClientProfilePage({ profile, draft, editing, changes, onEdit, onDraftChange, onCancel, onSave, onLogout, onBackToQuestionnaire }: { profile: ClientProfile; draft: ClientProfile; editing: boolean; changes: ProfileChange[]; onEdit: () => void; onDraftChange: (profile: ClientProfile) => void; onCancel: () => void; onSave: () => void; onLogout: () => void; onBackToQuestionnaire?: () => void }) {
  function update(key: "name" | "phone" | "email" | "lineId", value: string) {
    onDraftChange({ ...draft, [key]: value });
  }
  return (
    <div className="client-page client-profile-page">
      {onBackToQuestionnaire && <button className="client-back-button" onClick={onBackToQuestionnaire}>← 返回問卷</button>}
      <header className="client-page-heading profile-heading"><div><p className="client-kicker">CLI-06・我的資料</p><h1>我的資料</h1><p>這裡的修改只更新目前個案資料，不會改動過去已送出的問卷。</p></div>{!editing && <button className="client-secondary-button" onClick={onEdit}>編輯資料</button>}</header>
      {changes.length > 0 && !editing && <div className="client-profile-saved"><span>✓</span><div><strong>資料已更新</strong><p>芳療師端已建立「個案資料更新」提醒，並保存異動前／後內容。</p></div></div>}
      {editing ? (
        <section className="profile-edit-card">
          <div className="profile-edit-note"><strong>可修改資料</strong><p>本次可修改姓名、電話、Email 與 LINE ID。</p></div>
          <ClientInput label="姓名" value={draft.name} onChange={(value) => update("name", value)} required />
          <ClientInput label="電話" value={draft.phone} onChange={(value) => update("phone", value)} inputMode="tel" />
          <ClientInput label="Email" value={draft.email} onChange={(value) => update("email", value)} inputMode="email" />
          <ClientInput label="LINE ID" value={draft.lineId} onChange={(value) => update("lineId", value)} hint="若未設定可留白。" />
          <div className="profile-edit-actions"><button className="client-secondary-button" onClick={onCancel}>取消</button><button className="client-primary-button" onClick={onSave}>儲存異動</button></div>
        </section>
      ) : (
        <>
          <ProfileReadSection title="基本資料" rows={[{ label: "姓名", value: profile.name }, { label: "性別", value: profile.gender }, { label: "年齡", value: profile.age }, { label: "職業", value: profile.occupation }]} />
          <ProfileReadSection title="聯絡資料" rows={[{ label: "電話", value: profile.phone }, { label: "Email", value: profile.email }, { label: "LINE ID", value: profile.lineId || "未填寫" }]} />
        </>
      )}
      {!editing && <button className="client-logout-button" onClick={onLogout}>登出</button>}
    </div>
  );
}

function ProfileReadSection({ title, rows }: { title: string; rows: Array<{ label: string; value: string }> }) {
  return <section className="profile-read-section"><h2>{title}</h2><dl>{rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl></section>;
}

function ClientHistoryPage({
  historicalServices,
  onOpenService,
}: {
  historicalServices: HistoricalService[];
  onOpenService: (serviceId: string) => void;
}) {
  return (
    <div className="client-page client-history-page">
      <header className="client-page-heading"><h1>歷次紀錄</h1><p>查看過去已完成的芳香照護服務。</p></header>

      <section className="client-history-section client-history-past" aria-label="已完成的歷次服務">
        {historicalServices.length > 0 ? (
          <div className="history-service-list">
            {historicalServices.map((service) => (
              <button type="button" className="history-service-card" key={service.id} onClick={() => onOpenService(service.id)}>
                <span className="history-service-card-main">
                  <span className="history-service-card-copy">
                    <strong>{formatHistoricalServiceRange(service.startedAt, service.completedAt)}</strong>
                    <small>共 {service.blends.length} 筆照護紀錄</small>
                  </span>
                  <span className="client-history-service-chevron" aria-hidden="true"><ChevronRight size={16} strokeWidth={1.8} /></span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="history-empty-state"><span aria-hidden="true">▤</span><strong>尚無歷史服務</strong><p>芳療師完成本次服務後，歷史版本會顯示在這裡。</p></div>
        )}
      </section>
    </div>
  );
}

function ClientHistoryDetailPage({
  client,
  service,
  selectedBlendId,
  onSelectBlend,
  onCloseBlend,
  onBack,
}: {
  client: Client;
  service: HistoricalService;
  selectedBlendId: string | null;
  onSelectBlend: (blendId: string | null) => void;
  onCloseBlend: () => void;
  onBack: () => void;
}) {
  const blends = [...service.blends].sort((a, b) => a.date.localeCompare(b.date));
  const selectedBlend = blends.find((blend) => blend.id === selectedBlendId);

  if (selectedBlend) {
    return (
      <div className="client-page client-history-snapshot-page">
        <button className="client-back-button" onClick={onCloseBlend}>← 返回歷史服務詳情</button>
        <header className="client-page-heading client-history-snapshot-heading"><p className="client-kicker">本次芳香照護紀錄</p><h1>{selectedBlend.productName}</h1><p>{selectedBlend.date.replaceAll("-", "／")}</p></header>
        <CareBookPreview blend={selectedBlend} />
      </div>
    );
  }

  return (
    <div className="client-page client-history-detail-page">
      <button className="client-back-button" onClick={onBack}>← 返回歷次紀錄</button>
      <header className="client-page-heading history-detail-heading"><h1>{service.monthLabel}</h1><p>芳香照護紀錄</p></header>

      <section className="history-detail-section" aria-labelledby="history-overview-title">
        <header><span>01</span><h2 id="history-overview-title">服務概要</h2></header>
        <dl className="history-overview-list"><div><dt>服務月份</dt><dd>{service.monthLabel}</dd></div><div><dt>照護概要</dt><dd>{service.summary}</dd></div><div><dt>芳香照護紀錄</dt><dd>{service.blends.length} 筆</dd></div></dl>
      </section>

      <section className="history-detail-section" aria-labelledby="history-care-records-title">
        <header><span>02</span><h2 id="history-care-records-title">照護紀錄</h2></header>
        <div className="history-blend-list">
          {blends.map((blend) => {
            const feedback = service.feedbacks.find((item) => item.blendRecordId === blend.id);
            return (
              <article key={blend.id}>
                <div className="history-blend-summary">
                  <div><h3>{blend.productName}</h3><p>{blend.date.replaceAll("-", "／")}</p><small>{blend.productType}｜{blend.volume} mL</small></div>
                  <button className="client-secondary-button" onClick={() => onSelectBlend(blend.id)}>查看芳香照護內容</button>
                </div>
                <div className="history-blend-feedback">
                  <header>
                    <h4>我的使用回饋</h4>
                    {feedback?.discomfort && <span className="care-record-status is-discomfort">有不適回饋</span>}
                  </header>
                  {feedback ? (
                    <ClientHistoryFeedbackCard feedback={feedback} embedded />
                  ) : (
                    <p className="history-feedback-empty-copy">此次沒有留下使用回饋。</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ClientHistoryFeedbackCard({ feedback, embedded = false }: { feedback: FeedbackRecord; embedded?: boolean }) {
  const discomfort = feedback.discomfort
    ? [feedback.discomfortDetail, feedback.discomfortArea && `部位：${feedback.discomfortArea}`, feedback.discomfortTiming && `時間：${feedback.discomfortTiming}`].filter(Boolean).join("；")
    : "沒有";
  const answers = [
    { label: "整體使用感受", value: feedback.overall },
    { label: "香氣感受", value: feedback.aroma },
    { label: "使用後是否有不舒服", value: discomfort },
    { label: "希望調整", value: feedback.adjustment },
    { label: "其他補充", value: feedback.other || "未填寫" },
  ];
  return (
    <article className={`history-feedback-card ${embedded ? "is-embedded" : ""}`}>
      {!embedded && <header><div><h3>{feedback.productName}</h3><p>{feedback.productDate}</p></div><span>回饋已送出</span></header>}
      <dl>{answers.map((answer) => <div key={answer.label}><dt>{answer.label}</dt><dd>{answer.value}</dd></div>)}</dl>
      <time>送出於 {feedback.submittedAt}</time>
    </article>
  );
}

function Modal({
  title,
  children,
  onClose,
  size = "regular",
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  size?: "regular" | "wide";
}) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`modal-card modal-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head"><h2>{title}</h2><button aria-label="關閉" onClick={onClose}>×</button></div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function MaterialLibraryPage({
  materials,
  onAdd,
  onImport,
  onOpen,
}: {
  materials: MaterialRecord[];
  onAdd: () => void;
  onImport: () => void;
  onOpen: (materialId: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"全部" | MaterialCategory>("全部");
  const [exported, setExported] = useState(false);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleMaterials = materials.filter((material) => {
    const matchesCategory = category === "全部" || material.category === category;
    const haystack = [material.name, material.englishName, material.botanicalName, material.supplier, material.tags.join(" ")].join(" ").toLowerCase();
    return matchesCategory && (!normalizedQuery || haystack.includes(normalizedQuery));
  });
  const hasActiveConditions = Boolean(normalizedQuery) || category !== "全部";

  function exportMaterials() {
    const header = ["中文名稱", "類型", "狀態", "植物學名", "英文名稱", "供應商", "單位", "標籤"];
    const rows = materials.map((material) => [material.name, material.category, material.status, material.botanicalName, material.englishName, material.supplier, material.unit, material.tags.join("、")]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "芳香照護原料庫.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    setExported(true);
  }

  return (
    <div className="page-container material-library-page">
      <section className="page-heading split-heading material-library-heading">
        <div><h1>原料庫</h1><p>管理建立配方時可選用的精油、基底與其他原料。</p></div>
        <button className="primary-button" onClick={onAdd}>＋ 新增原料</button>
      </section>

      {exported && <div className="inline-success material-export-success" role="status"><span>✓</span><div><strong>已匯出原料資料</strong><p>CSV 會保存目前畫面中的原料基本資料。</p></div></div>}

      <section className="list-panel material-list-panel">
        <div className="material-toolbar">
          <label className="search-box"><span aria-hidden="true">⌕</span><span className="sr-only">搜尋原料</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜尋名稱、學名、供應商或標籤" />{query && <button aria-label="清除搜尋" onClick={() => setQuery("")}>×</button>}</label>
          <div className="material-toolbar-actions"><button className="secondary-button" onClick={onImport}>批次匯入</button><button className="secondary-button" onClick={exportMaterials}>匯出</button></div>
        </div>
        <div className="material-category-filters" role="group" aria-label="原料類型篩選">
          {(["全部", ...MATERIAL_CATEGORIES] as const).map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}
        </div>

        {materials.length === 0 ? (
          <div className="material-empty-state"><span aria-hidden="true">◇</span><h2>原料庫尚無資料</h2><p>新增第一筆原料，或使用批次匯入建立示範資料。</p><div><button className="primary-button" onClick={onAdd}>新增原料</button><button className="secondary-button" onClick={onImport}>批次匯入</button></div></div>
        ) : visibleMaterials.length === 0 ? (
          <div className="empty-list"><span className="empty-symbol">⌕</span><strong>沒有符合條件的原料</strong></div>
        ) : (
          <div className="material-table" role="table" aria-label="原料列表">
            <div className="material-table-head" role="row"><span>原料名稱</span><span>類型</span><span>供應商</span><span>標籤</span><span>狀態</span><span /></div>
            {visibleMaterials.map((material) => (
              <button className="material-library-row" role="row" key={material.id} onClick={() => onOpen(material.id)}>
                <span className="material-name-cell" role="cell"><span><strong>{material.name}</strong><small>{material.botanicalName || material.englishName || "未填寫植物學名"}</small></span></span>
                <span role="cell">{material.category}</span><span className="muted-cell" role="cell">{material.supplier || "—"}</span><span className="material-tag-cell" role="cell">{material.tags.length ? material.tags.slice(0, 2).map((tag) => <em key={tag}>{tag}</em>) : "—"}</span><span role="cell"><MaterialStatusPill status={material.status} /></span><Chevron />
              </button>
            ))}
          </div>
        )}
        <p className="list-count">{hasActiveConditions ? `符合 ${visibleMaterials.length} 筆／共 ${materials.length} 筆原料` : `共 ${materials.length} 筆原料`}</p>
      </section>
    </div>
  );
}

function MaterialStatusPill({ status }: { status: MaterialStatus }) {
  return <span className={`material-status-pill ${status === "停用" ? "is-disabled" : ""}`}>{status}</span>;
}

function MaterialFormPage({ onBack, onSave }: { onBack: () => void; onSave: (draft: MaterialDraft) => void }) {
  const [draft, setDraft] = useState<MaterialDraft>({ ...EMPTY_MATERIAL_DRAFT, tags: [], productTypes: [] });
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("請填寫原料中文名稱。");
      return;
    }
    onSave({ ...draft, name: draft.name.trim(), tags: draft.tags.filter(Boolean), productTypes: draft.productTypes.filter(Boolean) });
  }

  return (
    <div className="page-container material-form-page">
      <button className="back-link" onClick={onBack}>← 返回原料庫</button>
      <section className="page-heading"><p className="eyebrow">MAT-02・新增原料</p><h1>新增原料</h1><p>只保存配方建立與內部辨識需要的基本資料。</p></section>
      <form className="material-editor-card" onSubmit={submit}>
        <MaterialEditorFields draft={draft} onChange={setDraft} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><button type="button" className="secondary-button" onClick={onBack}>取消</button><button className="primary-button" type="submit">建立原料</button></div>
      </form>
    </div>
  );
}

function MaterialEditorFields({ draft, onChange }: { draft: MaterialDraft; onChange: (draft: MaterialDraft) => void }) {
  const isEssentialOil = draft.category === "精油";
  function update<K extends keyof MaterialDraft>(key: K, value: MaterialDraft[K]) {
    onChange({ ...draft, [key]: value });
  }
  function toggleProductType(productType: string) {
    update("productTypes", draft.productTypes.includes(productType) ? draft.productTypes.filter((item) => item !== productType) : [...draft.productTypes, productType]);
  }
  return (
    <>
      <section className="material-form-section">
        <div className="material-form-section-heading"><span>01</span><div><h2>基本資料</h2><p>名稱、類型與狀態為必要資料。</p></div></div>
        <div className="form-grid material-form-grid">
          <label className="field full-field"><span>中文名稱 <em>必填</em></span><input value={draft.name} onChange={(event) => update("name", event.target.value)} placeholder={isEssentialOil ? "例如：真正薰衣草" : "例如：甜杏仁油"} /></label>
          <label className="field"><span>類型 <em>必填</em></span><select value={draft.category} onChange={(event) => { const next = event.target.value as MaterialCategory; onChange({ ...draft, category: next, unit: next === "精油" ? "滴" : "mL" }); }}>{MATERIAL_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="field"><span>狀態 <em>必填</em></span><select value={draft.status} onChange={(event) => update("status", event.target.value as MaterialStatus)}><option>啟用</option><option>停用</option></select></label>
          <label className="field"><span>植物學名 <small>選填</small></span><input value={draft.botanicalName} onChange={(event) => update("botanicalName", event.target.value)} placeholder="適用時填寫" /></label>
          {isEssentialOil && <label className="field"><span>英文名稱 <small>選填</small></span><input value={draft.englishName} onChange={(event) => update("englishName", event.target.value)} /></label>}
          <label className="field"><span>供應商 <small>選填</small></span><input value={draft.supplier} onChange={(event) => update("supplier", event.target.value)} /></label>
          {!isEssentialOil && <label className="field"><span>使用單位</span><select value={draft.unit} onChange={(event) => update("unit", event.target.value)}><option>mL</option><option>g</option><option>滴</option><option>份</option></select></label>}
        </div>
      </section>

      {isEssentialOil && (
        <section className="material-form-section">
          <div className="material-form-section-heading"><span>02</span><div><h2>精油辨識資料</h2><p>不建立巨大功效、禁忌或化學資料庫。</p></div></div>
          <div className="form-grid material-form-grid">
            <label className="field"><span>科屬 <small>選填</small></span><input value={draft.family} onChange={(event) => update("family", event.target.value)} /></label>
            <label className="field"><span>使用部位 <small>選填</small></span><input value={draft.plantPart} onChange={(event) => update("plantPart", event.target.value)} /></label>
            <label className="field"><span>萃取方式 <small>選填</small></span><input value={draft.extraction} onChange={(event) => update("extraction", event.target.value)} /></label>
            <label className="field"><span>產地 <small>選填</small></span><input value={draft.origin} onChange={(event) => update("origin", event.target.value)} /></label>
            <label className="field full-field"><span>香氣類型 <small>選填</small></span><input value={draft.aromaType} onChange={(event) => update("aromaType", event.target.value)} placeholder="例如：木質、樹脂、清新" /></label>
          </div>
        </section>
      )}

      <section className="material-form-section">
        <div className="material-form-section-heading"><span>{isEssentialOil ? "03" : "02"}</span><div><h2>配方使用設定</h2><p>標籤與備註只供芳療師內部整理。</p></div></div>
        {!isEssentialOil && <fieldset className="material-product-types"><legend>可用產品類型</legend><div>{PRODUCT_TYPE_OPTIONS.map((productType) => <label className={draft.productTypes.includes(productType) ? "selected" : ""} key={productType}><input type="checkbox" checked={draft.productTypes.includes(productType)} onChange={() => toggleProductType(productType)} /><span>{productType}</span></label>)}</div></fieldset>}
        {isEssentialOil && <fieldset className="material-product-types"><legend>可用產品類型（選填）</legend><div>{PRODUCT_TYPE_OPTIONS.map((productType) => <label className={draft.productTypes.includes(productType) ? "selected" : ""} key={productType}><input type="checkbox" checked={draft.productTypes.includes(productType)} onChange={() => toggleProductType(productType)} /><span>{productType}</span></label>)}</div></fieldset>}
        <label className="field"><span>芳療師標籤 <small>選填</small></span><input value={draft.tags.join("、")} onChange={(event) => update("tags", event.target.value.split(/[、,]/).map((item) => item.trim()).filter(Boolean))} placeholder="以逗號或頓號分隔" /></label>
        <label className="field"><span>備註 <small>選填</small></span><textarea rows={4} value={draft.notes} onChange={(event) => update("notes", event.target.value)} /></label>
      </section>
    </>
  );
}

function MaterialDetailPage({
  material,
  onBack,
  onSave,
  onDeactivate,
  onDelete,
}: {
  material: MaterialRecord;
  onBack: () => void;
  onSave: (draft: MaterialDraft) => void;
  onDeactivate: () => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [draft, setDraft] = useState<MaterialDraft>(() => ({
    name: material.name,
    category: material.category,
    status: material.status,
    botanicalName: material.botanicalName,
    englishName: material.englishName,
    family: material.family,
    plantPart: material.plantPart,
    extraction: material.extraction,
    origin: material.origin,
    supplier: material.supplier,
    aromaType: material.aromaType,
    tags: [...material.tags],
    notes: material.notes,
    productTypes: [...material.productTypes],
    unit: material.unit,
  }));
  const hasPublishedUsage = material.usageHistory.length > 0;

  function save() {
    if (!draft.name.trim()) return;
    onSave({ ...draft, name: draft.name.trim() });
    setEditing(false);
  }

  return (
    <div className="page-container material-detail-page">
      <button className="back-link" onClick={onBack}>← 返回原料庫</button>
      <section className="page-heading split-heading material-detail-heading"><div><p className="eyebrow">MAT-03・原料詳情</p><div className="material-title-line"><h1>{material.name}</h1><MaterialStatusPill status={material.status} /></div><p>{material.category}{material.botanicalName ? `・${material.botanicalName}` : ""}</p></div>{!editing && <button className="primary-button" onClick={() => setEditing(true)}>編輯原料</button>}</section>

      {editing ? (
        <div className="material-editor-card"><MaterialEditorFields draft={draft} onChange={setDraft} /><div className="form-actions"><button className="secondary-button" onClick={() => setEditing(false)}>取消</button><button className="primary-button" onClick={save}>儲存修改</button></div></div>
      ) : (
        <>
          <section className="material-read-section"><div className="section-heading"><h2>原料資料</h2></div><dl className="material-read-grid"><div><dt>中文名稱</dt><dd>{material.name}</dd></div><div><dt>類型</dt><dd>{material.category}</dd></div><div><dt>狀態</dt><dd>{material.status}</dd></div><div><dt>植物學名</dt><dd>{material.botanicalName || "未填寫"}</dd></div>{material.category === "精油" && <><div><dt>英文名稱</dt><dd>{material.englishName || "未填寫"}</dd></div><div><dt>科屬</dt><dd>{material.family || "未填寫"}</dd></div><div><dt>使用部位</dt><dd>{material.plantPart || "未填寫"}</dd></div><div><dt>萃取方式</dt><dd>{material.extraction || "未填寫"}</dd></div><div><dt>產地</dt><dd>{material.origin || "未填寫"}</dd></div><div><dt>香氣類型</dt><dd>{material.aromaType || "未填寫"}</dd></div></>}<div><dt>供應商</dt><dd>{material.supplier || "未填寫"}</dd></div><div><dt>使用單位</dt><dd>{material.unit}</dd></div><div className="material-read-full"><dt>可用產品類型</dt><dd>{material.productTypes.join("、") || "未設定"}</dd></div><div className="material-read-full"><dt>標籤</dt><dd>{material.tags.join("、") || "未填寫"}</dd></div><div className="material-read-full"><dt>備註</dt><dd>{material.notes || "未填寫"}</dd></div></dl></section>

          <section className="material-read-section"><div className="section-heading"><h2>使用歷史摘要</h2><p>只顯示正式發布配方中的引用。</p></div>{hasPublishedUsage ? <div className="material-usage-list">{material.usageHistory.map((usage) => <article key={`${usage.blendId}-${usage.date}`}><span aria-hidden="true">◇</span><div><strong>{usage.productName}</strong><p>{usage.clientName}・{usage.date}</p></div></article>)}</div> : <div className="empty-detail-card compact-empty"><span aria-hidden="true">—</span><div><strong>尚未用於正式發布配方</strong><p>新增草稿不會計入使用歷史。</p></div></div>}</section>

          <section className="material-management-zone"><div><h2>原料狀態管理</h2><p>{hasPublishedUsage ? "此原料曾用於正式發布配方，歷史 Snapshot 必須保留，因此不能刪除。" : "此原料尚未用於正式配方，可以停用或刪除。"}</p></div><div>{material.status === "啟用" && <button className="secondary-button" onClick={onDeactivate}>停用原料</button>}{!hasPublishedUsage && <button className="danger-button" onClick={() => setDeleteOpen(true)}>刪除原料</button>}</div></section>
        </>
      )}

      {deleteOpen && <Modal title="刪除這筆原料？" onClose={() => setDeleteOpen(false)}><p className="modal-description">刪除後無法復原。只有尚未被正式發布配方使用的原料可以刪除。</p><div className="modal-actions"><button className="secondary-button" onClick={() => setDeleteOpen(false)}>取消</button><button className="danger-button" onClick={onDelete}>確認刪除</button></div></Modal>}
    </div>
  );
}

function MaterialImportPage({ existingMaterials, onBack, onConfirm }: { existingMaterials: MaterialRecord[]; onBack: () => void; onConfirm: () => void }) {
  const [fileName, setFileName] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const previewRows = [
    { name: "羅文莎葉", category: "精油", supplier: "批次匯入示範供應商", duplicate: false },
    { name: "荷荷芭油", category: "基底／植物油", supplier: "批次匯入示範供應商", duplicate: false },
    { name: "高地真正薰衣草", category: "精油", supplier: "示範供應商 B", duplicate: existingMaterials.some((material) => material.name === "高地真正薰衣草") },
  ];

  function downloadTemplate(type: "CSV" | "Excel") {
    const rows = [
      ["中文名稱", "類型", "狀態", "植物學名", "英文名稱", "供應商", "單位", "標籤"],
      ["羅文莎葉", "精油", "啟用", "Cinnamomum camphora ct. cineole", "Ravintsara", "示範供應商", "滴", "清新"],
    ];
    const delimiter = type === "Excel" ? "\t" : ",";
    const content = rows.map((row) => row.join(delimiter)).join("\n");
    const blob = new Blob([`\ufeff${content}`], { type: type === "Excel" ? "application/vnd.ms-excel" : "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = type === "Excel" ? "原料批次匯入範本.xls" : "原料批次匯入範本.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-container material-import-page">
      <button className="back-link" onClick={onBack}>← 返回原料庫</button>
      <section className="page-heading"><p className="eyebrow">MAT-04・批次匯入</p><h1>批次匯入原料</h1><p>Prototype 會模擬檔案選擇、預覽、重複提醒與確認匯入。</p></section>
      <div className="import-stepper" aria-label="匯入步驟"><span className="active">1 下載範本</span><span className={fileName ? "active" : ""}>2 選擇檔案</span><span className={previewing ? "active" : ""}>3 預覽確認</span></div>

      <section className="import-section"><header><span>01</span><div><h2>下載範本</h2><p>依欄位填寫後，再回到這裡選擇檔案。</p></div></header><div className="template-actions"><button className="secondary-button" onClick={() => downloadTemplate("Excel")}>下載 Excel 範本</button><button className="secondary-button" onClick={() => downloadTemplate("CSV")}>下載 CSV 範本</button></div></section>
      <section className="import-section"><header><span>02</span><div><h2>選擇檔案</h2><p>本 Prototype 不會真的解析檔案內容。</p></div></header><label className="import-file-picker"><input type="file" accept=".csv,.xlsx,.xls" onChange={(event) => { setFileName(event.target.files?.[0]?.name ?? ""); setPreviewing(false); }} /><span aria-hidden="true">↑</span><strong>{fileName || "選擇 Excel／CSV 檔案"}</strong><small>{fileName ? "已選擇檔案，可以產生示範預覽。" : "支援 .xlsx、.xls、.csv"}</small></label><button className="primary-button import-preview-button" disabled={!fileName} onClick={() => setPreviewing(true)}>預覽匯入內容</button></section>

      {previewing && <section className="import-section import-preview-section"><header><span>03</span><div><h2>預覽與重複提醒</h2><p>共讀取 3 筆，其中 1 筆可能重複。</p></div></header><div className="import-duplicate-alert"><span>!</span><div><strong>發現可能重複的原料</strong><p>「高地真正薰衣草」已存在，確認匯入時會略過這一筆。</p></div></div><div className="import-preview-table"><div className="import-preview-head"><span>名稱</span><span>類型</span><span>供應商</span><span>結果</span></div>{previewRows.map((row) => <div key={row.name}><strong>{row.name}</strong><span>{row.category}</span><span>{row.supplier}</span><em className={row.duplicate ? "is-duplicate" : ""}>{row.duplicate ? "可能重複・略過" : "可匯入"}</em></div>)}</div><div className="import-confirm-actions"><button className="secondary-button" onClick={() => setPreviewing(false)}>重新選擇</button><button className="primary-button" onClick={onConfirm}>確認匯入 2 筆</button></div></section>}
    </div>
  );
}
