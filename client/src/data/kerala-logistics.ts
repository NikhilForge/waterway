/** Kerala Waterway Logistics — static reference data.
 *  All coordinates are WGS-84 (lat, lng).
 *  Waterway network is based on NW-3 (Kottapuram–Kollam) and major backwater canals.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export type KeralaCity = {
  name: string;
  aliases: string[];
  lat: number;
  lng: number;
  district: string;
};

export type KeralaPort = {
  id: string;
  name: string;
  code: string;
  lat: number;
  lng: number;
  city: string;
  district: string;
  /** Port IDs directly reachable by waterway from this port */
  connectedPorts: string[];
  /** Waterway distance in km to each connected port */
  waterwayDistanceKm: Record<string, number>;
  maxCapacityTonnes: number;
  facilities: string[];
};

export type LogisticsTruck = {
  id: string;
  registration: string;
  type: "Light" | "Medium" | "Heavy";
  capacityTonnes: number;
  currentCity: string;
  currentLat: number;
  currentLng: number;
  status: "Available" | "In transit" | "Unavailable";
  /** Trucks can operate within this radius from their current location */
  operatingRadiusKm: number;
  /** ₹ per km */
  pricePerKm: number;
  operator: string;
  availableFrom: string;
};

export type FleetBoat = {
  code: string;
  name: string;
  capacityTonnes: number;
  currentLoadTonnes: number;
  status: "Available" | "In transit" | "Unavailable";
  currentPortId: string;
  /** All port IDs this boat can operate between */
  operatingPorts: string[];
  /** ₹ per tonne */
  pricePerTonne: number;
  operator: string;
  eta: string;
};

// ─── Cities ──────────────────────────────────────────────────────────────────

