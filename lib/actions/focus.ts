"use server";

import { requireUser } from "@/lib/auth/session";
import { getTodayIsoInTimeZone } from "@/lib/dashboard/date-utils";
import { getDb } from "@/lib/db";
import { dailyActivities } from "@/lib/db/schema";
import { DIGITAL_PRESETS } from "@/lib/utils";
import { completeDigitalSessionSchema } from "@/lib/validators/dashboard";

export async function completeDigitalSessionAction(input: {
  presetKey: "eye_detox" | "focus_work";
  durationMinutes: number;
}): Promise<{ id: string } | { error: string }> {
  const parsed = completeDigitalSessionSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Data sesi fokus tidak valid." };
  }

  const preset = DIGITAL_PRESETS.find(
    (item) => item.key === parsed.data.presetKey
  );
  if (!preset) {
    return { error: "Preset sesi tidak ditemukan." };
  }

  const user = await requireUser();
  const db = getDb();
  const logDate = getTodayIsoInTimeZone(user.timezone);

  const [created] = await db
    .insert(dailyActivities)
    .values({
      userId: user.id,
      logDate,
      category: "digital",
      title: preset.title,
      completed: true,
      digitalPreset: parsed.data.presetKey,
      durationMinutes: parsed.data.durationMinutes,
    })
    .returning({ id: dailyActivities.id });

  return { id: created.id };
}
