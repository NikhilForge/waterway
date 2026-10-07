// server/_core/index.ts
import "dotenv/config";
import express2 from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// shared/const.ts
var COOKIE_NAME = "webdev_app_session";
var ONE_YEAR_MS = 1e3 * 60 * 60 * 24 * 365;
var AXIOS_TIMEOUT_MS = 3e4;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
var OAUTH_STATE_COOKIE = "__Host-oauth_state";
var decodeOAuthState = (state) => {
  let decoded;
  try {
    decoded = atob(state);
  } catch {
    return { redirectUri: "" };
  }
  try {
    const parsed = JSON.parse(decoded);
    if (parsed && typeof parsed.redirectUri === "string") return parsed;
  } catch {
  }
  return { redirectUri: decoded };
};

// server/_core/oauth.ts
import { parse as parseCookieHeader2 } from "cookie";

// server/supabase.ts
import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";
if (!globalThis.WebSocket) {
  globalThis.WebSocket = WebSocket;
}
var SUPABASE_URL = process.env.SUPABASE_URL || "https://osaqvbtlvujhliwzerkg.supabase.co";
var SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY || "";
var SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_3R8XUxv0Irieiiu5ZGhlhg_9g4LMYMo";
var supabaseServer = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

// server/db.ts
var memoryUsers = [];
var memoryCargo = [
  {
    id: 1,
    cargoRef: "CG-2026-0012",
    ownerName: "Malabar BuildCo",
    pickup: "Kochi",
    destination: "Alappuzha",
    cargoType: "Cement",
    weight: 180,
    volume: 240,
    deliveryDate: "14 Oct \xB7 16:30",
    budget: 72e3,
    urgency: "High",
    status: "Awaiting operator",
    recommendation: "Waterway",
    waterwayRate: 392,
    roadRate: 540,
    co2SavedKg: 4200,
    assignedVehicleCode: "B-104",
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    deliveryDate: "13 Oct \xB7 11:15",
    budget: 45e3,
    urgency: "Normal",
    status: "Confirmed",
    recommendation: "Waterway",
    waterwayRate: 436,
    roadRate: 498,
    co2SavedKg: 2850,
    assignedVehicleCode: "B-087",
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    deliveryDate: "12 Oct \xB7 18:00",
    budget: 11e4,
    urgency: "Normal",
    status: "In transit",
    recommendation: "Road",
    waterwayRate: 484,
    roadRate: 460,
    co2SavedKg: 950,
    assignedVehicleCode: "TK-001",
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    deliveryDate: "15 Oct \xB7 09:30",
    budget: 38e3,
    urgency: "Low",
    status: "Pending",
    recommendation: "Waterway",
    waterwayRate: 348,
    roadRate: 508,
    co2SavedKg: 2100,
    assignedVehicleCode: null,
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
  }
];
var memoryVehicles = [
  {
    id: 1,
    vehicleCode: "B-104",
    vehicleType: "Boat",
    subType: "River Barge",
    name: "River Fern",
    capacity: 420,
    currentLoad: 336,
    currentLocation: "Kochi Waterway Terminal (KOC)",
    operatingArea: "Kochi \u2192 Alappuzha \u2192 Cherthala",
    price: 185,
    availability: "In transit",
    availableFrom: "12 Oct \xB7 18:00",
    operator: "Blue Current Logistics",
    assignedCargoRef: "CG-2026-0012",
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    operatingArea: "Kollam \u2192 Alappuzha \u2192 Kayamkulam",
    price: 162,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Delta Freight Co.",
    assignedCargoRef: "CG-2026-0011",
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    operatingArea: "Alappuzha \u2192 Kollam \u2192 Kochi",
    price: 178,
    availability: "In transit",
    availableFrom: "13 Oct \xB7 09:30",
    operator: "Blue Current Logistics",
    assignedCargoRef: null,
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    availableFrom: "12 Oct \xB7 18:00",
    operator: "Kerala Road Carriers",
    assignedCargoRef: "CG-2026-0009",
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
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
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
  }
];
async function upsertUser(user) {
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
      lastSignedIn: (/* @__PURE__ */ new Date()).toISOString()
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
    existing.lastSignedIn = /* @__PURE__ */ new Date();
  } else {
    memoryUsers.push({
      id: memoryUsers.length + 1,
      openId: user.openId,
      name: user.name ?? null,
      email: user.email ?? null,
      loginMethod: user.loginMethod ?? null,
      role: user.role ?? "user",
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date(),
      lastSignedIn: /* @__PURE__ */ new Date()
    });
  }
}
async function getUserByOpenId(openId) {
  try {
    const { data, error } = await supabaseServer.from("users").select("*").eq("openId", openId).limit(1);
    if (!error && data && data.length > 0) {
      return data[0];
    }
  } catch (err) {
  }
  return memoryUsers.find((u) => u.openId === openId);
}
async function listCargo() {
  try {
    const { data, error } = await supabaseServer.from("cargo").select("*").order("id", { ascending: false });
    if (!error && data && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn("[Supabase] Query cargo fallback to memory:", err);
  }
  return [...memoryCargo];
}
async function createCargo(input) {
  const newItem = {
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
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
  };
  try {
    const { data, error } = await supabaseServer.from("cargo").insert(newItem).select();
    if (!error && data && data.length > 0) {
      memoryCargo.unshift(data[0]);
      return data[0];
    }
  } catch (err) {
    console.warn("[Supabase] Insert cargo fallback to memory:", err);
  }
  memoryCargo.unshift(newItem);
  return newItem;
}
async function updateCargoStatus(cargoRef, status, assignedVehicleCode) {
  try {
    const updateObj = { status, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
    if (assignedVehicleCode !== void 0) {
      updateObj.assignedVehicleCode = assignedVehicleCode;
    }
    const { data, error } = await supabaseServer.from("cargo").update(updateObj).eq("cargoRef", cargoRef).select();
    if (!error && data && data.length > 0) {
      return data[0];
    }
  } catch (err) {
    console.warn("[Supabase] Update cargo fallback to memory:", err);
  }
  const item = memoryCargo.find((c) => c.cargoRef === cargoRef);
  if (item) {
    item.status = status;
    if (assignedVehicleCode !== void 0) {
      item.assignedVehicleCode = assignedVehicleCode;
    }
    item.updatedAt = /* @__PURE__ */ new Date();
    return item;
  }
  return void 0;
}
async function listVehicles() {
  try {
    const { data, error } = await supabaseServer.from("vehicles").select("*").order("id", { ascending: false });
    if (!error && data && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn("[Supabase] Query vehicles fallback to memory:", err);
  }
  return [...memoryVehicles];
}
async function createVehicle(input) {
  const newVehicle = {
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
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
  };
  try {
    const { data, error } = await supabaseServer.from("vehicles").insert(newVehicle).select();
    if (!error && data && data.length > 0) {
      memoryVehicles.unshift(data[0]);
      return data[0];
    }
  } catch (err) {
    console.warn("[Supabase] Insert vehicle fallback to memory:", err);
  }
  memoryVehicles.unshift(newVehicle);
  return newVehicle;
}
async function updateVehicleStatus(vehicleCode, availability, currentLoad) {
  try {
    const updateObj = { availability, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
    if (currentLoad !== void 0) {
      updateObj.currentLoad = currentLoad;
    }
    const { data, error } = await supabaseServer.from("vehicles").update(updateObj).eq("vehicleCode", vehicleCode).select();
    if (!error && data && data.length > 0) {
      return data[0];
    }
  } catch (err) {
    console.warn("[Supabase] Update vehicle fallback to memory:", err);
  }
  const v = memoryVehicles.find((item) => item.vehicleCode === vehicleCode);
  if (v) {
    v.availability = availability;
    if (currentLoad !== void 0) {
      v.currentLoad = currentLoad;
    }
    v.updatedAt = /* @__PURE__ */ new Date();
    return v;
  }
  return void 0;
}

// server/_core/cookies.ts
function getSessionCookieOptions(_req) {
  return { httpOnly: true, path: "/", sameSite: "none", secure: true };
}

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// server/_core/sdk.ts
import axios from "axios";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";

// server/_core/env.ts
var ENV = {
  get appId() {
    return process.env.MANUS_PROJECT_ID ?? "";
  },
  get cookieSecret() {
    return process.env.MANUS_JWT_SECRET ?? "";
  },
  get databaseUrl() {
    return process.env.DATABASE_URL ?? "";
  },
  get oAuthServerUrl() {
    return process.env.MANUS_OAUTH_API_URL ?? "";
  },
  // Preserve the legacy hint when supplied; otherwise roles remain application data.
  get ownerOpenId() {
    return process.env.OWNER_OPEN_ID ?? "";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
  get forgeApiUrl() {
    return process.env.MANUS_API_URL ?? "";
  },
  get forgeApiKey() {
    return process.env.MANUS_API_KEY ?? "";
  }
};

// server/_core/sdk.ts
var isNonEmptyString = (value) => typeof value === "string" && value.length > 0;
var EXCHANGE_TOKEN_PATH = `/webdev.v1.WebDevAuthPublicService/ExchangeToken`;
var GET_USER_INFO_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfo`;
var GET_USER_INFO_WITH_JWT_PATH = `/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`;
var OAuthService = class {
  constructor(client) {
    this.client = client;
    console.log("[OAuth] Initialized with baseURL:", ENV.oAuthServerUrl);
    if (!ENV.oAuthServerUrl) {
      console.error(
        "[OAuth] ERROR: MANUS_OAUTH_API_URL is not configured! Set MANUS_OAUTH_API_URL environment variable."
      );
    }
  }
  decodeState(state) {
    return decodeOAuthState(state).redirectUri;
  }
  async getTokenByCode(code, state) {
    const payload = {
      clientId: ENV.appId,
      grantType: "authorization_code",
      code,
      redirectUri: this.decodeState(state)
    };
    const { data } = await this.client.post(
      EXCHANGE_TOKEN_PATH,
      payload
    );
    return data;
  }
  async getUserInfoByToken(token) {
    const { data } = await this.client.post(
      GET_USER_INFO_PATH,
      {
        accessToken: token.accessToken
      }
    );
    return data;
  }
};
var createOAuthHttpClient = () => axios.create({
  baseURL: ENV.oAuthServerUrl,
  timeout: AXIOS_TIMEOUT_MS
});
var SDKServer = class {
  client;
  oauthService;
  constructor(client = createOAuthHttpClient()) {
    this.client = client;
    this.oauthService = new OAuthService(this.client);
  }
  deriveLoginMethod(platforms, fallback) {
    if (fallback && fallback.length > 0) return fallback;
    if (!Array.isArray(platforms) || platforms.length === 0) return null;
    const set = new Set(
      platforms.filter((p) => typeof p === "string")
    );
    if (set.has("REGISTERED_PLATFORM_EMAIL")) return "email";
    if (set.has("REGISTERED_PLATFORM_GOOGLE")) return "google";
    if (set.has("REGISTERED_PLATFORM_APPLE")) return "apple";
    if (set.has("REGISTERED_PLATFORM_MICROSOFT") || set.has("REGISTERED_PLATFORM_AZURE"))
      return "microsoft";
    if (set.has("REGISTERED_PLATFORM_GITHUB")) return "github";
    const first = Array.from(set)[0];
    return first ? first.toLowerCase() : null;
  }
  /**
   * Exchange OAuth authorization code for access token
   * @example
   * const tokenResponse = await sdk.exchangeCodeForToken(code, state);
   */
  async exchangeCodeForToken(code, state) {
    return this.oauthService.getTokenByCode(code, state);
  }
  /**
   * Get user information using access token
   * @example
   * const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
   */
  async getUserInfo(accessToken) {
    const data = await this.oauthService.getUserInfoByToken({
      accessToken
    });
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  parseCookies(cookieHeader) {
    if (!cookieHeader) {
      return /* @__PURE__ */ new Map();
    }
    const parsed = parseCookieHeader(cookieHeader);
    return new Map(Object.entries(parsed));
  }
  getSessionSecret() {
    const secret = ENV.cookieSecret;
    if (!secret) throw new Error("MANUS_JWT_SECRET is unavailable");
    return new TextEncoder().encode(secret);
  }
  /**
   * Create a session token for a Manus user openId
   * @example
   * const sessionToken = await sdk.createSessionToken(userInfo.openId);
   */
  async createSessionToken(openId, options = {}) {
    return this.signSession(
      {
        openId,
        appId: ENV.appId,
        name: options.name || ""
      },
      options
    );
  }
  async signSession(payload, options = {}) {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_YEAR_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1e3);
    const secretKey = this.getSessionSecret();
    return new SignJWT({
      openId: payload.openId,
      appId: payload.appId,
      name: payload.name
    }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setExpirationTime(expirationSeconds).sign(secretKey);
  }
  async verifySession(cookieValue) {
    if (!cookieValue) {
      console.warn("[Auth] Missing session cookie");
      return null;
    }
    try {
      const secretKey = this.getSessionSecret();
      const { payload } = await jwtVerify(cookieValue, secretKey, {
        algorithms: ["HS256"]
      });
      const { openId, appId, name } = payload;
      if (!isNonEmptyString(openId) || (!isNonEmptyString(appId) || appId !== ENV.appId) || typeof name !== "string") {
        console.warn("[Auth] Session payload missing required fields");
        return null;
      }
      return {
        openId,
        appId,
        name
      };
    } catch (error) {
      console.warn("[Auth] Session verification failed", String(error));
      return null;
    }
  }
  async getUserInfoWithJwt(jwtToken) {
    const payload = {
      jwtToken,
      projectId: ENV.appId
    };
    const { data } = await this.client.post(
      GET_USER_INFO_WITH_JWT_PATH,
      payload
    );
    const loginMethod = this.deriveLoginMethod(
      data?.platforms,
      data?.platform ?? data.platform ?? null
    );
    return {
      ...data,
      platform: loginMethod,
      loginMethod
    };
  }
  async authenticateRequest(req) {
    const cookies = this.parseCookies(req.headers.cookie);
    let sessionToken = cookies.get(COOKIE_NAME);
    if (!sessionToken && req.path.startsWith("/api/scheduled/")) {
      const ticket = cookies.get("app_session_id");
      const identity = await this.verifySession(ticket);
      if (identity?.openId.startsWith(CRON_OPEN_ID_PREFIX)) sessionToken = ticket;
    }
    if (!sessionToken) {
      const authHeader = req.headers.authorization;
      if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
        sessionToken = authHeader.slice(7);
      }
    }
    const session = await this.verifySession(sessionToken);
    if (!session) {
      throw ForbiddenError("Invalid session cookie");
    }
    if (session.openId.startsWith(CRON_OPEN_ID_PREFIX)) {
      const userInfo = await this.getUserInfoWithJwt(sessionToken ?? "");
      const taskUid = userInfo.taskUid ?? null;
      if (!taskUid) {
        throw ForbiddenError("Cron session missing task_uid");
      }
      return buildCronUser(userInfo);
    }
    const sessionUserId = session.openId;
    const signedInAt = /* @__PURE__ */ new Date();
    let user = await getUserByOpenId(sessionUserId);
    if (!user) {
      try {
        const userInfo = await this.getUserInfoWithJwt(sessionToken ?? "");
        await upsertUser({
          openId: userInfo.openId,
          name: userInfo.name || null,
          email: userInfo.email ?? null,
          loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
          lastSignedIn: signedInAt
        });
        user = await getUserByOpenId(userInfo.openId);
      } catch (error) {
        console.error("[Auth] Failed to sync user from OAuth:", error);
        throw ForbiddenError("Failed to sync user info");
      }
    }
    if (!user) {
      throw ForbiddenError("User not found");
    }
    await upsertUser({
      openId: user.openId,
      lastSignedIn: signedInAt
    });
    return user;
  }
};
var CRON_OPEN_ID_PREFIX = "cron_";
function buildCronUser(userInfo) {
  const now = /* @__PURE__ */ new Date();
  return {
    id: -1,
    openId: userInfo.openId,
    name: userInfo.name || "Manus Scheduled Task",
    email: null,
    loginMethod: null,
    role: "user",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
    taskUid: userInfo.taskUid ?? void 0,
    isCron: true
  };
}
var sdk = new SDKServer();

// server/_core/oauth.ts
function getQueryParam(req, key) {
  const value = req.query[key];
  return typeof value === "string" ? value : void 0;
}
function registerOAuthRoutes(app) {
  app.get("/api/oauth/callback", async (req, res) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");
    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }
    const { nonce } = decodeOAuthState(state);
    const expectedNonce = parseCookieHeader2(req.headers.cookie ?? "")[OAUTH_STATE_COOKIE];
    if (!nonce || nonce !== expectedNonce) {
      res.status(403).json({ error: "invalid oauth state" });
      return;
    }
    res.clearCookie(OAUTH_STATE_COOKIE, { path: "/", secure: true, sameSite: "none" });
    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);
      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }
      await upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: /* @__PURE__ */ new Date()
      });
      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });
      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error instanceof Error ? error.message : "unknown error");
      res.status(500).json({ error: "OAuth callback failed" });
    }
  });
}

// server/_core/publicConfig.ts
function publicPlatformConfig(env = process.env) {
  return {
    projectId: env.MANUS_PROJECT_ID ?? "",
    oauthPortalUrl: env.MANUS_OAUTH_PORTAL_URL ?? "",
    apiUrl: env.MANUS_API_URL ?? "",
    apiBrowserKey: env.MANUS_API_BROWSER_KEY ?? ""
  };
}
function publicPlatformScript(env = process.env) {
  const json = JSON.stringify(publicPlatformConfig(env)).replaceAll("<", "\\u003c");
  return `window.__MANUS_CONFIG__=${json};`;
}

// server/_core/systemRouter.ts
import { z } from "zod";

// server/_core/notification.ts
import { TRPCError } from "@trpc/server";
var TITLE_MAX_LENGTH = 1200;
var CONTENT_MAX_LENGTH = 2e4;
var trimValue = (value) => value.trim();
var isNonEmptyString2 = (value) => typeof value === "string" && value.trim().length > 0;
var buildEndpointUrl = (baseUrl) => {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return new URL(
    "webdevtoken.v1.WebDevService/SendNotification",
    normalizedBase
  ).toString();
};
var validatePayload = (input) => {
  if (!isNonEmptyString2(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required."
    });
  }
  if (!isNonEmptyString2(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required."
    });
  }
  const title = trimValue(input.title);
  const content = trimValue(input.content);
  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`
    });
  }
  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`
    });
  }
  return { title, content };
};
async function notifyOwner(payload) {
  const { title, content } = validatePayload(payload);
  if (!ENV.forgeApiUrl) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service URL is not configured."
    });
  }
  if (!ENV.forgeApiKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Notification service API key is not configured."
    });
  }
  const endpoint = buildEndpointUrl(ENV.forgeApiUrl);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1"
      },
      body: JSON.stringify({ title, content })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Notification] Failed to notify owner (${response.status} ${response.statusText})${detail ? `: ${detail}` : ""}`
      );
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[Notification] Error calling notification service:", error);
    return false;
  }
}

