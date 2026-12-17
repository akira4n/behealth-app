"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  addBodyTaskAction,
  deleteBodyTaskAction,
  editBodyTaskAction,
  toggleBodyTaskAction,
} from "@/lib/actions/body";
import { completeDigitalSessionAction } from "@/lib/actions/focus";
import { setMealSlotAction, setWaterGlassesAction } from "@/lib/actions/fuel";
import {
  addKanbanCardAction,
  clearDoneKanbanCardsAction,
  deleteKanbanCardAction,
  editKanbanCardAction,
  moveKanbanCardAction,
} from "@/lib/actions/kanban";
import {
  updateProfileGenderAction,
  updateProfileNameAction,
} from "@/lib/actions/profile";
import {
  addSoulReadingAction,
  deleteSoulReadingAction,
  editSoulReadingAction,
} from "@/lib/actions/soul";
import type {
  AiCoachMood,
  AiCoachSnapshot,
  BerandaSnapshot,
  BerandaStats,
  CalendarDayRecord,
  DashboardTask,
  DashboardTheme,
  DigitalPresetKey,
  FocusKanbanCard,
  FuelTrackerState,
  Gender,
  KanbanStatus,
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
  // Kanban Ruang Fokus (independen, tidak mempengaruhi streak)
  kanbanCards: FocusKanbanCard[];
  addKanbanCard: (title: string) => void;
  moveKanbanCard: (cardId: string, status: KanbanStatus) => void;
  editKanbanCard: (cardId: string, title: string) => void;
  deleteKanbanCard: (cardId: string) => void;
  clearDoneKanbanCards: () => void;
  // Digital (Ruang Fokus) — hanya tercatat lewat penyelesaian timer hingga 00:00
  completeDigitalSession: (
    key: DigitalPresetKey,
    durationMinutes: number
  ) => void;
  // Body (Ruang Pemulihan)
  addBodyTask: (input: BodyTaskInput) => void;
  editBodyTask: (taskId: string, input: BodyTaskInput) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  // Fuel (Ruang Pemulihan)
  setWaterGlasses: (glasses: number) => void;
  toggleMealSlot: (slot: MealSlot) => void;
  // Soul (Ruang Pemulihan)
  addSoulReading: (input: SoulReadingInput) => void;
  editSoulReading: (taskId: string, input: SoulReadingInput) => void;
  // Profil
  updateUserName: (name: string) => void;
  updateUserGender: (gender: Gender) => void;
  // Sinkronisasi / error toast
  syncError: string | null;
  dismissSyncError: () => void;
  // BeHealth Buddy AI Coach (maks. 2x refresh/hari, tersimpan di DB)
  aiCoach: AiCoachSnapshot;
  aiCoachLoading: boolean;
  refreshAiCoach: (mood?: AiCoachMood) => Promise<void>;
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

function formatDigitalMeta(key: DigitalPresetKey, minutes: number): string {
  const dur = minutes === 60 ? "1 Jam" : `${minutes}m`;
  return key === "eye_detox" ? `${dur} Detox Layar` : `${dur} Sesi Fokus`;
}

export function DashboardProvider({
  initialSnapshot,
  children,
}: DashboardProviderProps) {
  const [user, setUser] = useState<BerandaSnapshot["user"]>(
    initialSnapshot.user
  );
  const [aiCoach, setAiCoach] = useState<AiCoachSnapshot>(
    initialSnapshot.aiCoach
  );
  const [aiCoachLoading, setAiCoachLoading] = useState(false);
  const [tasks, setTasks] = useState<DashboardTask[]>(initialSnapshot.tasks);
  const [fuelTracker, setFuelTracker] = useState<FuelTrackerState>(
    initialSnapshot.fuelTracker
  );
  const [kanbanCards, setKanbanCards] = useState<FocusKanbanCard[]>(
    initialSnapshot.kanbanCards
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncErrorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissSyncError = useCallback(() => {
    if (syncErrorTimerRef.current) {
      clearTimeout(syncErrorTimerRef.current);
      syncErrorTimerRef.current = null;
    }
    setSyncError(null);
  }, []);

  const notifySyncError = useCallback((message?: string) => {
    if (syncErrorTimerRef.current) {
      clearTimeout(syncErrorTimerRef.current);
    }
    setSyncError(
      message ?? "Gagal menyimpan perubahan. Periksa koneksi lalu coba lagi."
    );
    syncErrorTimerRef.current = setTimeout(() => {
      syncErrorTimerRef.current = null;
      setSyncError(null);
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (syncErrorTimerRef.current) {
        clearTimeout(syncErrorTimerRef.current);
      }
    };
  }, []);

  const nextTaskIdRef = useRef(initialSnapshot.tasks.length + 10);
  const nextKanbanIdRef = useRef(initialSnapshot.kanbanCards.length + 10);

  // Map ID sementara (optimistic) -> UUID database
  const resolvedIdMapRef = useRef<Map<string, string>>(new Map());
  const pendingIdMapRef = useRef<Map<string, Promise<string | null>>>(new Map());

  const userRef = useRef(user);
  const tasksRef = useRef(tasks);
  const fuelRef = useRef(fuelTracker);
  const kanbanRef = useRef(kanbanCards);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    fuelRef.current = fuelTracker;
  }, [fuelTracker]);

  useEffect(() => {
    kanbanRef.current = kanbanCards;
  }, [kanbanCards]);

  const resolveEntityId = useCallback(async (id: string): Promise<string> => {
    const resolved = resolvedIdMapRef.current.get(id);
    if (resolved) return resolved;

    const pending = pendingIdMapRef.current.get(id);
    if (pending) {
      const awaitedId = await pending;
      if (awaitedId) return awaitedId;
    }

    return id;
  }, []);

  const gender = user.gender;
  const theme = resolveDashboardTheme(gender);

  // --- Kanban Ruang Fokus (Independen) ---
  const addKanbanCard = useCallback((title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const tempId = `temp-kb-${nextKanbanIdRef.current++}`;
    setKanbanCards((prev) => [
      ...prev,
      { id: tempId, title: trimmed, status: "todo" },
    ]);

    const promise = addKanbanCardAction(trimmed)
      .then((res) => {
        if ("id" in res) {
          resolvedIdMapRef.current.set(tempId, res.id);
          setKanbanCards((prev) =>
            prev.map((card) =>
              card.id === tempId ? { ...card, id: res.id } : card
            )
          );
          return res.id;
        }
        setKanbanCards((prev) => prev.filter((card) => card.id !== tempId));
        notifySyncError(res.error);
        return null;
      })
      .catch(() => {
        setKanbanCards((prev) => prev.filter((card) => card.id !== tempId));
        notifySyncError("Gagal menambah kartu kanban. Coba lagi.");
        return null;
      });

    pendingIdMapRef.current.set(tempId, promise);
  }, [notifySyncError]);

  const moveKanbanCard = useCallback(
    (cardId: string, status: KanbanStatus) => {
      const prevCard = kanbanRef.current.find((c) => c.id === cardId);
      if (!prevCard || prevCard.status === status) return;

      setKanbanCards((prev) =>
        prev.map((card) => (card.id === cardId ? { ...card, status } : card))
      );

      void resolveEntityId(cardId)
        .then((realId) => moveKanbanCardAction(realId, status))
        .then((res) => {
          if ("error" in res) {
            setKanbanCards((prev) =>
              prev.map((card) =>
                card.id === cardId ? { ...card, status: prevCard.status } : card
              )
            );
            notifySyncError(res.error);
          }
        })
        .catch(() => {
          setKanbanCards((prev) =>
            prev.map((card) =>
              card.id === cardId ? { ...card, status: prevCard.status } : card
            )
          );
          notifySyncError("Gagal memindahkan kartu kanban. Coba lagi.");
        });
    },
    [resolveEntityId, notifySyncError]
  );

  const editKanbanCard = useCallback(
    (cardId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const prevCard = kanbanRef.current.find((c) => c.id === cardId);
      if (!prevCard) return;

      setKanbanCards((prev) =>
        prev.map((card) =>
          card.id === cardId ? { ...card, title: trimmed } : card
        )
      );

      void resolveEntityId(cardId)
        .then((realId) => editKanbanCardAction(realId, trimmed))
        .then((res) => {
          if ("error" in res) {
            setKanbanCards((prev) =>
              prev.map((card) =>
                card.id === cardId ? { ...card, title: prevCard.title } : card
              )
            );
            notifySyncError(res.error);
          }
        })
        .catch(() => {
          setKanbanCards((prev) =>
            prev.map((card) =>
              card.id === cardId ? { ...card, title: prevCard.title } : card
            )
          );
          notifySyncError("Gagal memperbarui judul kartu kanban.");
        });
    },
    [resolveEntityId, notifySyncError]
  );

  const deleteKanbanCard = useCallback(
    (cardId: string) => {
      const prevCards = kanbanRef.current;
      setKanbanCards((prev) => prev.filter((card) => card.id !== cardId));

      void resolveEntityId(cardId)
        .then((realId) => deleteKanbanCardAction(realId))
        .then((res) => {
          if ("error" in res) {
            setKanbanCards(prevCards);
            notifySyncError(res.error);
          }
        })
        .catch(() => {
          setKanbanCards(prevCards);
          notifySyncError("Gagal menghapus kartu kanban.");
        });
    },
    [resolveEntityId, notifySyncError]
  );

  const clearDoneKanbanCards = useCallback(() => {
    const prevCards = kanbanRef.current;
    setKanbanCards((prev) => prev.filter((card) => card.status !== "done"));
    void clearDoneKanbanCardsAction()
      .then((res) => {
        if ("error" in res) {
          setKanbanCards(prevCards);
          notifySyncError(res.error);
        }
      })
      .catch(() => {
        setKanbanCards(prevCards);
        notifySyncError("Gagal membersihkan kartu selesai.");
      });
  }, [notifySyncError]);

  // --- Digital (Ruang Fokus) ---
  const completeDigitalSession = useCallback(
    (key: DigitalPresetKey, durationMinutes: number) => {
      const preset = DIGITAL_PRESETS.find((item) => item.key === key);
      if (!preset) return;

      const tempId = `temp-digital-${key}-${nextTaskIdRef.current++}`;
      setTasks((prev) => [
        ...prev,
        {
          id: tempId,
          title: preset.title,
          category: "digital",
          meta: formatDigitalMeta(key, durationMinutes),
          completed: true,
          presetKey: key,
        },
      ]);

      const promise = completeDigitalSessionAction({
        presetKey: key,
        durationMinutes,
      })
        .then((res) => {
          if ("id" in res) {
            resolvedIdMapRef.current.set(tempId, res.id);
            setTasks((prev) =>
              prev.map((task) =>
                task.id === tempId ? { ...task, id: res.id } : task
              )
            );
            return res.id;
          }
          setTasks((prev) => prev.filter((task) => task.id !== tempId));
          notifySyncError(res.error);
          return null;
        })
        .catch(() => {
          setTasks((prev) => prev.filter((task) => task.id !== tempId));
          notifySyncError("Gagal menyimpan sesi fokus. Coba lagi.");
          return null;
        });

      pendingIdMapRef.current.set(tempId, promise);
    },
    [notifySyncError]
  );

  // --- Body (Ruang Pemulihan) ---
  const addBodyTask = useCallback((input: BodyTaskInput) => {
    const tempId = `temp-body-${nextTaskIdRef.current++}`;
    setTasks((prev) => [
      ...prev,
      {
        id: tempId,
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

    const promise = addBodyTaskAction(input)
      .then((res) => {
        if ("id" in res) {
          resolvedIdMapRef.current.set(tempId, res.id);
          setTasks((prev) =>
            prev.map((task) =>
              task.id === tempId ? { ...task, id: res.id } : task
            )
          );
          return res.id;
        }
        setTasks((prev) => prev.filter((task) => task.id !== tempId));
        notifySyncError(res.error);
        return null;
      })
      .catch(() => {
        setTasks((prev) => prev.filter((task) => task.id !== tempId));
        notifySyncError("Gagal menambah aktivitas Body. Coba lagi.");
        return null;
      });

    pendingIdMapRef.current.set(tempId, promise);
  }, [notifySyncError]);

  const editBodyTask = useCallback(
    (taskId: string, input: BodyTaskInput) => {
      const prevTask = tasksRef.current.find((t) => t.id === taskId);
      if (!prevTask) return;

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

      void resolveEntityId(taskId)
        .then((realId) => editBodyTaskAction(realId, input))
        .then((res) => {
          if ("error" in res) {
            setTasks((prev) =>
              prev.map((t) => (t.id === taskId ? prevTask : t))
            );
            notifySyncError(res.error);
          }
        })
        .catch(() => {
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? prevTask : t))
          );
          notifySyncError("Gagal memperbarui aktivitas Body.");
        });
    },
    [resolveEntityId, notifySyncError]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      const target = tasksRef.current.find((task) => task.id === taskId);
      if (!target || target.category === "digital") return;
      const nextCompleted = !target.completed;

      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, completed: nextCompleted } : task
        )
      );

      if (target.category === "body") {
        void resolveEntityId(taskId)
          .then((realId) => toggleBodyTaskAction(realId, nextCompleted))
          .then((res) => {
            if ("error" in res) {
              setTasks((prev) =>
                prev.map((t) =>
                  t.id === taskId ? { ...t, completed: target.completed } : t
                )
              );
              notifySyncError(res.error);
            }
          })
          .catch(() => {
            setTasks((prev) =>
              prev.map((t) =>
                t.id === taskId ? { ...t, completed: target.completed } : t
              )
            );
            notifySyncError("Gagal mengubah status aktivitas.");
          });
      }
    },
    [resolveEntityId, notifySyncError]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      const prevTasks = tasksRef.current;
      const target = prevTasks.find((task) => task.id === taskId);
      setTasks((prev) => prev.filter((task) => task.id !== taskId));

      void resolveEntityId(taskId)
        .then((realId) => {
          if (target?.category === "soul") {
            return deleteSoulReadingAction(realId);
          }
          return deleteBodyTaskAction(realId);
        })
        .then((res) => {
          if ("error" in res) {
            setTasks(prevTasks);
            notifySyncError(res.error);
          }
        })
        .catch(() => {
          setTasks(prevTasks);
          notifySyncError("Gagal menghapus aktivitas.");
        });
    },
    [resolveEntityId, notifySyncError]
  );

  // --- Fuel (Ruang Pemulihan) ---
  const setWaterGlasses = useCallback((glasses: number) => {
    const clamped = Math.max(0, Math.min(8, Math.round(glasses)));
    const preset = FUEL_PRESETS.find((item) => item.key === "water_2l");
    if (!preset) return;

    const prevFuel = fuelRef.current;
    const prevTasks = tasksRef.current;

    setFuelTracker((prev) => ({ ...prev, waterGlasses: clamped }));
    setTasks((prev) => {
      if (clamped <= 0) {
        return prev.filter((task) => task.presetKey !== "water_2l");
      }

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

    void setWaterGlassesAction(clamped)
      .then((res) => {
        if ("error" in res) {
          setFuelTracker(prevFuel);
          setTasks(prevTasks);
          notifySyncError(res.error);
        }
      })
      .catch(() => {
        setFuelTracker(prevFuel);
        setTasks(prevTasks);
        notifySyncError("Gagal menyimpan catatan minum air.");
      });
  }, [notifySyncError]);

  const toggleMealSlot = useCallback((slot: MealSlot) => {
    const preset = FUEL_PRESETS.find(
      (item) => item.key === "healthy_meals_3x"
    );
    if (!preset) return;

    const prevFuel = fuelRef.current;
    const prevTasks = tasksRef.current;

    const currentMeals = prevFuel.mealsDone;
    const nextDone = !currentMeals[slot];
    const nextMeals = {
      ...currentMeals,
      [slot]: nextDone,
    };
    const count = countMealsDone(nextMeals);

    setFuelTracker((prev) => ({ ...prev, mealsDone: nextMeals }));
    setTasks((prevTasksList) => {
      if (count <= 0) {
        return prevTasksList.filter(
          (task) => task.presetKey !== "healthy_meals_3x"
        );
      }

      const exists = prevTasksList.some(
        (task) => task.presetKey === "healthy_meals_3x"
      );
      if (exists) {
        return prevTasksList.map((task) =>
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
        ...prevTasksList,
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

    void setMealSlotAction(slot, nextDone)
      .then((res) => {
        if ("error" in res) {
          setFuelTracker(prevFuel);
          setTasks(prevTasks);
          notifySyncError(res.error);
        }
      })
      .catch(() => {
        setFuelTracker(prevFuel);
        setTasks(prevTasks);
        notifySyncError("Gagal menyimpan catatan makan.");
      });
  }, [notifySyncError]);

  // --- Soul (Ruang Pemulihan) ---
  const addSoulReading = useCallback((input: SoulReadingInput) => {
    const tempId = `temp-soul-${nextTaskIdRef.current++}`;
    setTasks((prev) => [
      ...prev,
      {
        id: tempId,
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

    const promise = addSoulReadingAction(input)
      .then((res) => {
        if ("id" in res) {
          resolvedIdMapRef.current.set(tempId, res.id);
          setTasks((prev) =>
            prev.map((task) =>
              task.id === tempId ? { ...task, id: res.id } : task
            )
          );
          return res.id;
        }
        setTasks((prev) => prev.filter((task) => task.id !== tempId));
        notifySyncError(res.error);
        return null;
      })
      .catch(() => {
        setTasks((prev) => prev.filter((task) => task.id !== tempId));
        notifySyncError("Gagal menambah catatan Soul.");
        return null;
      });

    pendingIdMapRef.current.set(tempId, promise);
  }, [notifySyncError]);

  const editSoulReading = useCallback(
    (taskId: string, input: SoulReadingInput) => {
      const prevTask = tasksRef.current.find((t) => t.id === taskId);
      if (!prevTask) return;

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

      void resolveEntityId(taskId)
        .then((realId) => editSoulReadingAction(realId, input))
        .then((res) => {
          if ("error" in res) {
            setTasks((prev) =>
              prev.map((t) => (t.id === taskId ? prevTask : t))
            );
            notifySyncError(res.error);
          }
        })
        .catch(() => {
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? prevTask : t))
          );
          notifySyncError("Gagal memperbarui catatan Soul.");
        });
    },
    [resolveEntityId, notifySyncError]
  );

  // --- Profil ---
  const updateUserName = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const prevUser = userRef.current;

    setUser((prev) => ({
      ...prev,
      name: trimmed,
      initial: trimmed.charAt(0).toUpperCase(),
    }));

    void updateProfileNameAction(trimmed)
      .then((res) => {
        if ("error" in res) {
          setUser(prevUser);
          notifySyncError(res.error);
        }
      })
      .catch(() => {
        setUser(prevUser);
        notifySyncError("Gagal memperbarui nama profil.");
      });
  }, [notifySyncError]);

  const updateUserGender = useCallback((nextGender: Gender) => {
    const prevUser = userRef.current;

    setUser((prev) => ({
      ...prev,
      gender: nextGender,
    }));

    void updateProfileGenderAction(nextGender)
      .then((res) => {
        if ("error" in res) {
          setUser(prevUser);
          notifySyncError(res.error);
        }
      })
      .catch(() => {
        setUser(prevUser);
        notifySyncError("Gagal memperbarui profil.");
      });
  }, [notifySyncError]);

  const refreshAiCoach = useCallback(
    async (mood: AiCoachMood = "default") => {
      if (aiCoachLoading) return;
      if (aiCoach.refreshCount >= aiCoach.maxRefreshes) {
        notifySyncError(
          `Kuota saran AI hari ini sudah habis (${aiCoach.refreshCount}/${aiCoach.maxRefreshes}). Reset besok ya!`
        );
        return;
      }

      setAiCoachLoading(true);
      try {
        const res = await fetch("/api/ai/coach", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mood }),
        });
        const data = (await res.json()) as {
          aiCoach?: AiCoachSnapshot;
          error?: string;
        };

        if (data.aiCoach) {
          setAiCoach(data.aiCoach);
        }
        if (!res.ok && data.error) {
          notifySyncError(data.error);
        }
      } catch {
        notifySyncError("Gagal memuat saran BeHealth Buddy. Coba lagi nanti.");
      } finally {
        setAiCoachLoading(false);
      }
    },
    [aiCoach.maxRefreshes, aiCoach.refreshCount, aiCoachLoading, notifySyncError]
  );

  const stats = useMemo(() => calculateBerandaStats(tasks), [tasks]);
  const orbStatuses = useMemo(
    () => deriveOrbStatuses(tasks, fuelTracker),
    [tasks, fuelTracker]
  );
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
      kanbanCards,
      addKanbanCard,
      moveKanbanCard,
      editKanbanCard,
      deleteKanbanCard,
      clearDoneKanbanCards,
      completeDigitalSession,
      addBodyTask,
      editBodyTask,
      toggleTask,
      deleteTask,
      setWaterGlasses,
      toggleMealSlot,
      addSoulReading,
      editSoulReading,
      updateUserName,
      updateUserGender,
      syncError,
      dismissSyncError,
      aiCoach,
      aiCoachLoading,
      refreshAiCoach,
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
      kanbanCards,
      addKanbanCard,
      moveKanbanCard,
      editKanbanCard,
      deleteKanbanCard,
      clearDoneKanbanCards,
      completeDigitalSession,
      addBodyTask,
      editBodyTask,
      toggleTask,
      deleteTask,
      setWaterGlasses,
      toggleMealSlot,
      addSoulReading,
      editSoulReading,
      updateUserName,
      updateUserGender,
      syncError,
      dismissSyncError,
      aiCoach,
      aiCoachLoading,
      refreshAiCoach,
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
