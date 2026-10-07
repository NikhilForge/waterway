/**
 * Unified type exports for Waterway Logistics with Supabase
 */

export interface User {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}

export type InsertUser = Partial<User> & { openId: string };

export interface CargoItem {
  id: number;
  cargoRef: string;
  ownerName: string;
  pickup: string;
  destination: string;
  cargoType: string;
  weight: number;
  volume: number;
  deliveryDate: string;
  budget: number;
  urgency: "Low" | "Normal" | "High";
  status: "Draft" | "Pending" | "Awaiting operator" | "Confirmed" | "In transit" | "Delivered" | "Cancelled";
  recommendation: "Waterway" | "Road" | "Multimodal";
  waterwayRate: number;
  roadRate: number;
  co2SavedKg: number;
  assignedVehicleCode: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type InsertCargo = Omit<CargoItem, "id" | "createdAt" | "updatedAt"> & {
  id?: number;
  createdAt?: Date;
  updatedAt?: Date;
};

export interface VehicleItem {
  id: number;
  vehicleCode: string;
  vehicleType: "Boat" | "Truck";
  subType: string;
  name: string;
  capacity: number;
  currentLoad: number;
  currentLocation: string;
  operatingArea: string;
  price: number;
  availability: "Available" | "In transit" | "Unavailable" | "Maintenance";
  availableFrom: string;
  operator: string;
  assignedCargoRef: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type InsertVehicle = Omit<VehicleItem, "id" | "createdAt" | "updatedAt"> & {
  id?: number;
  createdAt?: Date;
  updatedAt?: Date;
};

export * from "./_core/errors";
