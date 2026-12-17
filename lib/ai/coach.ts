import "server-only";
import type {
  AiCoachAction,
  AiCoachMood,
  AiCoachSnapshot,
  CalendarDayRecord,
  DashboardTask,
  FuelTrackerState,
  Gender,
  OrbStatus,
  PillarCategory,
} from "@/lib/types/dashboard";
import {
  aiCoachActionSchema,
  aiCoachLlmOutputSchema,
  type AiCoachLlmOutput,
} from "@/lib/validators/dashboard";
import { z } from "zod";

export const MAX_DAILY_AI_REFRESHES = 2;
const GEMINI_ATTEMPT_TIMEOUT_MS = 10000;
const GEMINI_TOTAL_BUDGET_MS = 15000;

export interface CoachContextInput {
  userName: string;
  gender: Gender;
  todayIso: string;
  mood: AiCoachMood;
  streakDays: number;
  holidayQuotaLeft: number;
  holidayQuotaMax: number;
  waterGlasses: number;
  mealsDoneCount: number;
  orbStatuses: Record<PillarCategory, OrbStatus>;
  todayTasks: Pick<DashboardTask, "title" | "category" | "meta" | "completed">[];
  pillar7dCounts: Record<PillarCategory, number>;
}

const storedActionsArraySchema = z.array(aiCoachActionSchema);

