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
  Gender,
  OrbStatus,
  PillarCategory,
} from "@/lib/types/dashboard";
import type { CreateTaskInput } from "@/lib/validators/dashboard";
import {
  calculateBerandaStats,
  deriveOrbStatuses,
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
  stats: BerandaStats;
  orbStatuses: Record<PillarCategory, OrbStatus>;
  calendarDays: CalendarDayRecord[];
  addTask: (input: CreateTaskInput) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

interface DashboardProviderProps {
  initialSnapshot: BerandaSnapshot;
  children: React.ReactNode;
}

export function DashboardProvider({
  initialSnapshot,
  children,
}: DashboardProviderProps) {
  const [tasks, setTasks] = useState<DashboardTask[]>(initialSnapshot.tasks);
  const nextTaskIdRef = useRef(initialSnapshot.tasks.length + 1);

  const gender = initialSnapshot.user.gender;
  const theme = resolveDashboardTheme(gender);

  const addTask = useCallback((input: CreateTaskInput) => {
    const id = `task-${nextTaskIdRef.current++}`;
    const nextTask: DashboardTask = {
      id,
      title: input.title,
      category: input.category,
      meta: input.meta,
      completed: false,
    };
    setTasks((prev) => [...prev, nextTask]);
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
      user: initialSnapshot.user,
      gender,
      theme,
      streakDays,
      holidayQuotaLeft: initialSnapshot.holidayQuotaLeft,
      holidayQuotaMax: initialSnapshot.holidayQuotaMax,
      tasks,
      stats,
      orbStatuses,
      calendarDays,
      addTask,
      toggleTask,
      deleteTask,
    }),
    [
      initialSnapshot.user,
      streakDays,
      initialSnapshot.holidayQuotaLeft,
      initialSnapshot.holidayQuotaMax,
      gender,
      theme,
      tasks,
      stats,
      orbStatuses,
      calendarDays,
      addTask,
      toggleTask,
      deleteTask,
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
