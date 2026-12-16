"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  BerandaSnapshot,
  BerandaStats,
  CalendarDayRecord,
  DashboardTask,
  DashboardTheme,
  DigitalPresetKey,
  FuelPresetKey,
  FuelTrackerState,
  Gender,
  MealSlot,
  OrbStatus,
  PillarCategory,
} from "@/lib/types/dashboard";
import type {
  BodyTaskInput,
  SoulReadingInput,
} from "@/lib/validators/dashboard";
import {
  calculateBerandaStats,
  deriveOrbStatuses,
  DIGITAL_PRESETS,
  formatBodyMetric,
  formatSoulReadingMeta,
  FUEL_PRESETS,
  resolveDashboardTheme,
} from "@/lib/utils";

interface DashboardContextValue {
  user: BerandaSnapshot["user"];
  gender: Gender;
  theme: DashboardTheme;
  streakDays: number;
  holidayQuotaLeft: number;
  holidayQuotaMax: number;
  tasks: DashboardTask[];
  fuelTracker: FuelTrackerState;
  stats: BerandaStats;
  orbStatuses: Record<PillarCategory, OrbStatus>;
  calendarDays: CalendarDayRecord[];
  // Digital (Ruang Fokus)
  toggleDigitalPresetActive: (key: DigitalPresetKey) => void;
  setDigitalPresetCompleted: (
    key: DigitalPresetKey,
    completed: boolean,
    customMeta?: string
  ) => void;
  // Body (Ruang Pemulihan)
  addBodyTask: (input: BodyTaskInput) => void;
  editBodyTask: (taskId: string, input: BodyTaskInput) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  // Fuel (Ruang Pemulihan)
  toggleFuelPresetActive: (key: FuelPresetKey) => void;
  setWaterGlasses: (glasses: number) => void;
  toggleMealSlot: (slot: MealSlot) => void;
  // Soul (Ruang Pemulihan)
  addSoulReading: (input: SoulReadingInput) => void;
  editSoulReading: (taskId: string, input: SoulReadingInput) => void;
  // Profil
  updateUserName: (name: string) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

interface DashboardProviderProps {
  initialSnapshot: BerandaSnapshot;
  children: React.ReactNode;
}

function countMealsDone(meals: Record<MealSlot, boolean>): number {
  return (
    (meals.pagi ? 1 : 0) + (meals.siang ? 1 : 0) + (meals.malam ? 1 : 0)
  );
}

export function DashboardProvider({
  initialSnapshot,
  children,
}: DashboardProviderProps) {
  const [user, setUser] = useState<BerandaSnapshot["user"]>(
    initialSnapshot.user
  );
  const [tasks, setTasks] = useState<DashboardTask[]>(initialSnapshot.tasks);
  const [fuelTracker, setFuelTracker] = useState<FuelTrackerState>(
    initialSnapshot.fuelTracker
  );
  const nextTaskIdRef = useRef(initialSnapshot.tasks.length + 10);

  const gender = user.gender;
  const theme = resolveDashboardTheme(gender);

  // --- Digital (Ruang Fokus) ---
  const toggleDigitalPresetActive = useCallback((key: DigitalPresetKey) => {
    const preset = DIGITAL_PRESETS.find((item) => item.key === key);
    if (!preset) return;

    setTasks((prev) => {
      const exists = prev.some((task) => task.presetKey === key);
      if (exists) {
        return prev.filter((task) => task.presetKey !== key);
      }
      return [
        ...prev,
        {
          id: `digital-${key}`,
          title: preset.title,
          category: "digital",
          meta: preset.defaultMeta,
          completed: false,
          presetKey: key,
        },
      ];
    });
  }, []);

  const setDigitalPresetCompleted = useCallback(
    (key: DigitalPresetKey, completed: boolean, customMeta?: string) => {
      const preset = DIGITAL_PRESETS.find((item) => item.key === key);
      if (!preset) return;

      setTasks((prev) => {
        const exists = prev.some((task) => task.presetKey === key);
        if (exists) {
          return prev.map((task) =>
            task.presetKey === key
              ? {
                  ...task,
                  completed,
                  meta: customMeta ?? task.meta,
                }
              : task
          );
        }
        if (!completed) return prev;
        return [
          ...prev,
          {
            id: `digital-${key}`,
            title: preset.title,
            category: "digital",
            meta: customMeta ?? preset.defaultMeta,
            completed: true,
            presetKey: key,
          },
        ];
      });
    },
    []
  );

  // --- Body (Ruang Pemulihan) ---
  const addBodyTask = useCallback((input: BodyTaskInput) => {
    const id = `body-${nextTaskIdRef.current++}`;
    setTasks((prev) => [
      ...prev,
      {
        id,
        title: input.title,
        category: "body",
        meta: formatBodyMetric(input.value, input.unit),
        completed: false,
        bodyMetric: {
          value: input.value,
          unit: input.unit,
        },
      },
    ]);
  }, []);

  const editBodyTask = useCallback((taskId: string, input: BodyTaskInput) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId && task.category === "body"
          ? {
              ...task,
              title: input.title,
              meta: formatBodyMetric(input.value, input.unit),
              bodyMetric: {
                value: input.value,
                unit: input.unit,
              },
            }
          : task
      )
    );
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  }, []);

  // --- Fuel (Ruang Pemulihan) ---
  const toggleFuelPresetActive = useCallback(
    (key: FuelPresetKey) => {
      const preset = FUEL_PRESETS.find((item) => item.key === key);
      if (!preset) return;

      setTasks((prev) => {
        const exists = prev.some((task) => task.presetKey === key);
        if (exists) {
          return prev.filter((task) => task.presetKey !== key);
        }

        if (key === "water_2l") {
          const glasses = fuelTracker.waterGlasses;
          return [
            ...prev,
            {
              id: `fuel-${key}`,
              title: preset.title,
              category: "fuel",
              meta: `${glasses}/8 Gelas`,
              completed: glasses >= 8,
              presetKey: key,
            },
          ];
        }

        const mealsCount = countMealsDone(fuelTracker.mealsDone);
        return [
          ...prev,
          {
            id: `fuel-${key}`,
            title: preset.title,
            category: "fuel",
            meta: `${mealsCount}/3 Kali`,
            completed: mealsCount >= 3,
            presetKey: key,
          },
        ];
      });
    },
    [fuelTracker.waterGlasses, fuelTracker.mealsDone]
  );

  const setWaterGlasses = useCallback((glasses: number) => {
    const clamped = Math.max(0, Math.min(8, Math.round(glasses)));
    const preset = FUEL_PRESETS.find((item) => item.key === "water_2l");
    if (!preset) return;

    setFuelTracker((prev) => ({ ...prev, waterGlasses: clamped }));
    setTasks((prev) => {
      const exists = prev.some((task) => task.presetKey === "water_2l");
      if (exists) {
        return prev.map((task) =>
          task.presetKey === "water_2l"
            ? {
                ...task,
                meta: `${clamped}/8 Gelas`,
                completed: clamped >= 8,
              }
            : task
        );
      }
      return [
        ...prev,
        {
          id: "fuel-water_2l",
          title: preset.title,
          category: "fuel",
          meta: `${clamped}/8 Gelas`,
          completed: clamped >= 8,
          presetKey: "water_2l",
        },
      ];
    });
  }, []);

  const toggleMealSlot = useCallback(
    (slot: MealSlot) => {
      const preset = FUEL_PRESETS.find(
        (item) => item.key === "healthy_meals_3x"
      );
      if (!preset) return;

      const nextMeals = {
        ...fuelTracker.mealsDone,
        [slot]: !fuelTracker.mealsDone[slot],
      };
      const count = countMealsDone(nextMeals);

      setFuelTracker((prev) => ({ ...prev, mealsDone: nextMeals }));
      setTasks((prevTasks) => {
        const exists = prevTasks.some(
          (task) => task.presetKey === "healthy_meals_3x"
        );
        if (exists) {
          return prevTasks.map((task) =>
            task.presetKey === "healthy_meals_3x"
              ? {
                  ...task,
                  meta: `${count}/3 Kali`,
                  completed: count >= 3,
                }
              : task
          );
        }
        return [
          ...prevTasks,
          {
            id: "fuel-healthy_meals_3x",
            title: preset.title,
            category: "fuel",
            meta: `${count}/3 Kali`,
            completed: count >= 3,
            presetKey: "healthy_meals_3x",
          },
        ];
      });
    },
    [fuelTracker.mealsDone]
  );

  // --- Soul (Ruang Pemulihan) ---
  const addSoulReading = useCallback((input: SoulReadingInput) => {
    const id = `soul-${nextTaskIdRef.current++}`;
    setTasks((prev) => [
      ...prev,
      {
        id,
        title: input.title,
        category: "soul",
        meta: formatSoulReadingMeta(input.readingType, input.pages),
        completed: true,
        soulReading: {
          readingType: input.readingType,
          pages: input.pages,
        },
      },
    ]);
  }, []);

  const editSoulReading = useCallback(
    (taskId: string, input: SoulReadingInput) => {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId && task.category === "soul"
            ? {
                ...task,
                title: input.title,
                meta: formatSoulReadingMeta(input.readingType, input.pages),
                soulReading: {
                  readingType: input.readingType,
                  pages: input.pages,
                },
              }
            : task
        )
      );
    },
    []
  );

  // --- Profil ---
  const updateUserName = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setUser((prev) => ({
      ...prev,
      name: trimmed,
      initial: trimmed.charAt(0).toUpperCase(),
    }));
  }, []);

  const stats = useMemo(() => calculateBerandaStats(tasks), [tasks]);
  const orbStatuses = useMemo(() => deriveOrbStatuses(tasks), [tasks]);
  const streakDays =
    initialSnapshot.baseStreakDays + (stats.isStreakSafe ? 1 : 0);

  const calendarDays = useMemo<CalendarDayRecord[]>(() => {
    const todayRecord: CalendarDayRecord = {
      ...initialSnapshot.todayMeta,
      completedTasks: tasks
        .filter((task) => task.completed)
        .map((task) => ({
          id: task.id,
          title: task.title,
          category: task.category,
          meta: task.meta,
        })),
    };
    return [...initialSnapshot.history27Days, todayRecord];
  }, [initialSnapshot.history27Days, initialSnapshot.todayMeta, tasks]);

  const value = useMemo<DashboardContextValue>(
    () => ({
      user,
      gender,
      theme,
      streakDays,
      holidayQuotaLeft: initialSnapshot.holidayQuotaLeft,
      holidayQuotaMax: initialSnapshot.holidayQuotaMax,
      tasks,
      fuelTracker,
      stats,
      orbStatuses,
      calendarDays,
      toggleDigitalPresetActive,
      setDigitalPresetCompleted,
      addBodyTask,
      editBodyTask,
      toggleTask,
      deleteTask,
      toggleFuelPresetActive,
      setWaterGlasses,
      toggleMealSlot,
      addSoulReading,
      editSoulReading,
      updateUserName,
    }),
    [
      user,
      streakDays,
      initialSnapshot.holidayQuotaLeft,
      initialSnapshot.holidayQuotaMax,
      gender,
      theme,
      tasks,
      fuelTracker,
      stats,
      orbStatuses,
      calendarDays,
      toggleDigitalPresetActive,
      setDigitalPresetCompleted,
      addBodyTask,
      editBodyTask,
      toggleTask,
      deleteTask,
      toggleFuelPresetActive,
      setWaterGlasses,
      toggleMealSlot,
      addSoulReading,
      editSoulReading,
      updateUserName,
    ]
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}
