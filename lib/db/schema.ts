import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// ============================================================================
// ENUMS
// ============================================================================

export const genderEnum = pgEnum("gender", ["male", "female"]);

export const activityCategoryEnum = pgEnum("activity_category", [
  "digital",
  "body",
  "soul",
]);

export const digitalPresetEnum = pgEnum("digital_preset", [
  "eye_detox",
  "focus_work",
]);

export const bodyUnitEnum = pgEnum("body_unit", ["menit", "rep"]);

export const soulTypeEnum = pgEnum("soul_type", [
  "buku",
  "kitab_suci",
  "artikel",
]);

export const kanbanStatusEnum = pgEnum("kanban_status", [
  "todo",
  "in_progress",
  "done",
]);

export const aiCoachSourceEnum = pgEnum("ai_coach_source", [
  "gemini",
  "fallback",
]);

// ============================================================================
// 1. USERS & CUSTOM SESSIONS
// ============================================================================

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  gender: genderEnum("gender").notNull().default("male"),
  motto: text("motto").notNull().default("Lakukan, biasakan, pamerkan!"),
  timezone: text("timezone").notNull().default("Asia/Jakarta"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    // SHA-256 hex digest dari raw session token di HttpOnly cookie
    id: text("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rememberMe: boolean("remember_me").notNull().default(false),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)]
);

// ============================================================================
// 2. DAILY FUEL TRACKER (SINGLETON PER USER PER DAY)
// ============================================================================

export const dailyFuelLogs = pgTable(
  "daily_fuel_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    logDate: date("log_date", { mode: "string" }).notNull(),
    waterGlasses: smallint("water_glasses").notNull().default(0),
    mealPagi: boolean("meal_pagi").notNull().default(false),
    mealSiang: boolean("meal_siang").notNull().default(false),
    mealMalam: boolean("meal_malam").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("daily_fuel_user_date_uidx").on(table.userId, table.logDate),
  ]
);

// ============================================================================
// 3. DAILY ACTIVITIES (DIGITAL, BODY, SOUL)
// ============================================================================

export const dailyActivities = pgTable(
  "daily_activities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    logDate: date("log_date", { mode: "string" }).notNull(),
    category: activityCategoryEnum("category").notNull(),
    title: text("title").notNull(),
    completed: boolean("completed").notNull().default(false),
    // Kolom terstruktur khusus pilar Digital
    digitalPreset: digitalPresetEnum("digital_preset"),
    durationMinutes: integer("duration_minutes"),
    // Kolom terstruktur khusus pilar Body
    bodyValue: integer("body_value"),
    bodyUnit: bodyUnitEnum("body_unit"),
    // Kolom terstruktur khusus pilar Soul
    soulType: soulTypeEnum("soul_type"),
    soulPages: integer("soul_pages"),
    // Idempotency key untuk persiapan PWA offline sync
    clientEventId: text("client_event_id").unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("daily_activities_user_date_idx").on(table.userId, table.logDate),
  ]
);

// ============================================================================
// 4. STANDALONE FOCUS KANBAN BOARD (CROSS-DAY)
// ============================================================================

export const focusKanbanCards = pgTable(
  "focus_kanban_cards",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    status: kanbanStatusEnum("status").notNull().default("todo"),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("focus_kanban_user_status_pos_idx").on(
      table.userId,
      table.status,
      table.position
    ),
  ]
);

// ============================================================================
// 5. HOLIDAY REST DAYS (STREAK FREEZE & WEEKLY SUNDAY RESET QUOTA)
// ============================================================================

export const holidayRestDays = pgTable(
  "holiday_rest_days",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    restDate: date("rest_date", { mode: "string" }).notNull(),
    // Tanggal hari Minggu terdekat (awal minggu) untuk menghitung kuota max 2/minggu
    weekStartDate: date("week_start_date", { mode: "string" }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("holiday_rest_user_date_uidx").on(table.userId, table.restDate),
    index("holiday_rest_user_week_idx").on(table.userId, table.weekStartDate),
  ]
);

// ============================================================================
// 6. DAILY AI COACH LOGS (CACHED PER USER PER DAY, MAX 2 REFRESHES/DAY)
// ============================================================================

export const dailyAiCoachLogs = pgTable(
  "daily_ai_coach_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    logDate: date("log_date", { mode: "string" }).notNull(),
    refreshCount: smallint("refresh_count").notNull().default(0),
    speech: text("speech").notNull(),
    burnoutSummary: text("burnout_summary").notNull(),
    actionsJson: text("actions_json").notNull().default("[]"),
    source: aiCoachSourceEnum("source").notNull().default("fallback"),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("daily_ai_coach_user_date_uidx").on(
      table.userId,
      table.logDate
    ),
  ]
);
