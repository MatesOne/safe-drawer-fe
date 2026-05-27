"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { deviceService, cardService, logService } from "./api";
import {
  INITIAL_CARDS,
  INITIAL_DRAWERS,
  INITIAL_LOGS,
  uid,
} from "./mockDb";
import { Drawer, RFIDCard, Log, Toast } from "./types"; 

interface StoreCtx {
  drawers: Drawer[];
  cards: RFIDCard[];
  logs: Log[];
  toasts: Toast[];

  fetchDrawers: () => Promise<void>;
  fetchDrawerById: (drawerId: string) => Promise<void>;
  fetchCards: (id: string) => Promise<void>;
  fetchLogs: (drawerId: string) => Promise<void>; 

  addDrawer: (drawer: Omit<Drawer, "id" | "createdAt" | "updatedAt">) => string;
  updateDrawer: (id: string, patch: Partial<Drawer>) => void;
  deleteDrawer: (id: string, raspberryPiId: string) => Promise<void>;

  addCard: (card: Omit<RFIDCard, "id" | "createdAt" | "updatedAt">) => void;
  updateCard: (id: string, patch: Partial<RFIDCard>) => void;
  deleteCard: (id: string) => void;

  addLog: (log: Omit<Log, "id">) => void; 

  addToast: (msg: string, type?: Toast["type"]) => void;
  removeToast: (id: string) => void;
}

const StoreContext = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [drawers, setDrawers] = useState<Drawer[]>(INITIAL_DRAWERS);
  const [cards, setCards] = useState<RFIDCard[]>(INITIAL_CARDS);
  const [logs, setLogs] = useState<Log[]>(INITIAL_LOGS); 
  const [toasts, setToasts] = useState<Toast[]>([]);

  // ─── Drawers ──────────────────────────────────────────────────────────────
  const fetchDrawers = useCallback(async () => {
    try {
      const apiDrawers = await deviceService.getAll();

      setDrawers((prev) => {
        const existingIds = new Set(INITIAL_DRAWERS.map((d) => d.id));
        const uniqueApiDrawers = apiDrawers.filter(
          (d) => !existingIds.has(d.id),
        );

        return [...INITIAL_DRAWERS, ...uniqueApiDrawers];
      });
    } catch (error) {
      console.error("Fetch error:", error);
      addToast("Nepodařilo se načíst nová data", "error");
    }
  }, []);

  const fetchDrawerById = useCallback(async (drawerId: string) => {
    try {
      const fetchedDrawer = await deviceService.getOne(drawerId);

      setDrawers((prev) => {
        const exists = prev.find((d) => d.id === drawerId);
        if (exists) {
          return prev.map((d) => (d.id === drawerId ? fetchedDrawer : d));
        } else {
          return [...prev, fetchedDrawer];
        }
      });
    } catch (error) {
      console.warn(
        "API failed, falling back to mock data for drawer:",
        drawerId,
      );

      const mockDrawer = INITIAL_DRAWERS.find((d) => d.id === drawerId);

      if (mockDrawer) {
        setDrawers((prev) => {
          const exists = prev.find((d) => d.id === drawerId);
          if (exists) {
            return prev.map((d) => (d.id === drawerId ? mockDrawer : d));
          } else {
            return [...prev, mockDrawer];
          }
        });
      }
    }
  }, []);

  const addDrawer = useCallback(
    (data: Omit<Drawer, "id" | "createdAt" | "updatedAt">): string => {
      const now = new Date().toISOString();
      const id = `DRW-${uid()}`;
      setDrawers((prev) => [
        ...prev,
        { ...data, id, createdAt: now, updatedAt: now },
      ]);
      return id;
    },
    [],
  );

  const updateDrawer = useCallback((id: string, patch: Partial<Drawer>) => {
    setDrawers((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, ...patch, updatedAt: new Date().toISOString() }
          : d,
      ),
    );
  }, []);

  const deleteDrawer = useCallback(async (id: string, raspberryPiId: string) => {
    try {
      await deviceService.delete(raspberryPiId);
      setDrawers((prev) => prev.filter((d) => d.id !== id));
      setCards((prev) => prev.filter((c) => c.drawerId !== id));
      setLogs((prev) => prev.filter((l) => l.drawerId !== id));
    } catch (error) {
      console.error("Chyba při mazání šuplíku na BE:", error);
      addToast("Nepodařilo se smazat šuplík ze serveru", "error");
      throw error;
    }
  }, []);

  // ─── Cards ────────────────────────────────────────────────────────────────
  const fetchCards = useCallback(async (drawerId: string) => {
    try {
      const apiCards = await cardService.getAll(drawerId);
      if (!apiCards) return;

      setCards((prev) => {
        const existingIds = new Set(INITIAL_CARDS.map((c) => c.id));
        const uniqueApiCards = apiCards.filter((c) => !existingIds.has(c.id));

        return [...INITIAL_CARDS, ...uniqueApiCards];
      });
    } catch (error) {
      console.error("Fetch cards error:", error);
    }
  }, []);

  const addCard = useCallback(
    (data: Omit<RFIDCard, "id" | "createdAt" | "updatedAt">) => {
      const now = new Date().toISOString();
      setCards((prev) => [
        ...prev,
        { ...data, id: uid(), createdAt: now, updatedAt: now },
      ]);
    },
    [],
  );

  const updateCard = useCallback((id: string, patch: Partial<RFIDCard>) => {
    setCards((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, ...patch, updatedAt: new Date().toISOString() }
          : c,
      ),
    );
  }, []);

  const deleteCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }, []);

  // ─── Logs ─────────────────────────────────────────────────────────────────
  const fetchLogs = useCallback(async (drawerId: string) => {
    try {
      const apiLogs = await logService.getLogs(drawerId);

      setLogs((prev) => {
        // Smart merge -> mock data and real data !!DON'T REMOVE!!
        const existingIds = new Set(INITIAL_LOGS.map((l) => l.id));
        const uniqueApiLogs = apiLogs.filter((l) => !existingIds.has(l.id));

        return [...INITIAL_LOGS, ...uniqueApiLogs];
      });
    } catch (error) {
      console.error("Fetch logs error:", error);
    }
  }, []);

  const addLog = useCallback((log: Omit<Log, "id">) => {
    setLogs((prev) => [{ ...log, id: uid() }, ...prev]);
  }, []);

  // ─── Toasts ───────────────────────────────────────────────────────────────
  const addToast = useCallback(
    (msg: string, type: Toast["type"] = "success") => {
      const id = uid();
      setToasts((prev) => [...prev, { id, msg, type }]);
      setTimeout(
        () => setToasts((prev) => prev.filter((t) => t.id !== id)),
        4500,
      );
    },
    [],
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <StoreContext.Provider
      value={{
        drawers,
        cards,
        logs,
        toasts,
        fetchDrawers,
        fetchDrawerById,
        fetchCards,
        fetchLogs,
        addDrawer,
        updateDrawer,
        deleteDrawer,
        addCard,
        updateCard,
        deleteCard,
        addLog,
        addToast,
        removeToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}