export const KERALA_CITIES: KeralaCity[] = [
  { name: "Kochi",              aliases: ["cochin", "ernakulam city"],                  lat: 9.9312,  lng: 76.2673, district: "Ernakulam" },
  { name: "Alappuzha",          aliases: ["alleppey", "alapuzha"],                      lat: 9.4981,  lng: 76.3388, district: "Alappuzha" },
  { name: "Kollam",             aliases: ["quilon"],                                     lat: 8.8932,  lng: 76.6141, district: "Kollam" },
  { name: "Kottayam",           aliases: ["kottayam city"],                             lat: 9.5916,  lng: 76.5222, district: "Kottayam" },
  { name: "Thiruvananthapuram", aliases: ["trivandrum", "tvm"],                         lat: 8.5241,  lng: 76.9366, district: "Thiruvananthapuram" },
  { name: "Thrissur",           aliases: ["trichur", "thrissur city"],                  lat: 10.5276, lng: 76.2144, district: "Thrissur" },
  { name: "Palakkad",           aliases: ["palghat"],                                   lat: 10.7867, lng: 76.6548, district: "Palakkad" },
  { name: "Malappuram",         aliases: ["malapuram"],                                 lat: 11.0732, lng: 76.0740, district: "Malappuram" },
  { name: "Kozhikode",          aliases: ["calicut"],                                   lat: 11.2588, lng: 75.7804, district: "Kozhikode" },
  { name: "Kannur",             aliases: ["cannanore"],                                 lat: 11.8745, lng: 75.3704, district: "Kannur" },
  { name: "Ernakulam",          aliases: ["ernakulam city", "ernakulum"],               lat: 9.9816,  lng: 76.2999, district: "Ernakulam" },
  { name: "Idukki",             aliases: ["iduki"],                                     lat: 9.9149,  lng: 77.1001, district: "Idukki" },
  { name: "Pathanamthitta",     aliases: ["pathanamthitha", "pata"],                   lat: 9.2648,  lng: 76.7870, district: "Pathanamthitta" },
  { name: "Changanacherry",     aliases: ["changanacheri"],                             lat: 9.4480,  lng: 76.5419, district: "Kottayam" },
  { name: "Kayamkulam",         aliases: ["kayamkulam city"],                           lat: 9.1784,  lng: 76.5028, district: "Alappuzha" },
  { name: "Cherthala",          aliases: ["sherthala"],                                 lat: 9.6831,  lng: 76.3397, district: "Alappuzha" },
  { name: "Vaikom",             aliases: ["vaikam"],                                    lat: 9.7500,  lng: 76.3833, district: "Kottayam" },
  { name: "Thiruvalla",         aliases: ["thiruvalla town"],                           lat: 9.3831,  lng: 76.5744, district: "Pathanamthitta" },
  { name: "Haripad",            aliases: [],                                             lat: 9.2357,  lng: 76.4718, district: "Alappuzha" },
  { name: "Varkala",            aliases: [],                                             lat: 8.7379,  lng: 76.7163, district: "Thiruvananthapuram" },
  { name: "Attingal",           aliases: [],                                             lat: 8.6972,  lng: 76.8154, district: "Thiruvananthapuram" },
  { name: "Neyyattinkara",      aliases: ["neyyatinkara"],                              lat: 8.4020,  lng: 77.0864, district: "Thiruvananthapuram" },
  { name: "Punalur",            aliases: [],                                             lat: 9.0112,  lng: 76.9279, district: "Kollam" },
  { name: "Thodupuzha",         aliases: ["thodupuza"],                                 lat: 9.8978,  lng: 76.7188, district: "Idukki" },
  { name: "Pala",               aliases: ["pala town"],                                 lat: 9.7005,  lng: 76.6898, district: "Kottayam" },
  { name: "Muvattupuzha",       aliases: ["muvattupuza", "muvattipuzha"],              lat: 9.9897,  lng: 76.5753, district: "Ernakulam" },
  { name: "Perumbavoor",        aliases: [],                                             lat: 10.1097, lng: 76.4773, district: "Ernakulam" },
  { name: "Aluva",              aliases: ["alwaye"],                                    lat: 10.1061, lng: 76.3574, district: "Ernakulam" },
  { name: "Angamaly",           aliases: [],                                             lat: 10.1966, lng: 76.3850, district: "Ernakulam" },
  { name: "Irinjalakuda",       aliases: [],                                             lat: 10.3444, lng: 76.2166, district: "Thrissur" },
  { name: "Chalakudy",          aliases: ["chalakudi"],                                 lat: 10.3037, lng: 76.3326, district: "Thrissur" },
  { name: "Guruvayur",          aliases: [],                                             lat: 10.5944, lng: 76.0464, district: "Thrissur" },
  { name: "Ottapalam",          aliases: [],                                             lat: 10.7697, lng: 76.3788, district: "Palakkad" },
  { name: "Shornur",            aliases: ["shoranur"],                                  lat: 10.7628, lng: 76.2804, district: "Palakkad" },
  { name: "Tirur",              aliases: [],                                             lat: 10.9110, lng: 75.9225, district: "Malappuram" },
  { name: "Manjeri",            aliases: [],                                             lat: 11.1215, lng: 76.1190, district: "Malappuram" },
  { name: "Kalpetta",           aliases: [],                                             lat: 11.6094, lng: 76.0826, district: "Wayanad" },
  { name: "Thalassery",         aliases: ["tellicherry"],                               lat: 11.7499, lng: 75.4930, district: "Kannur" },
  { name: "Kasaragod",          aliases: ["kasargod"],                                  lat: 12.4996, lng: 74.9869, district: "Kasaragod" },
  { name: "Nilambur",           aliases: [],                                             lat: 11.2753, lng: 76.2184, district: "Malappuram" },
];

// ─── Ports ───────────────────────────────────────────────────────────────────

