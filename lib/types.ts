export interface DrawerIdk {
  id: string;
  drawerName: string;
  drawerLocation: string;
  raspberryPiId: string;
  description?: string;
  isLocked: boolean;
  isOnline: boolean;
  hasIncident?: boolean;
  lastUsed?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Drawer {
  id: string;
  drawerName: string;
  drawerLocation: string;
  description?: string;
  raspberryPiId: string;
  isLocked: boolean;
  isOnline: boolean;
  hasIncident?: boolean;
  lastUsed?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RFIDCard {
  id: string;
  cardId: string;
  note: string;
  isAuthorized: boolean;
  lastUsed?: string;
  drawerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Log {
  id: string;
  timestamp: string;
  level: "system" | "access";
  type: "info" | "warning" | "error" | "success";
  event: string;
  message: string;
  drawerId: string;
  cardId: string | undefined | null; 
}

export interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  msg: string;
}