export function parseStoredCoachActions(actionsJson: string): AiCoachAction[] {
  try {
    const raw: unknown = JSON.parse(actionsJson);
    const parsed = storedActionsArraySchema.safeParse(raw);
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function computePillar7dCounts(
  history27Days: readonly CalendarDayRecord[],
  todayTasks: readonly Pick<DashboardTask, "category" | "completed">[]
): Record<PillarCategory, number> {
  const counts: Record<PillarCategory, number> = {
    digital: 0,
    body: 0,
    fuel: 0,
    soul: 0,
  };

  // 6 hari terakhir dari history + hari ini = 7 hari
  const last6Days = history27Days.slice(-6);
  for (const day of last6Days) {
    const seen = new Set<PillarCategory>();
    for (const item of day.completedTasks) {
      seen.add(item.category);
    }
    for (const p of seen) {
      counts[p] += 1;
    }
  }

  const todaySeen = new Set<PillarCategory>();
  for (const task of todayTasks) {
    if (task.completed) todaySeen.add(task.category);
  }
  for (const p of todaySeen) {
    counts[p] += 1;
  }

  return counts;
}

export function buildRuleBasedCoach(ctx: CoachContextInput): AiCoachLlmOutput {
  const donePillars = (
    ["digital", "body", "fuel", "soul"] as const
  ).filter((p) => ctx.orbStatuses[p] === "done");

  const digitalDoneCount = ctx.todayTasks.filter(
    (t) => t.category === "digital" && t.completed
  ).length;
  const latestCompleted = ctx.todayTasks.find((t) => t.completed);

  // Burnout & 7-day summary
  let burnoutSummary: string;
  if (ctx.pillar7dCounts.digital >= 4 && ctx.pillar7dCounts.body <= 1) {
    burnoutSummary = `Waspada ringan: 7 hari terakhir Digital aktif ${ctx.pillar7dCounts.digital}x, sedangkan Body baru ${ctx.pillar7dCounts.body}x. Selipkan gerak ringan hari ini.`;
  } else if (donePillars.length >= 3) {
    burnoutSummary = `Ritme sangat seimbang! Kamu menjaga ${donePillars.length}/4 pilar hari ini dan streak ${ctx.streakDays} hari tetap aman.`;
  } else {
    burnoutSummary = `Risiko burnout rendah. Dalam 7 hari terakhir: Digital ${ctx.pillar7dCounts.digital}x, Fuel ${ctx.pillar7dCounts.fuel}x, Body ${ctx.pillar7dCounts.body}x, Soul ${ctx.pillar7dCounts.soul}x.`;
  }

  // Quick Mood Responses
  if (ctx.mood === "tired") {
    return {
      speech: `Kalau lagi capek jangan dipaksa berat-berat ya, ${ctx.userName}. Minum segelas air dulu atau istirahatkan mata—kamu masih punya ${ctx.holidayQuotaLeft}/${ctx.holidayQuotaMax} Kuota Libur.`,
      burnoutSummary,
      actions: [
        ctx.waterGlasses < 8
          ? { id: "add_water", label: "Catat Air di Fuel", variant: "emerald" }
          : { id: "add_soul", label: "Buka Pilar Soul", variant: "emerald" },
        { id: "open_fokus", label: "Buka Eye Detox", variant: "blue" },
      ],
    };
  }

  if (ctx.mood === "boost") {
    return {
      speech: `Streak kamu sudah ${ctx.streakDays} hari lho, ${ctx.userName}! Satu langkah kecil sekarang aja sudah cukup buat menjaga momentum hari ini.`,
      burnoutSummary,
      actions: [
        ctx.orbStatuses.body !== "done"
          ? { id: "add_stretch", label: "Gerak di Body", variant: "amber" }
          : { id: "open_fokus", label: "Mulai Sesi Fokus", variant: "blue" },
        ctx.waterGlasses < 8
          ? { id: "add_water", label: "Catat Air di Fuel", variant: "emerald" }
          : { id: "open_recap", label: "Lihat Recap", variant: "outline" },
      ],
    };
  }

  if (ctx.mood === "gap") {
    const missing: PillarCategory[] = (
      ["fuel", "body", "soul", "digital"] as const
    ).filter((p) => ctx.orbStatuses[p] !== "done");

    const topMissing = missing[0];
    const actions: AiCoachAction[] = [];

    if (ctx.waterGlasses < 8) {
      actions.push({ id: "add_water", label: "Catat Air di Fuel", variant: "emerald" });
    }
    if (ctx.orbStatuses.body !== "done" && actions.length < 2) {
      actions.push({
        id: "add_stretch",
        label: "Gerak di Body",
        variant: "amber",
      });
    }
    if (ctx.orbStatuses.soul !== "done" && actions.length < 2) {
      actions.push({
        id: "add_soul",
        label: "Catat Bacaan Soul",
        variant: "emerald",
      });
    }
    if (actions.length === 0) {
      actions.push({ id: "open_recap", label: "Lihat Kartu Recap", variant: "emerald" });
    }

    const speech = topMissing
      ? `Yang paling cepat menaikkan ritmemu sekarang adalah melengkapi pilar ${topMissing.toUpperCase()}. Yuk cicil satu aksi ringan di bawah!`
      : `Semua 4 pilarmu hari ini sudah lengkap! Saatnya pamerkan pencapaianmu di BeHealth Recap.`;

    return { speech, burnoutSummary, actions };
  }

  // Default contextual suggestion
  if (donePillars.length === 4) {
    return {
      speech: `Hari Sempurna 4/4 tercapai, ${ctx.userName}! Semua pilar hari ini beres—yuk abadikan dan bagikan progresmu di Recap.`,
      burnoutSummary,
      actions: [{ id: "open_recap", label: "Buka Kartu Recap", variant: "emerald" }],
    };
  }

  if (donePillars.length === 3) {
    const lastMissing = (["digital", "body", "fuel", "soul"] as const).find(
      (p) => ctx.orbStatuses[p] !== "done"
    );
    const actionMap: Record<PillarCategory, AiCoachAction> = {
      fuel: { id: "add_water", label: "Catat Air di Fuel", variant: "emerald" },
      body: { id: "add_stretch", label: "Gerak di Body", variant: "amber" },
      soul: { id: "add_soul", label: "Catat Bacaan Soul", variant: "emerald" },
      digital: { id: "open_fokus", label: "Buka Ruang Fokus", variant: "blue" },
    };
    return {
      speech: `Tinggal 1 pilar lagi (${lastMissing?.toUpperCase() ?? "Soul"}) untuk capai Hari Sempurna 4/4! Satu langkah lagi beres.`,
      burnoutSummary,
      actions: [
        actionMap[lastMissing ?? "soul"],
        { id: "open_recap", label: "Lihat Recap", variant: "outline" },
      ],
    };
  }

  if (digitalDoneCount > 0 && ctx.orbStatuses.body !== "done") {
    const titleHint = latestCompleted ? `"${latestCompleted.title}" ` : "";
    return {
      speech: `Fokus ${titleHint}tadi keren! Tapi airmu baru ${ctx.waterGlasses}/8 gelas dan pilar Body belum aktif. Yuk minum dulu & lemesin bahu 10 menit.`,
      burnoutSummary,
      actions: [
        { id: "add_water", label: "Catat Air di Fuel", variant: "emerald" },
        { id: "add_stretch", label: "Gerak di Body", variant: "amber" },
      ],
    };
  }

  if (ctx.waterGlasses < 4) {
    return {
      speech: `Halo ${ctx.userName}! Air minum hari ini baru ${ctx.waterGlasses}/8 gelas. Mulai dari hal paling gampang dulu yuk—minum segelas air atau fokus ringan.`,
      burnoutSummary,
      actions: [
        { id: "add_water", label: "Catat Air di Fuel", variant: "emerald" },
        { id: "open_fokus", label: "Buka Ruang Fokus", variant: "blue" },
      ],
    };
  }

  return {
    speech: `Ritme harianmu sudah berjalan baik (${ctx.waterGlasses}/8 gelas air). Tambahkan 1 sesi gerak atau bacaan singkat biar 4 pilarmu makin seimbang!`,
    burnoutSummary,
    actions: [
      ctx.orbStatuses.body !== "done"
        ? { id: "add_stretch", label: "Gerak di Body", variant: "amber" }
        : { id: "add_soul", label: "Catat Bacaan Soul", variant: "emerald" },
      { id: "open_fokus", label: "Buka Ruang Fokus", variant: "blue" },
    ],
  };
}

function parseGeminiApiKeys(): string[] {
  const combined = [
    process.env.GEMINI_API_KEYS ?? "",
    process.env.GEMINI_API_KEY ?? "",
  ].join(",");

  const unique = new Set<string>();
  for (const part of combined.split(/[\s,;]+/)) {
    const cleaned = part.trim().replace(/^["']|["']$/g, "");
    if (cleaned.length > 0) {
      unique.add(cleaned);
    }
  }
  return Array.from(unique);
}

function resolveGeminiEndpoints(apiKey: string): string[] {
  const encodedKey = encodeURIComponent(apiKey);
  const aiStudioUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodedKey}`;
  const aiPlatformUrl = `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-3.5-flash-lite:generateContent?key=${encodedKey}`;

  if (apiKey.startsWith("AQ.")) {
    return [aiStudioUrl, aiPlatformUrl];
  }
  return [aiStudioUrl];
}

async function callGeminiEndpoint(
  endpoint: string,
  prompt: string,
  timeoutMs: number
): Promise<{ ok: true; data: AiCoachLlmOutput } | { ok: false; retryAlt: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 512,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errSnippet = (await response.text().catch(() => ""))
        .replace(/\s+/g, " ")
        .slice(0, 260);
      console.warn(
        `[BeHealth Coach] Gemini HTTP ${response.status}: ${errSnippet || response.statusText}`
      );
      return {
        ok: false,
        retryAlt: response.status === 403 || response.status === 404 || response.status === 400,
      };
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      console.warn("[BeHealth Coach] Gemini returned empty candidate text.");
      return { ok: false, retryAlt: false };
    }

    const parsedJson: unknown = JSON.parse(rawText);
    const validated = aiCoachLlmOutputSchema.safeParse(parsedJson);
    if (!validated.success) {
      console.warn(
        "[BeHealth Coach] Gemini JSON failed schema validation:",
        validated.error.issues[0]?.message ?? "invalid structure"
      );
      return { ok: false, retryAlt: false };
    }

    return { ok: true, data: validated.data };
  } catch (err) {
    const reason =
      err instanceof Error ? `${err.name}: ${err.message}` : "unknown error";
    console.warn(`[BeHealth Coach] Gemini request failed (${reason}).`);
    return { ok: false, retryAlt: false };
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiWithKey(
  apiKey: string,
  prompt: string,
  timeoutMs: number
): Promise<AiCoachLlmOutput | null> {
  const endpoints = resolveGeminiEndpoints(apiKey);
  for (let i = 0; i < endpoints.length; i++) {
    const res = await callGeminiEndpoint(endpoints[i], prompt, timeoutMs);
    if (res.ok) return res.data;
    if (!res.retryAlt) return null;
  }
  return null;
}

export async function generateAiCoachAdvice(
  ctx: CoachContextInput
): Promise<AiCoachLlmOutput & { source: "gemini" | "fallback" }> {
  const fallback = buildRuleBasedCoach(ctx);
  const apiKeys = parseGeminiApiKeys();

  if (apiKeys.length === 0) {
    return { ...fallback, source: "fallback" };
  }

  const personaName = ctx.gender === "female" ? "Mina" : "Bimo";
  const prompt = [
    `Kamu adalah ${personaName}, maskot pendamping kesehatan digital BeHealth yang ramah, santai, hangat, dan ringkas (bahasa Indonesia).`,
    `Tugasmu: beri 1-2 kalimat saran praktis berdasarkan data nyata user hari ini (jangan mengarang angka, jangan pakai emoji berlebihan).`,
    `Data user:`,
    JSON.stringify({
      nama: ctx.userName,
      mood: ctx.mood,
      streakHari: ctx.streakDays,
      kuotaLibur: `${ctx.holidayQuotaLeft}/${ctx.holidayQuotaMax}`,
      airGelas: `${ctx.waterGlasses}/8`,
      makanHariIni: `${ctx.mealsDoneCount}/3`,
      status4Pilar: ctx.orbStatuses,
      tugasHariIni: ctx.todayTasks.slice(0, 6),
      aktivitas7Hari: ctx.pillar7dCounts,
    }),
    `Kembalikan HANYA JSON valid dengan struktur:`,
    `{`,
    `  "speech": "1-2 kalimat ramah maksimal 240 karakter",`,
    `  "burnoutSummary": "1 kalimat evaluasi 7 hari maksimal 200 karakter",`,
    `  "actions": [`,
    `    { "id": "add_water" | "add_stretch" | "add_soul" | "open_fokus" | "open_recap", "label": "teks tombol navigasi singkat <= 28 karakter (tanpa awalan + karena tombol membuka halaman pilar)", "variant": "emerald" | "blue" | "amber" | "outline" }`,
    `  ] (minimal 1, maksimal 2 item)`,
    `}`,
  ].join("\n");

  const startIndex = Math.floor(Math.random() * apiKeys.length);
  const deadline = Date.now() + GEMINI_TOTAL_BUDGET_MS;

  for (let offset = 0; offset < apiKeys.length; offset++) {
    const remainingBudget = deadline - Date.now();
    if (remainingBudget < 800) break;

    const keyIndex = (startIndex + offset) % apiKeys.length;
    const timeoutMs = Math.min(GEMINI_ATTEMPT_TIMEOUT_MS, remainingBudget);
    const result = await callGeminiWithKey(
      apiKeys[keyIndex],
      prompt,
      timeoutMs
    );

    if (result) {
      return {
        ...result,
        source: "gemini",
      };
    }

    if (offset + 1 < apiKeys.length) {
      console.warn(
        `[BeHealth Coach] Key #${keyIndex + 1}/${apiKeys.length} gagal, mencoba key berikutnya...`
      );
    }
  }

  return { ...fallback, source: "fallback" };
}