export const KERALA_PORTS: KeralaPort[] = [
  {
    id: "KOC",
    name: "Kochi Waterway Terminal",
    code: "KOC",
    lat: 9.9312, lng: 76.2673,
    city: "Kochi", district: "Ernakulam",
    connectedPorts: ["ALP", "CHR"],
    waterwayDistanceKm: { ALP: 73, CHR: 38 },
    maxCapacityTonnes: 600,
    facilities: ["Bulk cargo", "Containers", "Cold storage", "Crane"],
  },
  {
    id: "ALP",
    name: "Alappuzha Boat Terminal",
    code: "ALP",
    lat: 9.4981, lng: 76.3388,
    city: "Alappuzha", district: "Alappuzha",
    connectedPorts: ["KOC", "KLM", "KTM", "CHN", "CHR", "KYM"],
    waterwayDistanceKm: { KOC: 73, KLM: 85, KTM: 42, CHN: 35, CHR: 35, KYM: 55 },
    maxCapacityTonnes: 450,
    facilities: ["Bulk cargo", "Grain", "Timber", "Crane"],
  },
  {
    id: "KLM",
    name: "Kollam Inland Port",
    code: "KLM",
    lat: 8.8932, lng: 76.6141,
    city: "Kollam", district: "Kollam",
    connectedPorts: ["ALP", "KYM"],
    waterwayDistanceKm: { ALP: 85, KYM: 44 },
    maxCapacityTonnes: 380,
    facilities: ["Bulk cargo", "Timber", "Fishing cargo"],
  },
  {
    id: "KTM",
    name: "Kottayam River Wharf",
    code: "KTM",
    lat: 9.5916, lng: 76.5222,
    city: "Kottayam", district: "Kottayam",
    connectedPorts: ["ALP", "VAI", "CHN"],
    waterwayDistanceKm: { ALP: 42, VAI: 18, CHN: 22 },
    maxCapacityTonnes: 280,
    facilities: ["Bulk cargo", "Grain"],
  },
  {
    id: "CHN",
    name: "Changanacherry Jetty",
    code: "CHN",
    lat: 9.4480, lng: 76.5419,
    city: "Changanacherry", district: "Kottayam",
    connectedPorts: ["ALP", "KTM"],
    waterwayDistanceKm: { ALP: 35, KTM: 22 },
    maxCapacityTonnes: 200,
    facilities: ["Bulk cargo"],
  },
  {
    id: "CHR",
    name: "Cherthala Terminus",
    code: "CHR",
    lat: 9.6831, lng: 76.3397,
    city: "Cherthala", district: "Alappuzha",
    connectedPorts: ["KOC", "ALP"],
    waterwayDistanceKm: { KOC: 38, ALP: 35 },
    maxCapacityTonnes: 220,
    facilities: ["Bulk cargo", "Grain"],
  },
  {
    id: "VAI",
    name: "Vaikom Terminal",
    code: "VAI",
    lat: 9.7500, lng: 76.3833,
    city: "Vaikom", district: "Kottayam",
    connectedPorts: ["KTM", "CHR", "ALP"],
    waterwayDistanceKm: { KTM: 18, CHR: 28, ALP: 48 },
    maxCapacityTonnes: 160,
    facilities: ["Bulk cargo"],
  },
  {
    id: "KYM",
    name: "Kayamkulam Wharf",
    code: "KYM",
    lat: 9.1784, lng: 76.5028,
    city: "Kayamkulam", district: "Alappuzha",
    connectedPorts: ["KLM", "ALP"],
    waterwayDistanceKm: { KLM: 44, ALP: 55 },
    maxCapacityTonnes: 180,
    facilities: ["Bulk cargo", "Fishing cargo"],
  },
];

// ─── Truck Fleet ─────────────────────────────────────────────────────────────

