"use client";

import { useCallback, useState } from "react";
import type { PillarCategory } from "@/lib/types/dashboard";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { BerandaHeroCard } from "@/components/dashboard/beranda/beranda-hero-card";
import { ReactiveOrbs } from "@/components/dashboard/beranda/reactive-orbs";
import { TaskMandiriBoard } from "@/components/dashboard/beranda/task-mandiri-board";
import { ActivityCalendar28 } from "@/components/dashboard/beranda/activity-calendar-28";
import { AddTaskModal } from "@/components/dashboard/beranda/add-task-modal";

export function BerandaWorkspace() {
  const { tasks } = useDashboard();
  const [activeFilter, setActiveFilter] = useState<PillarCategory | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [presetCategory, setPresetCategory] =
    useState<PillarCategory>("digital");
  const [modalSessionKey, setModalSessionKey] = useState(0);

  // Otomatis reset filter bila semua task di kategori tersebut sudah dihapus
  const effectiveFilter =
    activeFilter && tasks.some((task) => task.category === activeFilter)
      ? activeFilter
      : null;

  const handleSelectFilter = useCallback((category: PillarCategory) => {
    setActiveFilter((prev) => (prev === category ? null : category));
  }, []);

  const handleOpenAddModal = useCallback((category?: PillarCategory) => {
    setPresetCategory(category ?? "digital");
    setModalSessionKey((prev) => prev + 1);
    setIsAddModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsAddModalOpen(false);
  }, []);

  return (
    <>
      <BerandaHeroCard />

      <ReactiveOrbs
        activeFilter={effectiveFilter}
        onSelectFilter={handleSelectFilter}
        onQuickAdd={(category) => handleOpenAddModal(category)}
      />

      <TaskMandiriBoard
        activeFilter={effectiveFilter}
        onClearFilter={() => setActiveFilter(null)}
        onOpenAddModal={() => handleOpenAddModal(effectiveFilter ?? "digital")}
      />

      <ActivityCalendar28 />

      <AddTaskModal
        open={isAddModalOpen}
        sessionKey={modalSessionKey}
        defaultCategory={presetCategory}
        onClose={handleCloseModal}
      />
    </>
  );
}
