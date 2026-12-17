import { randomBytes, scrypt } from "node:crypto";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import {
  getTodayIsoInTimeZone,
  shiftIsoDate,
} from "../dashboard/date-utils";
import * as schema from "./schema";

config({ path: ".env.local" });
config({ path: ".env" });

function hashPasswordForSeed(plain: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const saltHex = randomBytes(16).toString("hex");
    scrypt(plain, saltHex, 64, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(`${saltHex}:${derivedKey.toString("hex")}`);
    });
  });
}

interface DemoAccountSpec {
  name: string;
  email: string;
  gender: "male" | "female";
  motto: string;
  todayFuel: {
    waterGlasses: number;
    mealPagi: boolean;
    mealSiang: boolean;
    mealMalam: boolean;
  };
  todayBody: {
    title: string;
    value: number;
    unit: "menit" | "rep";
    completed: boolean;
  }[];
  kanban: { title: string; status: "todo" | "in_progress" | "done" }[];
}

const DEMO_ACCOUNTS: readonly DemoAccountSpec[] = [
  {
    name: "Syawal",
    email: "syawal@behealth.app",
    gender: "male",
    motto: "Lakukan, biasakan, pamerkan!",
    todayFuel: {
      waterGlasses: 8,
      mealPagi: true,
      mealSiang: true,
      mealMalam: false,
    },
    todayBody: [
      {
        title: "Peregangan Sore",
        value: 15,
        unit: "menit",
        completed: false,
      },
    ],
    kanban: [
      { title: "Rapikan catatan materi kuliah", status: "todo" },
      { title: "Selesaikan revisi desain UI", status: "in_progress" },
      { title: "Review ringkasan progres mingguan", status: "done" },
    ],
  },
  {
    name: "Nadia",
    email: "nadia@behealth.app",
    gender: "female",
    motto: "Lakukan, biasakan, pamerkan!",
    todayFuel: {
      waterGlasses: 8,
      mealPagi: true,
      mealSiang: true,
      mealMalam: true,
    },
    todayBody: [
      {
        title: "Yoga Ringan",
        value: 20,
        unit: "menit",
        completed: false,
      },
    ],
    kanban: [
      { title: "Rapikan moodboard desain", status: "todo" },
      { title: "Finalisasi komponen dashboard", status: "in_progress" },
      { title: "Export Recap mingguan", status: "done" },
    ],
  },
];