export const LOGISTICS_TRUCKS: LogisticsTruck[] = [
  { id: "TK-001", registration: "KL-07-AB-1234", type: "Heavy",  capacityTonnes: 250, currentCity: "Kochi",            currentLat: 9.9312,  currentLng: 76.2673, status: "Available",  operatingRadiusKm: 180, pricePerKm: 45, operator: "Kerala Road Carriers",  availableFrom: "Now" },
  { id: "TK-002", registration: "KL-07-CD-5678", type: "Heavy",  capacityTonnes: 200, currentCity: "Kochi",            currentLat: 9.9312,  currentLng: 76.2673, status: "Available",  operatingRadiusKm: 150, pricePerKm: 42, operator: "Kerala Road Carriers",  availableFrom: "Now" },
  { id: "TK-003", registration: "KL-04-EF-9012", type: "Medium", capacityTonnes: 100, currentCity: "Thrissur",         currentLat: 10.5276, currentLng: 76.2144, status: "Available",  operatingRadiusKm: 140, pricePerKm: 35, operator: "Malabar Freight",       availableFrom: "Now" },
  { id: "TK-004", registration: "KL-04-GH-3456", type: "Heavy",  capacityTonnes: 300, currentCity: "Thrissur",         currentLat: 10.5276, currentLng: 76.2144, status: "In transit", operatingRadiusKm: 180, pricePerKm: 48, operator: "Malabar Freight",       availableFrom: "14 Oct · 08:00" },
  { id: "TK-005", registration: "KL-02-IJ-7890", type: "Heavy",  capacityTonnes: 220, currentCity: "Alappuzha",        currentLat: 9.4981,  currentLng: 76.3388, status: "Available",  operatingRadiusKm: 120, pricePerKm: 43, operator: "Backwater Logistics",   availableFrom: "Now" },
  { id: "TK-006", registration: "KL-02-KL-2345", type: "Medium", capacityTonnes: 120, currentCity: "Alappuzha",        currentLat: 9.4981,  currentLng: 76.3388, status: "Available",  operatingRadiusKm: 100, pricePerKm: 36, operator: "Backwater Logistics",   availableFrom: "Now" },
  { id: "TK-007", registration: "KL-11-MN-6789", type: "Heavy",  capacityTonnes: 280, currentCity: "Kollam",           currentLat: 8.8932,  currentLng: 76.6141, status: "Available",  operatingRadiusKm: 160, pricePerKm: 44, operator: "Southern Carriers",     availableFrom: "Now" },
  { id: "TK-008", registration: "KL-11-OP-0123", type: "Light",  capacityTonnes: 60,  currentCity: "Kollam",           currentLat: 8.8932,  currentLng: 76.6141, status: "Available",  operatingRadiusKm: 80,  pricePerKm: 30, operator: "Southern Carriers",     availableFrom: "Now" },
  { id: "TK-009", registration: "KL-05-QR-4567", type: "Heavy",  capacityTonnes: 260, currentCity: "Kottayam",         currentLat: 9.5916,  currentLng: 76.5222, status: "Available",  operatingRadiusKm: 130, pricePerKm: 40, operator: "Midland Transport",     availableFrom: "Now" },
  { id: "TK-010", registration: "KL-09-ST-8901", type: "Heavy",  capacityTonnes: 300, currentCity: "Kozhikode",        currentLat: 11.2588, currentLng: 75.7804, status: "Available",  operatingRadiusKm: 250, pricePerKm: 50, operator: "North Kerala Freight",  availableFrom: "Now" },
  { id: "TK-011", registration: "KL-01-UV-2345", type: "Heavy",  capacityTonnes: 240, currentCity: "Thiruvananthapuram", currentLat: 8.5241, currentLng: 76.9366, status: "Available", operatingRadiusKm: 180, pricePerKm: 46, operator: "Capital Carriers",     availableFrom: "Now" },
  { id: "TK-012", registration: "KL-01-WX-6789", type: "Medium", capacityTonnes: 140, currentCity: "Thiruvananthapuram", currentLat: 8.5241, currentLng: 76.9366, status: "In transit", operatingRadiusKm: 110, pricePerKm: 38, operator: "Capital Carriers",    availableFrom: "13 Oct · 14:00" },
  { id: "TK-013", registration: "KL-03-YZ-5432", type: "Heavy",  capacityTonnes: 320, currentCity: "Changanacherry",   currentLat: 9.4480,  currentLng: 76.5419, status: "Available",  operatingRadiusKm: 140, pricePerKm: 41, operator: "Midland Transport",     availableFrom: "Now" },
  { id: "TK-014", registration: "KL-06-AA-9876", type: "Medium", capacityTonnes: 130, currentCity: "Cherthala",        currentLat: 9.6831,  currentLng: 76.3397, status: "Available",  operatingRadiusKm: 100, pricePerKm: 34, operator: "Coastal Logistics",    availableFrom: "Now" },
  { id: "TK-015", registration: "KL-12-BB-1357", type: "Heavy",  capacityTonnes: 350, currentCity: "Palakkad",         currentLat: 10.7867, currentLng: 76.6548, status: "Available",  operatingRadiusKm: 220, pricePerKm: 47, operator: "Malabar Freight",       availableFrom: "Now" },
  { id: "TK-016", registration: "KL-08-CC-2468", type: "Medium", capacityTonnes: 110, currentCity: "Kayamkulam",       currentLat: 9.1784,  currentLng: 76.5028, status: "Available",  operatingRadiusKm: 90,  pricePerKm: 33, operator: "Southern Carriers",     availableFrom: "Now" },
  { id: "TK-017", registration: "KL-10-DD-3579", type: "Heavy",  capacityTonnes: 290, currentCity: "Pathanamthitta",   currentLat: 9.2648,  currentLng: 76.7870, status: "Available",  operatingRadiusKm: 140, pricePerKm: 43, operator: "Capital Carriers",     availableFrom: "Now" },
  { id: "TK-018", registration: "KL-14-EE-4680", type: "Light",  capacityTonnes: 75,  currentCity: "Vaikom",           currentLat: 9.7500,  currentLng: 76.3833, status: "Available",  operatingRadiusKm: 70,  pricePerKm: 28, operator: "Backwater Logistics",   availableFrom: "Now" },
];

