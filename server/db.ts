import { supabaseServer } from "./supabase";
import { User, InsertUser, CargoItem, InsertCargo, VehicleItem, InsertVehicle } from "@shared/types";

// In-memory store for fallback & caching
const memoryUsers: User[] = [];

const memoryCargo: CargoItem[] = [
  {
    id: 1,
    cargoRef: "CG-2026-0012",
    ownerName: "Malabar BuildCo",
    pickup: "Kochi",
    destination: "Alappuzha",
    cargoType: "Cement",
    weight: 180,
    volume: 240,
    deliveryDate: "14 Oct · 16:30",
    budget: 72000,
    urgency: "High",
    status: "Awaiting operator",
    recommendation: "Waterway",
    waterwayRate: 392,
    roadRate: 540,
    co2SavedKg: 4200,
    assignedVehicleCode: "B-104",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    cargoRef: "CG-2026-0011",
    ownerName: "Kerala Grains",
    pickup: "Kollam",
    destination: "Kottayam",
    cargoType: "Grain",
    weight: 95,
    volume: 130,
    deliveryDate: "13 Oct · 11:15",
    budget: 45000,
    urgency: "Normal",
    status: "Confirmed",
    recommendation: "Waterway",
    waterwayRate: 436,
    roadRate: 498,
    co2SavedKg: 2850,
    assignedVehicleCode: "B-087",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    cargoRef: "CG-2026-0009",
    ownerName: "Southline Infra",
    pickup: "Kochi",
    destination: "Kottayam",
    cargoType: "Bricks",
    weight: 240,
    volume: 310,
    deliveryDate: "12 Oct · 18:00",
    budget: 110000,
    urgency: "Normal",
    status: "In transit",
    recommendation: "Road",
    waterwayRate: 484,
    roadRate: 460,
    co2SavedKg: 950,
    assignedVehicleCode: "TK-001",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 4,
    cargoRef: "CG-2026-0008",
    ownerName: "Coastal Woods",
    pickup: "Alappuzha",
    destination: "Kollam",
    cargoType: "Timber",
    weight: 72,
    volume: 115,
    deliveryDate: "15 Oct · 09:30",
    budget: 38000,
    urgency: "Low",
    status: "Pending",
    recommendation: "Waterway",
    waterwayRate: 348,
    roadRate: 508,
    co2SavedKg: 2100,
    assignedVehicleCode: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const memoryVehicles: VehicleItem[] = [
  {
    id: 1,
    vehicleCode: "B-104",
    vehicleType: "Boat",
    subType: "River Barge",
    name: "River Fern",
    capacity: 420,
    currentLoad: 336,
    currentLocation: "Kochi Waterway Terminal (KOC)",
    operatingArea: "Kochi → Alappuzha → Cherthala",
    price: 185,
    availability: "In transit",
    availableFrom: "12 Oct · 18:00",
    operator: "Blue Current Logistics",
    assignedCargoRef: "CG-2026-0012",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    vehicleCode: "B-087",
    vehicleType: "Boat",
    subType: "Backwater Cruiser",
    name: "Backwater Star",
    capacity: 260,
    currentLoad: 182,
    currentLocation: "Kollam Inland Port (KLM)",
    operatingArea: "Kollam → Alappuzha → Kayamkulam",
    price: 162,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Delta Freight Co.",
    assignedCargoRef: "CG-2026-0011",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    vehicleCode: "B-119",
    vehicleType: "Boat",
    subType: "Heavy Barge",
    name: "Matsya 4",
    capacity: 520,
    currentLoad: 468,
    currentLocation: "Alappuzha Boat Terminal (ALP)",
    operatingArea: "Alappuzha → Kollam → Kochi",
    price: 178,
    availability: "In transit",
    availableFrom: "13 Oct · 09:30",
    operator: "Blue Current Logistics",
    assignedCargoRef: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 4,
    vehicleCode: "B-061",
    vehicleType: "Boat",
    subType: "Feeder Vessel",
    name: "Cochin Belle",
    capacity: 180,
    currentLoad: 0,
    currentLocation: "Kochi Waterway Terminal (KOC)",
    operatingArea: "KOC, KTM, VAI, ALP, CHR",
    price: 145,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "HarborLink",
    assignedCargoRef: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 5,
    vehicleCode: "TK-001",
    vehicleType: "Truck",
    subType: "Heavy Multi-axle",
    name: "Tata Prima 4028 (KL-07-AB-1234)",
    capacity: 250,
    currentLoad: 240,
    currentLocation: "Kochi",
    operatingArea: "180 km radius from Kochi",
    price: 45,
    availability: "In transit",
    availableFrom: "12 Oct · 18:00",
    operator: "Kerala Road Carriers",
    assignedCargoRef: "CG-2026-0009",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 6,
    vehicleCode: "TK-003",
    vehicleType: "Truck",
    subType: "Medium Commercial",
    name: "Ashok Leyland 1618 (KL-04-EF-9012)",
    capacity: 100,
    currentLoad: 0,
    currentLocation: "Thrissur",
    operatingArea: "140 km radius from Thrissur",
    price: 35,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Malabar Freight",
    assignedCargoRef: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 7,
    vehicleCode: "TK-005",
    vehicleType: "Truck",
    subType: "Heavy Multi-axle",
    name: "BharatBenz 2823 (KL-02-IJ-7890)",
    capacity: 220,
    currentLoad: 0,
    currentLocation: "Alappuzha",
    operatingArea: "120 km radius from Alappuzha",
    price: 43,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Backwater Logistics",
    assignedCargoRef: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 8,
    vehicleCode: "TK-008",
    vehicleType: "Truck",
    subType: "Light Commercial",
    name: "Eicher Pro 2049 (KL-11-OP-0123)",
    capacity: 60,
    currentLoad: 0,
    currentLocation: "Kollam",
    operatingArea: "80 km radius from Kollam",
    price: 30,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Southern Carriers",
    assignedCargoRef: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// --- User Management via Supabase ---

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  try {
    const { error } = await supabaseServer.from("users").upsert({
      openId: user.openId,
      name: user.name || null,
      email: user.email || null,
      loginMethod: user.loginMethod || null,
      role: user.role || "user",
      lastSignedIn: new Date().toISOString(),
    });
    if (error && error.code !== "PGRST205") {
      console.warn("[Supabase] Upsert user warning:", error.message);
    }
  } catch (err) {
    console.warn("[Supabase] Error upserting user:", err);
  }

  const existing = memoryUsers.find((u) => u.openId === user.openId);
  if (existing) {
    existing.name = user.name ?? existing.name;
    existing.email = user.email ?? existing.email;
    existing.lastSignedIn = new Date();
  } else {
    memoryUsers.push({
      id: memoryUsers.length + 1,
      openId: user.openId,
      name: user.name ?? null,
      email: user.email ?? null,
      loginMethod: user.loginMethod ?? null,
      role: user.role ?? "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    });
  }
}

export async function getUserByOpenId(openId: string): Promise<User | undefined> {
  try {
    const { data, error } = await supabaseServer.from("users").select("*").eq("openId", openId).limit(1);
    if (!error && data && data.length > 0) {
      return data[0] as User;
    }
  } catch (err) {
    // Fall back to memory
  }
  return memoryUsers.find((u) => u.openId === openId);
}

// --- Cargo Management via Supabase ---

export async function listCargo(): Promise<CargoItem[]> {
  try {
    const { data, error } = await supabaseServer.from("cargo").select("*").order("id", { ascending: false });
    if (!error && data && data.length > 0) {
      return data as CargoItem[];
    }
  } catch (err) {
    console.warn("[Supabase] Query cargo fallback to memory:", err);
  }
  return [...memoryCargo];
}

export async function createCargo(input: InsertCargo): Promise<CargoItem> {
  const newItem: CargoItem = {
    id: memoryCargo.length + 1,
    cargoRef: input.cargoRef,
    ownerName: input.ownerName || "Cochin Builders Ltd",
    pickup: input.pickup,
    destination: input.destination,
    cargoType: input.cargoType,
    weight: input.weight,
    volume: input.volume ?? 0,
    deliveryDate: input.deliveryDate,
    budget: input.budget ?? 0,
    urgency: input.urgency ?? "Normal",
    status: input.status ?? "Pending",
    recommendation: input.recommendation ?? "Waterway",
    waterwayRate: input.waterwayRate ?? 378,
    roadRate: input.roadRate ?? 512,
    co2SavedKg: input.co2SavedKg ?? Math.round(input.weight * 22.5),
    assignedVehicleCode: input.assignedVehicleCode ?? null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  try {
    const { data, error } = await supabaseServer.from("cargo").insert(newItem).select();
    if (!error && data && data.length > 0) {
      memoryCargo.unshift(data[0] as CargoItem);
      return data[0] as CargoItem;
    }
  } catch (err) {
    console.warn("[Supabase] Insert cargo fallback to memory:", err);
  }

  memoryCargo.unshift(newItem);
  return newItem;
}

export async function updateCargoStatus(
  cargoRef: string,
  status: CargoItem["status"],
  assignedVehicleCode?: string
): Promise<CargoItem | undefined> {
  try {
    const updateObj: Record<string, any> = { status, updatedAt: new Date().toISOString() };
    if (assignedVehicleCode !== undefined) {
      updateObj.assignedVehicleCode = assignedVehicleCode;
    }
    const { data, error } = await supabaseServer.from("cargo").update(updateObj).eq("cargoRef", cargoRef).select();
    if (!error && data && data.length > 0) {
      return data[0] as CargoItem;
    }
  } catch (err) {
    console.warn("[Supabase] Update cargo fallback to memory:", err);
  }

  const item = memoryCargo.find((c) => c.cargoRef === cargoRef);
  if (item) {
    item.status = status;
    if (assignedVehicleCode !== undefined) {
      item.assignedVehicleCode = assignedVehicleCode;
    }
    item.updatedAt = new Date();
    return item;
  }
  return undefined;
}

// --- Vehicles Management via Supabase ---

export async function listVehicles(): Promise<VehicleItem[]> {
  try {
    const { data, error } = await supabaseServer.from("vehicles").select("*").order("id", { ascending: false });
    if (!error && data && data.length > 0) {
      return data as VehicleItem[];
    }
  } catch (err) {
    console.warn("[Supabase] Query vehicles fallback to memory:", err);
  }
  return [...memoryVehicles];
}

export async function createVehicle(input: InsertVehicle): Promise<VehicleItem> {
  const newVehicle: VehicleItem = {
    id: memoryVehicles.length + 1,
    vehicleCode: input.vehicleCode,
    vehicleType: input.vehicleType,
    subType: input.subType ?? (input.vehicleType === "Boat" ? "River Barge" : "Medium Commercial"),
    name: input.name,
    capacity: input.capacity,
    currentLoad: input.currentLoad ?? 0,
    currentLocation: input.currentLocation,
    operatingArea: input.operatingArea,
    price: input.price,
    availability: input.availability ?? "Available",
    availableFrom: input.availableFrom ?? "Now",
    operator: input.operator || "Kerala Waterways Logistics",
    assignedCargoRef: input.assignedCargoRef ?? null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  try {
    const { data, error } = await supabaseServer.from("vehicles").insert(newVehicle).select();
    if (!error && data && data.length > 0) {
      memoryVehicles.unshift(data[0] as VehicleItem);
      return data[0] as VehicleItem;
    }
  } catch (err) {
    console.warn("[Supabase] Insert vehicle fallback to memory:", err);
  }

  memoryVehicles.unshift(newVehicle);
  return newVehicle;
}

export async function updateVehicleStatus(
  vehicleCode: string,
  availability: VehicleItem["availability"],
  currentLoad?: number
): Promise<VehicleItem | undefined> {
  try {
    const updateObj: Record<string, any> = { availability, updatedAt: new Date().toISOString() };
    if (currentLoad !== undefined) {
      updateObj.currentLoad = currentLoad;
    }
    const { data, error } = await supabaseServer.from("vehicles").update(updateObj).eq("vehicleCode", vehicleCode).select();
    if (!error && data && data.length > 0) {
      return data[0] as VehicleItem;
    }
  } catch (err) {
    console.warn("[Supabase] Update vehicle fallback to memory:", err);
  }

  const v = memoryVehicles.find((item) => item.vehicleCode === vehicleCode);
  if (v) {
    v.availability = availability;
    if (currentLoad !== undefined) {
      v.currentLoad = currentLoad;
    }
    v.updatedAt = new Date();
    return v;
  }
  return undefined;
}
