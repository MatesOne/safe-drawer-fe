import { Drawer, RFIDCard, Log } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export const deviceService = {
  /**
   * Fetches all devices and maps backend fields to frontend Drawer type
   */
  async getAll(): Promise<Drawer[]> {
    const response = await fetch(`${API_BASE}/devices`);
    if (!response.ok) throw new Error("Failed to fetch devices");

    const jsonResponse = await response.json();

    const data = jsonResponse?.fetchedDevices;

    return data?.map(
      (dev: any): Drawer => ({
        id: dev._id || dev.id,
        drawerName: dev.drawerName,
        drawerLocation: dev.drawerLocation,
        raspberryPiId: dev.raspberryPiId,
        isLocked: dev.isLocked ?? true,
        isOnline: dev.isOnline,
        hasIncident: dev.hasIncident,
        createdAt: dev.createdAt,
        updatedAt: dev.updatedAt,
      }),
    );
  },

  async getOne(drawerId: string): Promise<Drawer> {
    const response = await fetch(`${API_BASE}/devices/${drawerId}`);
    if (!response.ok) throw new Error("Failed to fetch drawer");

    const json = await response.json();
    const c = json.data || json; // This is a single object now, not an array

    return {
      id: c._id || c.id,
      drawerName: c.drawerName,
      drawerLocation: c.drawerLocation,
      raspberryPiId: c.raspberryPiId,
      isLocked: c.isLocked,
      isOnline: c.isOnline,
      hasIncident: c.hasIncident,
      lastUsed: c.lastUsed,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    };
  },

  /**
   * Creates a new device on the backend
   */
  async claimDevice(payload: {
    drawerName: string;
    drawerLocation: string;
    raspberryPiId: string;
  }) {
    const response = await fetch(`${API_BASE}/devices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create device");

    return response.json();
  },

  /**
   * Deletes a device from the backend database
   */
  async delete(raspberryPiId: string) {
    const response = await fetch(`${API_BASE}/devices`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ raspberryPiId }),
    });
    if (!response.ok) throw new Error("Failed to delete device");

    return response.json();
  },
};

export const cardService = {
  async getAll(drawerId: string): Promise<RFIDCard[]> {
    const response = await fetch(`${API_BASE}/cards/${drawerId}`);
    if (!response.ok) throw new Error("Failed to fetch cards");

    const json = await response.json();
    const data = json.fetchedCards || json;

    if (!data) {
      return [];
    }

    return data.map(
      (c: any): RFIDCard => ({
        id: c._id || c.id,
        cardId: c.cardId,
        note: c.note,
        isAuthorized: c.isAuthorized,
        lastUsed: c.lastUsed,
        drawerId: c.drawerId,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      }),
    );
  },

  async create(payload: {
    cardId: string;
    note: string;
    isAuthorized: boolean;
    drawerId: string;
  }) {
    const response = await fetch(`${API_BASE}/cards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create card");
    return response.json();
  },

  async delete(id: string) {
    const response = await fetch(`${API_BASE}/cards/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete card");
    return response.json();
  },
};

export const logService = {
  async getLogs(drawerId: string): Promise<Log[]> {
    const response = await fetch(`${API_BASE}/logs/${drawerId}`);
    if (!response.ok) throw new Error("Failed to fetch access logs");

    const json = await response.json();
    const data = json.logs || json;

    return data.map(
      (l: any): Log => ({
        id: l._id || l.id,
        cardId: l.cardId || "not-used",
        timestamp: l.timestamp,
        type: l.type,
        event: l.event,
        level: l.level,
        drawerId: l.drawerId,
        message: l.message
      }),
    );
  },

  // async getAccessLogs(): Promise<AccessLog[]> {
  //   const response = await fetch(`${API_BASE}/logs/access`);
  //   if (!response.ok) throw new Error("Failed to fetch access logs");

  //   const json = await response.json();
  //   const data = json.fetchedLogs || json;

  //   return data.map(
  //     (l: any): AccessLog => ({
  //       id: l._id || l.id,
  //       cardId: l.cardId,
  //       timestamp: l.timestamp,
  //       result: l.result,
  //       incidentType: l.incidentType,
  //       drawerId: l.drawerId,
  //     }),
  //   );
  // },

  // async getSystemLogs(): Promise<SystemLog[]> {
  //   const response = await fetch(`${API_BASE}/logs/system`);
  //   if (!response.ok) throw new Error("Failed to fetch system logs");

  //   const json = await response.json();
  //   const data = json.fetchedLogs || json;

  //   return data.map(
  //     (l: any): SystemLog => ({
  //       id: l._id || l.id,
  //       timestamp: l.timestamp,
  //       type: l.type,
  //       message: l.message,
  //       drawerId: l.drawerId,
  //     }),
  //   );
  // },
};