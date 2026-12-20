export type DataSource = "mcp" | "sample";

export type Eatery = {
  id: string;
  name: string;
  cuisine: string;
  veg: boolean;
  fssai: boolean;
  fssaiLicense?: string;
  studentRating: number;
  distanceM: number;
  offPeakSlot?: string;
  source: DataSource;
};

export type MenuItem = {
  id: string;
  eateryId: string;
  name: string;
  price: number;
  veg: boolean;
  studentTier: boolean;
};

export type OrderStatus =
  | "preparing"
  | "picked_up"
  | "arrived"
  | "collected";

export type Order = {
  id: string;
  studentName: string;
  items: MenuItem[];
  windowId: string;
  code: string;
  isUserOrder?: boolean;
  createdAt?: string;
};

export type GateWindow = {
  id: string;
  startsAt: string;
  label: string;
  capacity: 6;
  initialCountdownSec: number;
  orders: Order[];
  status: "open" | "dispatched";
};

export type CartItem = {
  item: MenuItem;
  eateryName: string;
  quantity: number;
};

export type ScreenId =
  | "S1"
  | "S2"
  | "S3"
  | "S4"
  | "S5"
  | "S6"
  | "S7"
  | "S8";

export type AppMode = "student" | "ops";