// ─── Boat Fleet ───────────────────────────────────────────────────────────────

export const FLEET_BOATS: FleetBoat[] = [
  { code: "B-104", name: "River Fern",       capacityTonnes: 420, currentLoadTonnes: 336, status: "In transit", currentPortId: "KOC", operatingPorts: ["KOC", "ALP", "CHR"],              pricePerTonne: 185, operator: "Blue Current Logistics", eta: "12 Oct · 18:00" },
  { code: "B-087", name: "Backwater Star",   capacityTonnes: 260, currentLoadTonnes: 182, status: "Available",  currentPortId: "KLM", operatingPorts: ["KLM", "ALP", "KYM"],              pricePerTonne: 162, operator: "Delta Freight Co.",      eta: "Ready now" },
  { code: "B-119", name: "Matsya 4",         capacityTonnes: 520, currentLoadTonnes: 468, status: "In transit", currentPortId: "ALP", operatingPorts: ["ALP", "KLM", "KOC", "KYM"],       pricePerTonne: 178, operator: "Blue Current Logistics", eta: "13 Oct · 09:30" },
  { code: "B-061", name: "Cochin Belle",     capacityTonnes: 180, currentLoadTonnes: 0,   status: "Available",  currentPortId: "KOC", operatingPorts: ["KOC", "KTM", "VAI", "ALP", "CHR"], pricePerTonne: 145, operator: "HarborLink",            eta: "Ready now" },
  { code: "B-033", name: "Kuttanad Queen",   capacityTonnes: 340, currentLoadTonnes: 120, status: "Available",  currentPortId: "ALP", operatingPorts: ["ALP", "KTM", "CHN", "KYM", "KLM"], pricePerTonne: 155, operator: "Delta Freight Co.",     eta: "Ready now" },
  { code: "B-072", name: "Periyar Star",     capacityTonnes: 280, currentLoadTonnes: 0,   status: "Available",  currentPortId: "CHR", operatingPorts: ["CHR", "KOC", "ALP"],              pricePerTonne: 168, operator: "HarborLink",            eta: "Ready now" },
  { code: "B-091", name: "Pamba River",      capacityTonnes: 200, currentLoadTonnes: 80,  status: "Available",  currentPortId: "KTM", operatingPorts: ["KTM", "ALP", "CHN", "VAI"],       pricePerTonne: 140, operator: "Midland Marine",        eta: "Ready now" },
  { code: "B-055", name: "Ashtamudi",        capacityTonnes: 380, currentLoadTonnes: 190, status: "Available",  currentPortId: "KLM", operatingPorts: ["KLM", "KYM", "ALP"],              pricePerTonne: 172, operator: "Southern Waterways",    eta: "Ready now" },
  { code: "B-048", name: "Vembanad Pride",   capacityTonnes: 460, currentLoadTonnes: 0,   status: "Available",  currentPortId: "KOC", operatingPorts: ["KOC", "ALP", "CHR", "VAI"],       pricePerTonne: 190, operator: "Blue Current Logistics", eta: "Ready now" },
  { code: "B-022", name: "Canal Express",    capacityTonnes: 150, currentLoadTonnes: 60,  status: "Available",  currentPortId: "CHN", operatingPorts: ["CHN", "ALP", "KTM"],              pricePerTonne: 135, operator: "Midland Marine",        eta: "Ready now" },
];

// ─── Mathematical & Routing Helpers ──────────────────────────────────────────