async function seedDemoUser(
  db: ReturnType<typeof drizzle<typeof schema>>,
  spec: DemoAccountSpec,
  passwordHash: string,
  todayIso: string
) {
  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, spec.email))
    .limit(1);

  let userId: string;

  if (existing[0]) {
    userId = existing[0].id;
    await db
      .update(schema.users)
      .set({
        name: spec.name,
        gender: spec.gender,
        motto: spec.motto,
        passwordHash,
        updatedAt: new Date(),
      })
      .where(eq(schema.users.id, userId));

    // Bersihkan data lama milik akun demo agar idempotent
    await Promise.all([
      db
        .delete(schema.dailyActivities)
        .where(eq(schema.dailyActivities.userId, userId)),
      db
        .delete(schema.dailyFuelLogs)
        .where(eq(schema.dailyFuelLogs.userId, userId)),
      db
        .delete(schema.focusKanbanCards)
        .where(eq(schema.focusKanbanCards.userId, userId)),
      db
        .delete(schema.holidayRestDays)
        .where(eq(schema.holidayRestDays.userId, userId)),
    ]);
  } else {
    const [created] = await db
      .insert(schema.users)
      .values({
        name: spec.name,
        email: spec.email,
        passwordHash,
        gender: spec.gender,
        motto: spec.motto,
        timezone: "Asia/Jakarta",
      })
      .returning({ id: schema.users.id });
    userId = created.id;
  }

  const activityRows: (typeof schema.dailyActivities.$inferInsert)[] = [];
  const fuelRows: (typeof schema.dailyFuelLogs.$inferInsert)[] = [];

  // 27 hari riwayat realistis sebelum hari ini (untuk Kalender 28 Hari & Recap)
  for (let daysAgo = 27; daysAgo >= 1; daysAgo--) {
    const logDate = shiftIsoDate(todayIso, -daysAgo);

    // Hari ke-22 dan ke-14 sengaja kosong untuk memperlihatkan tiket libur / variasi heatmap
    if (daysAgo === 22 || daysAgo === 14) {
      continue;
    }

    // Fuel
    fuelRows.push({
      userId,
      logDate,
      waterGlasses: daysAgo % 3 === 0 ? 7 : 8,
      mealPagi: true,
      mealSiang: true,
      mealMalam: daysAgo % 2 === 0,
    });

    // Digital
    activityRows.push({
      userId,
      logDate,
      category: "digital",
      title: "Fokus Kerja",
      completed: true,
      digitalPreset: "focus_work",
      durationMinutes: daysAgo % 2 === 0 ? 45 : 25,
    });

    if (daysAgo % 2 === 1) {
      activityRows.push({
        userId,
        logDate,
        category: "digital",
        title: "Istirahat Mata / Detox",
        completed: true,
        digitalPreset: "eye_detox",
        durationMinutes: 15,
      });
    }

    // Body
    if (daysAgo % 2 === 0 || daysAgo <= 5) {
      activityRows.push({
        userId,
        logDate,
        category: "body",
        title: spec.gender === "male" ? "Peregangan Leher & Bahu" : "Yoga Ringan",
        completed: true,
        bodyValue: 15,
        bodyUnit: "menit",
      });
    }

    if (daysAgo === 1 || daysAgo === 3) {
      activityRows.push({
        userId,
        logDate,
        category: "body",
        title: spec.gender === "male" ? "Push-up" : "Squat",
        completed: true,
        bodyValue: 25,
        bodyUnit: "rep",
      });
    }

    // Soul
    if (daysAgo % 2 === 1 || daysAgo <= 4) {
      activityRows.push({
        userId,
        logDate,
        category: "soul",
        title: spec.gender === "male" ? "Atomic Habits" : "Filosofi Teras",
        completed: true,
        soulType: "buku",
        soulPages: 12,
      });
    }

    if (daysAgo === 1) {
      activityRows.push({
        userId,
        logDate,
        category: "soul",
        title: spec.gender === "male" ? "Surah Al-Mulk" : "Surah Yasin",
        completed: true,
        soulType: "kitab_suci",
        soulPages: 4,
      });
      activityRows.push({
        userId,
        logDate,
        category: "soul",
        title: "Menjaga Kesehatan Mata di Era Layar",
        completed: true,
        soulType: "artikel",
        soulPages: 5,
      });
    }
  }

  // Data hari ini
  fuelRows.push({
    userId,
    logDate: todayIso,
    ...spec.todayFuel,
  });

  for (const bodyItem of spec.todayBody) {
    activityRows.push({
      userId,
      logDate: todayIso,
      category: "body",
      title: bodyItem.title,
      completed: bodyItem.completed,
      bodyValue: bodyItem.value,
      bodyUnit: bodyItem.unit,
    });
  }

  await db.insert(schema.dailyFuelLogs).values(fuelRows);
  await db.insert(schema.dailyActivities).values(activityRows);
  await db.insert(schema.focusKanbanCards).values(
    spec.kanban.map((card, index) => ({
      userId,
      title: card.title,
      status: card.status,
      position: index,
    }))
  );
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error(
      "DATABASE_URL belum diatur di .env.local. Salin .env.example ke .env.local terlebih dahulu."
    );
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql, { schema });
  const todayIso = getTodayIsoInTimeZone("Asia/Jakarta");
  const passwordHash = await hashPasswordForSeed("password123");

  for (const spec of DEMO_ACCOUNTS) {
    await seedDemoUser(db, spec, passwordHash, todayIso);
    console.log(`Seeded demo account: ${spec.email} (password: password123)`);
  }

  console.log("Seeding selesai!");
}

main().catch((err) => {
  console.error("Gagal menjalankan seed:", err);
  process.exit(1);
});
