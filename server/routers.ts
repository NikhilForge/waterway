import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  cargo: router({
    list: publicProcedure.query(async () => {
      return await db.listCargo();
    }),
    create: publicProcedure
      .input(
        z.object({
          ownerName: z.string().optional().default("Malabar BuildCo"),
          pickup: z.string().min(1),
          destination: z.string().min(1),
          cargoType: z.string().min(1),
          weight: z.number().positive(),
          volume: z.number().optional().default(0),
          deliveryDate: z.string().min(1),
          budget: z.number().optional().default(0),
          urgency: z.enum(["Low", "Normal", "High"]).optional().default("Normal"),
          recommendation: z.enum(["Waterway", "Road", "Multimodal"]).optional().default("Waterway"),
          waterwayRate: z.number().optional().default(378),
          roadRate: z.number().optional().default(512),
        })
      )
      .mutation(async ({ input }) => {
        const existing = await db.listCargo();
        const cargoRef = `CG-2026-${String(existing.length + 13).padStart(4, "0")}`;
        const co2SavedKg = Math.round(input.weight * 23.4);
        return await db.createCargo({
          cargoRef,
          ownerName: input.ownerName,
          pickup: input.pickup,
          destination: input.destination,
          cargoType: input.cargoType,
          weight: input.weight,
          volume: input.volume,
          deliveryDate: input.deliveryDate,
          budget: input.budget,
          urgency: input.urgency,
          status: "Pending",
          recommendation: input.recommendation,
          waterwayRate: input.waterwayRate,
          roadRate: input.roadRate,
          co2SavedKg,
          assignedVehicleCode: null,
        });
      }),
    updateStatus: publicProcedure
      .input(
        z.object({
          cargoRef: z.string(),
          status: z.enum([
            "Draft",
            "Pending",
            "Awaiting operator",
            "Confirmed",
            "In transit",
            "Delivered",
            "Cancelled",
          ]),
          assignedVehicleCode: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const updated = await db.updateCargoStatus(
          input.cargoRef,
          input.status,
          input.assignedVehicleCode
        );
        return { success: !!updated, item: updated };
      }),
  }),

  vehicles: router({
    list: publicProcedure.query(async () => {
      return await db.listVehicles();
    }),
    create: publicProcedure
      .input(
        z.object({
          vehicleCode: z.string().optional(),
          vehicleType: z.enum(["Boat", "Truck"]),
          subType: z.string().optional(),
          name: z.string().min(1),
          capacity: z.number().positive(),
          currentLocation: z.string().min(1),
          operatingArea: z.string().min(1),
          price: z.number().positive(),
          availability: z.enum(["Available", "In transit", "Unavailable", "Maintenance"]).optional().default("Available"),
          availableFrom: z.string().optional().default("Now"),
          operator: z.string().optional().default("Kerala Waterways Logistics"),
        })
      )
      .mutation(async ({ input }) => {
        const existing = await db.listVehicles();
        const count = existing.filter((v) => v.vehicleType === input.vehicleType).length;
        const autoCode =
          input.vehicleCode ||
          (input.vehicleType === "Boat"
            ? `B-${String(count + 130).padStart(3, "0")}`
            : `TK-${String(count + 20).padStart(3, "0")}`);
        return await db.createVehicle({
          vehicleCode: autoCode,
          vehicleType: input.vehicleType,
          subType: input.subType || (input.vehicleType === "Boat" ? "River Barge" : "Heavy Multi-axle"),
          name: input.name,
          capacity: input.capacity,
          currentLoad: 0,
          currentLocation: input.currentLocation,
          operatingArea: input.operatingArea,
          price: input.price,
          availability: input.availability,
          availableFrom: input.availableFrom,
          operator: input.operator,
          assignedCargoRef: null,
        });
      }),
    updateStatus: publicProcedure
      .input(
        z.object({
          vehicleCode: z.string(),
          availability: z.enum(["Available", "In transit", "Unavailable", "Maintenance"]),
          currentLoad: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const updated = await db.updateVehicleStatus(
          input.vehicleCode,
          input.availability,
          input.currentLoad
        );
        return { success: !!updated, vehicle: updated };
      }),
  }),
});

export type AppRouter = typeof appRouter;

