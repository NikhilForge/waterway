import { describe, expect, it } from "vitest";
import * as db from "./db";
import { appRouter } from "./routers";

describe("Cargo and Vehicle Database & API Operations", () => {
  it("lists default seeded cargo items", async () => {
    const cargoList = await db.listCargo();
    expect(cargoList.length).toBeGreaterThanOrEqual(4);
    expect(cargoList[0]).toHaveProperty("cargoRef");
    expect(cargoList[0]).toHaveProperty("pickup");
    expect(cargoList[0]).toHaveProperty("destination");
  });

  it("lists default seeded transport vehicles", async () => {
    const vehicleList = await db.listVehicles();
    expect(vehicleList.length).toBeGreaterThanOrEqual(8);
    const boats = vehicleList.filter((v) => v.vehicleType === "Boat");
    const trucks = vehicleList.filter((v) => v.vehicleType === "Truck");
    expect(boats.length).toBeGreaterThanOrEqual(4);
    expect(trucks.length).toBeGreaterThanOrEqual(4);
  });

  it("creates a new cargo item and updates its status", async () => {
    const newCargo = await db.createCargo({
      cargoRef: `CG-TEST-${Date.now()}`,
      ownerName: "Test Shipper Kerala",
      pickup: "Kochi",
      destination: "Alappuzha",
      cargoType: "Spices",
      weight: 85,
      volume: 120,
      deliveryDate: "16 Oct · 14:00",
      budget: 50000,
      urgency: "High",
      status: "Pending",
      recommendation: "Waterway",
      waterwayRate: 350,
      roadRate: 490,
      co2SavedKg: 1980,
      assignedVehicleCode: null,
    });

    expect(newCargo.cargoType).toBe("Spices");
    expect(newCargo.weight).toBe(85);

    const updated = await db.updateCargoStatus(newCargo.cargoRef, "Confirmed", "B-104");
    expect(updated?.status).toBe("Confirmed");
    expect(updated?.assignedVehicleCode).toBe("B-104");
  });

  it("creates a new transport vehicle and updates its availability", async () => {
    const newVehicle = await db.createVehicle({
      vehicleCode: `B-TEST-${Date.now().toString().slice(-4)}`,
      vehicleType: "Boat",
      subType: "Container Feeder",
      name: "Periyar Pride",
      capacity: 350,
      currentLoad: 0,
      currentLocation: "Kochi Waterway Terminal (KOC)",
      operatingArea: "KOC, ALP, KLM",
      price: 175,
      availability: "Available",
      availableFrom: "Ready now",
      operator: "Malabar Marine",
      assignedCargoRef: null,
    });

    expect(newVehicle.name).toBe("Periyar Pride");
    expect(newVehicle.capacity).toBe(350);

    const updated = await db.updateVehicleStatus(newVehicle.vehicleCode, "In transit", 200);
    expect(updated?.availability).toBe("In transit");
    expect(updated?.currentLoad).toBe(200);
  });
});
