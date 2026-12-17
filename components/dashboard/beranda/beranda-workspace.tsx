"use client";

import { BerandaHeroCard } from "@/components/dashboard/beranda/beranda-hero-card";
import { ReactiveOrbs } from "@/components/dashboard/beranda/reactive-orbs";
import { TaskMandiriBoard } from "@/components/dashboard/beranda/task-mandiri-board";
import { ActivityCalendar28 } from "@/components/dashboard/beranda/activity-calendar-28";

export function BerandaWorkspace() {
  return (
    <>
      <BerandaHeroCard />
      <ReactiveOrbs />
      <TaskMandiriBoard />
      <ActivityCalendar28 />
    </>
  );
}
