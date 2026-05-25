"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { fmtDate, uid } from "@/lib/mockDb";
import { Drawer } from "@/lib/types";
import DrawerTile from "@/components/DrawerTile";
import AddDrawerTile from "@/components/AddDrawerTile";
import AddDrawerModal from "@/components/AddDrawerModal";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const { drawers, fetchDrawers } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      setIsLoading(true);
      fetchDrawers();
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  }, [fetchDrawers]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-400 anim-fade-up">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-sky-600" />
        <p className="text-sm font-medium text-slate-500">
          Načítání šuplíků...
        </p>
      </div>
    );
  }

  return (
    <div className="anim-fade-up">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-mono font-bold text-2xl text-slate-900 tracking-tight">
            Přehled šuplíků
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {drawers.length}{" "}
            {drawers.length === 1
              ? "šuplík"
              : drawers.length < 5
                ? "šuplíky"
                : "šuplíků"}{" "}
            v systému
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {drawers.map((drawer) => (
          <DrawerTile key={drawer.id} drawer={drawer} />
        ))}
        <AddDrawerTile onClick={() => setIsModalOpen(true)} />
      </div>

      <AddDrawerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