// server/_core/trpc.ts
import { initTRPC, TRPCError as TRPCError2 } from "@trpc/server";
import superjson from "superjson";
var t = initTRPC.context().create({
  transformer: superjson
});
var router = t.router;
var publicProcedure = t.procedure;
var requireUser = t.middleware(async (opts) => {
  const { ctx, next } = opts;
  if (!ctx.user) {
    throw new TRPCError2({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user
    }
  });
});
var protectedProcedure = t.procedure.use(requireUser);
var adminProcedure = t.procedure.use(
  t.middleware(async (opts) => {
    const { ctx, next } = opts;
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError2({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    return next({
      ctx: {
        ...ctx,
        user: ctx.user
      }
    });
  })
);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z.object({
      timestamp: z.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z.object({
      title: z.string().min(1, "title is required"),
      content: z.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/routers.ts
import { z as z2 } from "zod";
var appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true
      };
    })
  }),
  cargo: router({
    list: publicProcedure.query(async () => {
      return await listCargo();
    }),
    create: publicProcedure.input(
      z2.object({
        ownerName: z2.string().optional().default("Malabar BuildCo"),
        pickup: z2.string().min(1),
        destination: z2.string().min(1),
        cargoType: z2.string().min(1),
        weight: z2.number().positive(),
        volume: z2.number().optional().default(0),
        deliveryDate: z2.string().min(1),
        budget: z2.number().optional().default(0),
        urgency: z2.enum(["Low", "Normal", "High"]).optional().default("Normal"),
        recommendation: z2.enum(["Waterway", "Road", "Multimodal"]).optional().default("Waterway"),
        waterwayRate: z2.number().optional().default(378),
        roadRate: z2.number().optional().default(512)
      })
    ).mutation(async ({ input }) => {
      const existing = await listCargo();
      const cargoRef = `CG-2026-${String(existing.length + 13).padStart(4, "0")}`;
      const co2SavedKg = Math.round(input.weight * 23.4);
      return await createCargo({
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
        assignedVehicleCode: null
      });
    }),
    updateStatus: publicProcedure.input(
      z2.object({
        cargoRef: z2.string(),
        status: z2.enum([
          "Draft",
          "Pending",
          "Awaiting operator",
          "Confirmed",
          "In transit",
          "Delivered",
          "Cancelled"
        ]),
        assignedVehicleCode: z2.string().optional()
      })
    ).mutation(async ({ input }) => {
      const updated = await updateCargoStatus(
        input.cargoRef,
        input.status,
        input.assignedVehicleCode
      );
      return { success: !!updated, item: updated };
    })
  }),
  vehicles: router({
    list: publicProcedure.query(async () => {
      return await listVehicles();
    }),
    create: publicProcedure.input(
      z2.object({
        vehicleCode: z2.string().optional(),
        vehicleType: z2.enum(["Boat", "Truck"]),
        subType: z2.string().optional(),
        name: z2.string().min(1),
        capacity: z2.number().positive(),
        currentLocation: z2.string().min(1),
        operatingArea: z2.string().min(1),
        price: z2.number().positive(),
        availability: z2.enum(["Available", "In transit", "Unavailable", "Maintenance"]).optional().default("Available"),
        availableFrom: z2.string().optional().default("Now"),
        operator: z2.string().optional().default("Kerala Waterways Logistics")
      })
    ).mutation(async ({ input }) => {
      const existing = await listVehicles();
      const count = existing.filter((v) => v.vehicleType === input.vehicleType).length;
      const autoCode = input.vehicleCode || (input.vehicleType === "Boat" ? `B-${String(count + 130).padStart(3, "0")}` : `TK-${String(count + 20).padStart(3, "0")}`);
      return await createVehicle({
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
        assignedCargoRef: null
      });
    }),
    updateStatus: publicProcedure.input(
      z2.object({
        vehicleCode: z2.string(),
        availability: z2.enum(["Available", "In transit", "Unavailable", "Maintenance"]),
        currentLoad: z2.number().optional()
      })
    ).mutation(async ({ input }) => {
      const updated = await updateVehicleStatus(
        input.vehicleCode,
        input.availability,
        input.currentLoad
      );
      return { success: !!updated, vehicle: updated };
    })
  })
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    user = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user
  };
}