export function buildInitialCoachSnapshot(
  todayIso: string,
  userName: string,
  gender: Gender,
  streakDays: number,
  holidayQuotaLeft: number,
  holidayQuotaMax: number,
  fuelTracker: FuelTrackerState,
  orbStatuses: Record<PillarCategory, OrbStatus>,
  todayTasks: readonly DashboardTask[],
  history27Days: readonly CalendarDayRecord[]
): AiCoachSnapshot {
  const mealsDoneCount =
    (fuelTracker.mealsDone.pagi ? 1 : 0) +
    (fuelTracker.mealsDone.siang ? 1 : 0) +
    (fuelTracker.mealsDone.malam ? 1 : 0);

  const generated = buildRuleBasedCoach({
    userName,
    gender,
    todayIso,
    mood: "default",
    streakDays,
    holidayQuotaLeft,
    holidayQuotaMax,
    waterGlasses: fuelTracker.waterGlasses,
    mealsDoneCount,
    orbStatuses,
    todayTasks: todayTasks.map((t) => ({
      title: t.title,
      category: t.category,
      meta: t.meta,
      completed: t.completed,
    })),
    pillar7dCounts: computePillar7dCounts(history27Days, todayTasks),
  });

  return {
    logDate: todayIso,
    refreshCount: 0,
    maxRefreshes: MAX_DAILY_AI_REFRESHES,
    speech: generated.speech,
    burnoutSummary: generated.burnoutSummary,
    actions: generated.actions,
    source: "fallback",
    updatedAtIso: new Date().toISOString(),
  };
}