/** Calculate great-circle distance between two GPS coordinates in kilometers */
export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/** Find a location (city or port) by name or partial match */
export function findLocationCoords(locationName: string): { name: string; lat: number; lng: number; isPort: boolean; district: string } {
  const normalized = locationName.trim().toLowerCase();

  // 1. Check ports first
  const portMatch = KERALA_PORTS.find(
    (p) =>
      p.id.toLowerCase() === normalized ||
      p.code.toLowerCase() === normalized ||
      p.name.toLowerCase().includes(normalized) ||
      p.city.toLowerCase() === normalized
  );
  if (portMatch) {
    return { name: portMatch.city, lat: portMatch.lat, lng: portMatch.lng, isPort: true, district: portMatch.district };
  }

  // 2. Check cities
  const cityMatch = KERALA_CITIES.find(
    (c) =>
      c.name.toLowerCase() === normalized ||
      c.aliases.some((a) => a.toLowerCase() === normalized || normalized.includes(a.toLowerCase()))
  );
  if (cityMatch) {
    const isAlsoPort = KERALA_PORTS.some((p) => p.city.toLowerCase() === cityMatch.name.toLowerCase());
    return { name: cityMatch.name, lat: cityMatch.lat, lng: cityMatch.lng, isPort: isAlsoPort, district: cityMatch.district };
  }

  // 3. Fallback default
  return { name: locationName, lat: 9.9312, lng: 76.2673, isPort: false, district: "Ernakulam" };
}

/** Find the nearest Waterway Port to any given latitude & longitude */
export function findNearestPort(lat: number, lng: number): KeralaPort {
  let closestPort = KERALA_PORTS[0];
  let minDistance = Infinity;

  for (const port of KERALA_PORTS) {
    const dist = haversineDistanceKm(lat, lng, port.lat, port.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closestPort = port;
    }
  }

  return closestPort;
}

/** Find the best available truck for a city & required cargo capacity */
export function assignBestTruck(city: string, weightTonnes: number): LogisticsTruck {
  const locCoords = findLocationCoords(city);

  // Score available trucks based on distance to pickup point and capacity
  const sorted = [...LOGISTICS_TRUCKS].sort((a, b) => {
    const distA = haversineDistanceKm(a.currentLat, a.currentLng, locCoords.lat, locCoords.lng);
    const distB = haversineDistanceKm(b.currentLat, b.currentLng, locCoords.lat, locCoords.lng);
    const capFitA = a.capacityTonnes >= weightTonnes ? 0 : 1000;
    const capFitB = b.capacityTonnes >= weightTonnes ? 0 : 1000;
    return distA + capFitA - (distB + capFitB);
  });

  return sorted[0] || LOGISTICS_TRUCKS[0];
}

/** Find the best boat operating between two ports */
export function assignBestBoat(originPortId: string, destPortId: string, weightTonnes: number): FleetBoat {
  const matching = FLEET_BOATS.filter((b) => {
    const hasOrigin = b.operatingPorts.includes(originPortId) || b.currentPortId === originPortId;
    const hasDest = b.operatingPorts.includes(destPortId);
    return (hasOrigin || hasDest) && b.capacityTonnes >= weightTonnes * 0.7;
  });

  if (matching.length > 0) {
    return matching[0];
  }

  return FLEET_BOATS[0];
}

// ─── Multimodal Route Interface ──────────────────────────────────────────────

export type RouteLeg = {
  type: "truck" | "boat";
  name: string;
  fromName: string;
  toName: string;
  fromCoords: { lat: number; lng: number };
  toCoords: { lat: number; lng: number };
  distanceKm: number;
  durationHours: number;
  cost: number;
  co2Kg: number;
  assignedVehicle: {
    code: string;
    name: string;
    type: string;
    operator: string;
    capacityTonnes: number;
    priceRate: string;
  };
};

export type MultimodalRouteResult = {
  origin: { name: string; lat: number; lng: number; isPort: boolean; district: string };
  destination: { name: string; lat: number; lng: number; isPort: boolean; district: string };
  originPort: KeralaPort;
  destPort: KeralaPort;
  hasFirstMileTruck: boolean;
  hasLastMileTruck: boolean;
  leg1Truck: RouteLeg | null;
  leg2Boat: RouteLeg;
  leg3Truck: RouteLeg | null;
  totalMultimodalDistanceKm: number;
  totalMultimodalDurationHours: number;
  totalMultimodalCost: number;
  totalMultimodalCo2Kg: number;
  directRoad: {
    distanceKm: number;
    durationHours: number;
    cost: number;
    co2Kg: number;
    assignedTruck: LogisticsTruck;
  };
  savings: {
    costSaved: number;
    costSavedPercent: number;
    co2SavedKg: number;
    co2SavedPercent: number;
  };
  routeDescription: string;
};