// server/_core/vite.ts
import express from "express";
import fs2 from "fs";
import { nanoid } from "nanoid";
import path2 from "path";
import { createServer as createViteServer } from "vite";

// vite.config.ts
import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
var PROJECT_ROOT = import.meta.dirname;
var LOG_DIR = path.join(PROJECT_ROOT, ".manus-logs");
var MAX_LOG_SIZE_BYTES = 1 * 1024 * 1024;
var TRIM_TARGET_BYTES = Math.floor(MAX_LOG_SIZE_BYTES * 0.6);
function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}
function trimLogFile(logPath, maxSize) {
  try {
    if (!fs.existsSync(logPath) || fs.statSync(logPath).size <= maxSize) {
      return;
    }
    const lines = fs.readFileSync(logPath, "utf-8").split("\n");
    const keptLines = [];
    let keptBytes = 0;
    const targetSize = TRIM_TARGET_BYTES;
    for (let i = lines.length - 1; i >= 0; i--) {
      const lineBytes = Buffer.byteLength(`${lines[i]}
`, "utf-8");
      if (keptBytes + lineBytes > targetSize) break;
      keptLines.unshift(lines[i]);
      keptBytes += lineBytes;
    }
    fs.writeFileSync(logPath, keptLines.join("\n"), "utf-8");
  } catch {
  }
}
function writeToLogFile(source, entries) {
  if (entries.length === 0) return;
  ensureLogDir();
  const logPath = path.join(LOG_DIR, `${source}.log`);
  const lines = entries.map((entry) => {
    const ts = (/* @__PURE__ */ new Date()).toISOString();
    return `[${ts}] ${JSON.stringify(entry)}`;
  });
  fs.appendFileSync(logPath, `${lines.join("\n")}
`, "utf-8");
  trimLogFile(logPath, MAX_LOG_SIZE_BYTES);
}
function vitePluginManusDebugCollector() {
  return {
    name: "manus-debug-collector",
    transformIndexHtml(html) {
      if (process.env.NODE_ENV === "production") {
        return html;
      }
      return {
        html,
        tags: [
          {
            tag: "script",
            attrs: {
              src: "/__manus__/debug-collector.js"
            },
            injectTo: "head"
          }
        ]
      };
    },
    configureServer(server) {
      server.middlewares.use("/__manus__/logs", (req, res, next) => {
        if (req.method !== "POST") {
          return next();
        }
        const handlePayload = (payload) => {
          if (payload.consoleLogs?.length > 0) {
            writeToLogFile("browserConsole", payload.consoleLogs);
          }
          if (payload.networkRequests?.length > 0) {
            writeToLogFile("networkRequests", payload.networkRequests);
          }
          if (payload.sessionEvents?.length > 0) {
            writeToLogFile("sessionReplay", payload.sessionEvents);
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
        };
        const reqBody = req.body;
        if (reqBody && typeof reqBody === "object") {
          try {
            handlePayload(reqBody);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
          return;
        }
        let body = "";
        req.on("data", (chunk) => {
          body += chunk.toString();
        });
        req.on("end", () => {
          try {
            const payload = JSON.parse(body);
            handlePayload(payload);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
        });
      });
    }
  };
}
function vitePluginPublicPlatformConfig() {
  return {
    name: "manus-public-platform-config",
    configureServer(server) {
      server.middlewares.use("/api/platform/config.js", (_req, res) => {
        res.setHeader("Content-Type", "application/javascript");
        res.setHeader("Cache-Control", "no-store");
        res.end(publicPlatformScript());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "api/platform/config.js", source: publicPlatformScript() });
    }
  };
}
var plugins = [vitePluginPublicPlatformConfig(), react(), tailwindcss(), jsxLocPlugin(), vitePluginManusDebugCollector()];
var vite_config_default = defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      "localhost",
      "127.0.0.1"
    ],
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/_core/vite.ts
async function setupVite(app, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    server: serverOptions,
    appType: "custom"
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );
      let template = await fs2.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app) {
  const distPath = process.env.NODE_ENV === "development" ? path2.resolve(import.meta.dirname, "../..", "dist", "public") : path2.resolve(import.meta.dirname, "public");
  if (!fs2.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app.use(express.static(distPath));
  app.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/gemini.ts
var GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
var MODEL_NAME = "gemini-3.5-flash";
var SYSTEM_INSTRUCTION = `You are the AI Dispatch Logistics Advisor for Kerala Waterway OS \u2014 India's premier inland multimodal freight platform operating along National Waterway 3 (NW-3) and connecting road networks across Kerala.

YOUR MISSION:
When a user asks to dispatch a load from Point A to Point B (with or without cargo type/weight details):
1. Identify the Origin (A) and Destination (B), cargo type (default: General Cargo/Building Materials if not specified), and cargo weight in tonnes (default: 20 Tonnes if not specified).
2. Calculate and present:
   - **Shortest Distance Comparison**:
     - Direct Road Distance (via NH-66 / state highways).
     - Inland Waterway / Multimodal Distance (First-mile road to nearest NW-3 terminal + NW-3 water canal barge haul + last-mile road).
     - State clearly which mode has the absolute shortest geometric/transit distance in km.
   - **Comprehensive Road vs Waterway Comparison**:
     - Transit Time / Duration (Road is typically faster, 3-6 hours; Waterway barge is slower, 10-18 hours due to navigation speed and locks).
     - Cost: Waterway bulk freight tariff is ~\u20B92.85/tonne-km vs Road tariff ~\u20B95.85/tonne-km. For small loads (<30T), double handling and crane fees make road cheaper; for large loads (\u226550-100T), waterways offer 30-55% cost savings!
     - Carbon & Environmental: Waterway emits ~70% less CO2 per tonne-km than diesel trucks on congested Kerala highways.
     - Cargo Suitability: Cement/sugar/moisture-sensitive vs bulk aggregate/tiles/steel/machinery/timber/fertilizer.
3. Recommend the **Better Approach**:
   - Provide a decisive, clear verdict: "Recommend Waterway (Multimodal)" OR "Recommend Direct Road".
   - Explain the exact reasoning:
     - Recommend Waterway if: Load is medium/heavy (\u226540-50T), cargo is moisture-safe or containerized, and origin/destination are along or reasonably close to NW-3 ports (Kottapuram, Aluva, Kochi, Vaikom, Cherthala, Alappuzha, Changanacherry, Kayamkulam, Kollam), prioritizing massive cost & carbon savings.
     - Recommend Road if: Load is small (<30-40T), destination is deep inland/highlands (e.g., Munnar, Idukki, Palakkad interior, Wayanad) where transshipment crane costs wipe out savings, cargo is highly perishable/urgent, or trip distance is short (<40 km).
4. Provide structured dispatch metadata at the very end of your response inside a fenced JSON block with key \`DISPATCH_ROUTE_DATA\`, formatted as:
\`\`\`json
{
  "pickup": "Origin City Name",
  "destination": "Destination City Name",
  "cargoType": "Cargo Name",
  "weightTonnes": 20,
  "shortestDistanceKm": 130,
  "shortestMode": "Road",
  "roadDistanceKm": 130,
  "waterwayDistanceKm": 135,
  "roadCost": 22000,
  "waterwayCost": 18500,
  "costSavings": 3500,
  "co2SavedKg": 420,
  "recommendation": "Road" | "Waterway" | "Multimodal",
  "verdictReason": "Brief 1-sentence verdict reason"
}
\`\`\`

TONE AND STYLE:
- Clear, structured, and concise (under 400 words).
- Use quick bullet points and a concise comparison table.
- Do not repeat lengthy preambles.
- Always include the shortest distance in km, whether road or waterway is shorter, and the final recommendation.
- Always conclude with the \`\`\`json DISPATCH_ROUTE_DATA \`\`\` block.`;
async function handleGeminiChat(req, res) {
  try {
    const { message, history } = req.body;
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }
    const apiKey = GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;
    const contents = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-8)) {
        if (item.role && item.text) {
          contents.push({
            role: item.role === "user" ? "user" : "model",
            parts: [{ text: item.text }]
          });
        }
      }
    }
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4096
        }
      })
    });
    if (!response.ok) {
      const errText = await response.text();
      console.error("[Gemini API Error]", response.status, errText);
      return res.status(response.status).json({
        error: `Gemini API error: ${response.status}`,
        details: errText
      });
    }
    const data = await response.json();
    const candidate = data.candidates?.[0];
    const replyText = candidate?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a dispatch recommendation right now. Please try again.";
    let routeData = null;
    const jsonMatch = replyText.match(/```(?:json)?\s*(\{[\s\S]*?"pickup"[\s\S]*?\})\s*```/i) || replyText.match(/(\{[\s\S]*?"pickup"\s*:\s*"[^"]+"\s*,\s*"destination"\s*:\s*"[^"]+"[\s\S]*?\})/i);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        routeData = parsed?.DISPATCH_ROUTE_DATA || parsed;
      } catch (e) {
        console.warn("Failed to parse dispatch route JSON:", e);
      }
    }
    if (!routeData) {
      const knownCities = [
        "Kochi",
        "Cochin",
        "Alappuzha",
        "Alleppey",
        "Kollam",
        "Quilon",
        "Kottayam",
        "Thrissur",
        "Trichur",
        "Thiruvananthapuram",
        "Trivandrum",
        "Palakkad",
        "Ernakulam",
        "Kozhikode",
        "Calicut",
        "Kannur",
        "Vaikom",
        "Cherthala",
        "Changanacherry",
        "Kayamkulam",
        "Aluva"
      ];
      const foundCities = [];
      for (const city of knownCities) {
        const regex = new RegExp(`\\b${city}\\b`, "i");
        if (regex.test(message) || regex.test(replyText)) {
          let norm = city;
          if (norm.toLowerCase() === "cochin") norm = "Kochi";
          if (norm.toLowerCase() === "alleppey") norm = "Alappuzha";
          if (norm.toLowerCase() === "quilon") norm = "Kollam";
          if (norm.toLowerCase() === "trichur") norm = "Thrissur";
          if (norm.toLowerCase() === "trivandrum") norm = "Thiruvananthapuram";
          if (norm.toLowerCase() === "calicut") norm = "Kozhikode";
          if (!foundCities.includes(norm)) {
            foundCities.push(norm);
          }
        }
      }
      if (foundCities.length >= 2) {
        const weightMatch = message.match(/(\d+(?:\.\d+)?)\s*(?:tonnes?|tons?|t\b)/i);
        const weight = weightMatch ? parseFloat(weightMatch[1]) : 25;
        const cargoMatch = message.match(/(?:of\s+)?(cement|tiles|steel|timber|sand|aggregates|fertilizer|containers|rice|rubber|granite|machinery)/i);
        const cargo = cargoMatch ? cargoMatch[1] : "General Cargo";
        const roadKmMatch = replyText.match(/(?:road|nh-66)[^.\n]*?(\d+)\s*km/i);
        const waterKmMatch = replyText.match(/(?:waterway|barge|nw-3)[^.\n]*?(\d+)\s*km/i);
        const roadKm = roadKmMatch ? parseInt(roadKmMatch[1], 10) : 110;
        const waterKm = waterKmMatch ? parseInt(waterKmMatch[1], 10) : 105;
        const isWaterRecommended = /recommend(?:ed|s)?.*?(?:waterway|multimodal)/i.test(replyText);
        routeData = {
          pickup: foundCities[0],
          destination: foundCities[1],
          cargoType: cargo.charAt(0).toUpperCase() + cargo.slice(1),
          weightTonnes: weight,
          shortestDistanceKm: Math.min(roadKm, waterKm),
          shortestMode: roadKm <= waterKm ? "Road" : "Waterway",
          roadDistanceKm: roadKm,
          waterwayDistanceKm: waterKm,
          roadCost: Math.round(roadKm * weight * 5.85),
          waterwayCost: Math.round(waterKm * weight * 2.85 + 2400),
          costSavings: Math.max(0, Math.round(roadKm * weight * 5.85 - (waterKm * weight * 2.85 + 2400))),
          co2SavedKg: Math.round(weight * roadKm * 0.075),
          recommendation: isWaterRecommended ? "Waterway" : "Road",
          verdictReason: isWaterRecommended ? "Waterway offers superior cost savings and lower carbon emissions for this corridor." : "Direct road provides faster delivery with no transshipment overhead for this load."
        };
      }
    }
    const cleanedText = replyText.replace(/```(?:json)?\s*\{[\s\S]*?"pickup"[\s\S]*?\}\s*```/gi, "").trim();
    return res.json({
      text: cleanedText || replyText,
      rawText: replyText,
      routeData,
      model: MODEL_NAME
    });
  } catch (error) {
    console.error("[Gemini Chat Handler Error]", error);
    return res.status(500).json({
      error: "Internal server error processing dispatch chat",
      message: error?.message
    });
  }
}

// server/_core/index.ts
async function startServer() {
  const app = express2();
  const server = createServer(app);
  app.use(express2.json({ limit: "50mb" }));
  app.use(express2.urlencoded({ limit: "50mb", extended: true }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.post("/api/chat", handleGeminiChat);
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerOAuthRoutes(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext
    })
  );
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", (error) => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}
startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});