/** Compute complete multimodal route: First-Mile Truck + Main-Haul Waterway + Last-Mile Truck */
export function computeMultimodalRoute(
  originInput: string,
  destinationInput: string,
  weightTonnes: number
): MultimodalRouteResult {
  const origin = findLocationCoords(originInput);
  const destination = findLocationCoords(destinationInput);

  // 1. Determine optimal ports
  let originPort = findNearestPort(origin.lat, origin.lng);
  let destPort = findNearestPort(destination.lat, destination.lng);

  // If both nearest ports are identical (e.g. within same metro area), differentiate them
  if (originPort.id === destPort.id) {
    if (destPort.id === "KOC") {
      destPort = KERALA_PORTS.find((p) => p.id === "ALP") || KERALA_PORTS[1];
    } else {
      originPort = KERALA_PORTS.find((p) => p.id === "KOC") || KERALA_PORTS[0];
    }
  }

  // 2. First-Mile Truck Leg
  const originToPortDirectDist = haversineDistanceKm(origin.lat, origin.lng, originPort.lat, originPort.lng);
  const isOriginAtPort = originToPortDirectDist < 6;
  const leg1RoadKm = isOriginAtPort ? 0 : Math.round(originToPortDirectDist * 1.32);
  const firstMileTruck = assignBestTruck(origin.name, weightTonnes);
  const leg1Cost = isOriginAtPort ? 0 : Math.round(leg1RoadKm * weightTonnes * 4.6);
  const leg1Co2 = isOriginAtPort ? 0 : Math.round(leg1RoadKm * weightTonnes * 0.105);
  const leg1Hours = isOriginAtPort ? 0.3 : Math.round((leg1RoadKm / 38 + 0.5) * 10) / 10;

  const leg1Truck: RouteLeg | null = isOriginAtPort
    ? null
    : {
        type: "truck",
        name: "First-Mile Road Haulage",
        fromName: origin.name,
        toName: originPort.name,
        fromCoords: { lat: origin.lat, lng: origin.lng },
        toCoords: { lat: originPort.lat, lng: originPort.lng },
        distanceKm: leg1RoadKm,
        durationHours: leg1Hours,
        cost: leg1Cost,
        co2Kg: leg1Co2,
        assignedVehicle: {
          code: firstMileTruck.id,
          name: `${firstMileTruck.registration} (${firstMileTruck.type} Truck)`,
          type: "Highway Road Truck",
          operator: firstMileTruck.operator,
          capacityTonnes: firstMileTruck.capacityTonnes,
          priceRate: `₹${firstMileTruck.pricePerKm}/km`,
        },
      };

  // 3. Main-Haul Waterway Leg
  const assignedBoat = assignBestBoat(originPort.id, destPort.id, weightTonnes);
  // Waterway distance lookup or estimate based on canal alignment
  let waterKm = originPort.waterwayDistanceKm[destPort.id];
  if (!waterKm) {
    const portDirectKm = haversineDistanceKm(originPort.lat, originPort.lng, destPort.lat, destPort.lng);
    waterKm = Math.round(portDirectKm * 1.18);
  }
  const leg2Cost = Math.round(waterKm * weightTonnes * 2.85 + 2400); // 2400 terminal crane fee
  const leg2Co2 = Math.round(waterKm * weightTonnes * 0.032);
  const leg2Hours = Math.round((waterKm / 19 + 1.2) * 10) / 10; // 19 km/h barge + lock clearing

  const leg2Boat: RouteLeg = {
    type: "boat",
    name: "NW-3 Main-Haul Inland Waterway",
    fromName: originPort.name,
    toName: destPort.name,
    fromCoords: { lat: originPort.lat, lng: originPort.lng },
    toCoords: { lat: destPort.lat, lng: destPort.lng },
    distanceKm: waterKm,
    durationHours: leg2Hours,
    cost: leg2Cost,
    co2Kg: leg2Co2,
    assignedVehicle: {
      code: assignedBoat.code,
      name: `${assignedBoat.name} (${assignedBoat.capacityTonnes}T Barge)`,
      type: "Inland Cargo Vessel",
      operator: assignedBoat.operator,
      capacityTonnes: assignedBoat.capacityTonnes,
      priceRate: `₹${assignedBoat.pricePerTonne}/tonne`,
    },
  };

  // 4. Last-Mile Truck Leg
  const portToDestDirectDist = haversineDistanceKm(destPort.lat, destPort.lng, destination.lat, destination.lng);
  const isDestAtPort = portToDestDirectDist < 6;
  const leg3RoadKm = isDestAtPort ? 0 : Math.round(portToDestDirectDist * 1.32);
  const lastMileTruck = assignBestTruck(destPort.city, weightTonnes);
  const leg3Cost = isDestAtPort ? 0 : Math.round(leg3RoadKm * weightTonnes * 4.6);
  const leg3Co2 = isDestAtPort ? 0 : Math.round(leg3RoadKm * weightTonnes * 0.105);
  const leg3Hours = isDestAtPort ? 0.3 : Math.round((leg3RoadKm / 38 + 0.5) * 10) / 10;

  const leg3Truck: RouteLeg | null = isDestAtPort
    ? null
    : {
        type: "truck",
        name: "Last-Mile Delivery Road Haulage",
        fromName: destPort.name,
        toName: destination.name,
        fromCoords: { lat: destPort.lat, lng: destPort.lng },
        toCoords: { lat: destination.lat, lng: destination.lng },
        distanceKm: leg3RoadKm,
        durationHours: leg3Hours,
        cost: leg3Cost,
        co2Kg: leg3Co2,
        assignedVehicle: {
          code: lastMileTruck.id,
          name: `${lastMileTruck.registration} (${lastMileTruck.type} Truck)`,
          type: "Delivery Road Truck",
          operator: lastMileTruck.operator,
          capacityTonnes: lastMileTruck.capacityTonnes,
          priceRate: `₹${lastMileTruck.pricePerKm}/km`,
        },
      };

  // 5. Total Multimodal Summaries
  const totalMultimodalDistanceKm = leg1RoadKm + waterKm + leg3RoadKm;
  const totalMultimodalDurationHours = Math.round((leg1Hours + leg2Hours + leg3Hours) * 10) / 10;
  const totalMultimodalCost = leg1Cost + leg2Cost + leg3Cost;
  const totalMultimodalCo2Kg = leg1Co2 + leg2Co2 + leg3Co2;

  // 6. Direct All-Road Truck Baseline
  const directGeodesicKm = haversineDistanceKm(origin.lat, origin.lng, destination.lat, destination.lng);
  const directRoadKm = Math.max(45, Math.round(directGeodesicKm * 1.42)); // NH winding & city bypasses
  const directRoadTruck = assignBestTruck(origin.name, weightTonnes);
  const directRoadCost = Math.round(directRoadKm * weightTonnes * 5.85); // Pure road rate in Kerala
  const directRoadCo2Kg = Math.round(directRoadKm * weightTonnes * 0.105);
  const directRoadHours = Math.round((directRoadKm / 42 + 1.0) * 10) / 10;

  // 7. Savings calculation
  const costSaved = Math.max(0, directRoadCost - totalMultimodalCost);
  const costSavedPercent = Math.min(65, Math.max(12, Math.round((costSaved / directRoadCost) * 100)));
  const co2SavedKg = Math.max(0, directRoadCo2Kg - totalMultimodalCo2Kg);
  const co2SavedPercent = Math.min(78, Math.max(25, Math.round((co2SavedKg / directRoadCo2Kg) * 100)));

  // Description
  const steps: string[] = [];
  if (leg1Truck) steps.push(`🚛 Truck from ${origin.name} (${leg1RoadKm} km)`);
  steps.push(`🚢 Barge from ${originPort.name} to ${destPort.name} (${waterKm} km via NW-3)`);
  if (leg3Truck) steps.push(`🚛 Truck from ${destPort.name} to ${destination.name} (${leg3RoadKm} km)`);

  return {
    origin,
    destination,
    originPort,
    destPort,
    hasFirstMileTruck: !isOriginAtPort,
    hasLastMileTruck: !isDestAtPort,
    leg1Truck,
    leg2Boat,
    leg3Truck,
    totalMultimodalDistanceKm,
    totalMultimodalDurationHours,
    totalMultimodalCost,
    totalMultimodalCo2Kg,
    directRoad: {
      distanceKm: directRoadKm,
      durationHours: directRoadHours,
      cost: directRoadCost,
      co2Kg: directRoadCo2Kg,
      assignedTruck: directRoadTruck,
    },
    savings: {
      costSaved,
      costSavedPercent,
      co2SavedKg,
      co2SavedPercent,
    },
    routeDescription: steps.join(" ➔ "),
  };
}

