import React, { useState, useMemo } from "react";
import {
  Truck,
  Ship,
  Anchor,
  Navigation,
  Compass,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Leaf,
  Clock,
  DollarSign,
  AlertCircle,
  MapPin,
  ChevronRight,
  Info,
} from "lucide-react";
import {
  KERALA_CITIES,
  KERALA_PORTS,
  MultimodalRouteResult,
  haversineDistanceKm,
} from "@/data/kerala-logistics";

// Kerala coordinate boundaries for SVG projection
// South (Trivandrum) ~ 8.3N, North (Kasaragod) ~ 12.5N
// West (Coast) ~ 74.9E, East (High Ranges) ~ 77.4E
const MAP_BOUNDS = {
  minLat: 8.25,
  maxLat: 12.6,
  minLng: 74.8,
  maxLng: 77.45,
};

const SVG_WIDTH = 560;
const SVG_HEIGHT = 720;

// Transform GPS (lat, lng) to SVG (x, y) with Kerala projection
export function projectGeoToSvg(lat: number, lng: number): { x: number; y: number } {
  const normX = (lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng);
  // Latitude goes down as Y goes up
  const normY = (MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat);

  // Apply slight perspective skew to match Kerala's diagonal spine (NNW to SSE)
  const x = Math.round(normX * (SVG_WIDTH - 80) + 40);
  const y = Math.round(normY * (SVG_HEIGHT - 60) + 30);
  return { x, y };
}

interface MultimodalRouteMapProps {
  route: MultimodalRouteResult;
  pickupLocation: string;
  destinationLocation: string;
}

export function MultimodalRouteMap({
  route,
  pickupLocation,
  destinationLocation,
}: MultimodalRouteMapProps) {
  const [viewMode, setViewMode] = useState<"multimodal" | "road" | "both">("both");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedNode, setSelectedNode] = useState<{
    name: string;
    type: "port" | "city";
    lat: number;
    lng: number;
    details?: string;
  } | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  // Projected coordinates for route legs
  const coords = useMemo(() => {
    const origin = projectGeoToSvg(route.origin.lat, route.origin.lng);
    const dest = projectGeoToSvg(route.destination.lat, route.destination.lng);
    const originPort = projectGeoToSvg(route.originPort.lat, route.originPort.lng);
    const destPort = projectGeoToSvg(route.destPort.lat, route.destPort.lng);

    return { origin, dest, originPort, destPort };
  }, [route]);

  // Projected coordinates for all ports
  const projectedPorts = useMemo(() => {
    return KERALA_PORTS.map((p) => ({
      ...p,
      ...projectGeoToSvg(p.lat, p.lng),
    }));
  }, []);

  // Projected coordinates for key cities
  const projectedCities = useMemo(() => {
    return KERALA_CITIES.map((c) => ({
      ...c,
      ...projectGeoToSvg(c.lat, c.lng),
    }));
  }, []);

  // Waterway Canal Path (NW-3 corridor through ports)
  const canalPathD = useMemo(() => {
    // Generate curved path connecting origin port to destination port
    const { originPort: p1, destPort: p2 } = coords;
    const midX = (p1.x + p2.x) / 2 + (p1.x < p2.x ? -15 : 15);
    const midY = (p1.y + p2.y) / 2;
    return `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;
  }, [coords]);

  // Leg 1 Road Path (Truck from Origin to Origin Port)
  const leg1RoadPathD = useMemo(() => {
    if (!route.hasFirstMileTruck) return "";
    const { origin: p1, originPort: p2 } = coords;
    // Highway arc with slight dogleg to simulate road curvature
    const midX = (p1.x + p2.x) / 2 + 12;
    const midY = (p1.y + p2.y) / 2 - 8;
    return `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;
  }, [coords, route.hasFirstMileTruck]);

  // Leg 3 Road Path (Truck from Dest Port to Final Destination)
  const leg3RoadPathD = useMemo(() => {
    if (!route.hasLastMileTruck) return "";
    const { destPort: p1, dest: p2 } = coords;
    const midX = (p1.x + p2.x) / 2 + 10;
    const midY = (p1.y + p2.y) / 2 + 6;
    return `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;
  }, [coords, route.hasLastMileTruck]);

  // Direct Road Path (All-Road Baseline: Origin to Destination directly)
  const directRoadPathD = useMemo(() => {
    const { origin: p1, dest: p2 } = coords;
    // Road curves through inland terrain and bypasses
    const midX = (p1.x + p2.x) / 2 + 35;
    const midY = (p1.y + p2.y) / 2;
    return `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;
  }, [coords]);

  return (
    <div className="multimodal-map-card">
      {/* Top Map Toolbar & Status Bar */}
      <div className="map-toolbar">
        <div className="map-title-group">
          <div className="map-badge-live">
            <span className="pulse-dot"></span> LIVE ROUTE ENGINE
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "#163435" }}>
              Kerala Multimodal Transport Network
            </h3>
            <span style={{ fontSize: "11px", color: "#618b82" }}>
              Truck First-Mile ➔ NW-3 Waterway Barge ➔ Truck Delivery
            </span>
          </div>
        </div>

        {/* View mode toggle */}
        <div className="map-controls-group">
          <div className="view-mode-pills">
            <button
              type="button"
              className={`pill-btn ${viewMode === "both" ? "active" : ""}`}
              onClick={() => setViewMode("both")}
              title="Compare Waterway+Truck vs Direct All-Road"
            >
              <Layers size={12} /> Compare Both
            </button>
            <button
              type="button"
              className={`pill-btn ${viewMode === "multimodal" ? "active" : ""}`}
              onClick={() => setViewMode("multimodal")}
              title="Show Multimodal (Truck + Boat + Truck) only"
            >
              <Ship size={12} /> Waterway + Truck
            </button>
            <button
              type="button"
              className={`pill-btn ${viewMode === "road" ? "active" : ""}`}
              onClick={() => setViewMode("road")}
              title="Show 100% Direct Highway Truck route"
            >
              <Truck size={12} /> 100% Highway
            </button>
          </div>

          <div className="zoom-btn-group">
            <button
              type="button"
              className="zoom-icon-btn"
              onClick={() => setZoomLevel((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              title="Zoom In"
              aria-label="Zoom in"
            >
              <ZoomIn size={14} />
            </button>
            <span className="zoom-level-text">{Math.round(zoomLevel * 100)}%</span>
            <button
              type="button"
              className="zoom-icon-btn"
              onClick={() => setZoomLevel((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
              title="Zoom Out"
              aria-label="Zoom out"
            >
              <ZoomOut size={14} />
            </button>
            <button
              type="button"
              className="zoom-icon-btn"
              onClick={() => setZoomLevel(1)}
              title="Reset Zoom"
              aria-label="Reset zoom"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Map SVG Viewport Container (clips scaled contents safely) */}
      <div className="map-viewport-container">
        {/* Floating on-map zoom controls */}
        <div className="map-floating-controls">
          <button
            type="button"
            className="map-floating-btn"
            onClick={() => setZoomLevel((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            title="Zoom In (+)"
            aria-label="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
          <span className="map-zoom-level-badge">{Math.round(zoomLevel * 100)}%</span>
          <button
            type="button"
            className="map-floating-btn"
            onClick={() => setZoomLevel((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            title="Zoom Out (-)"
            aria-label="Zoom out"
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            className="map-floating-btn"
            onClick={() => setZoomLevel(1)}
            title="Reset to 100%"
            aria-label="Reset zoom"
          >
            <RotateCcw size={13} />
          </button>
        </div>

        {/* Main Scaled Map SVG Viewport */}
        <div
          className="map-viewport"
          style={{
            transform: `scale(${zoomLevel})`,
            transformOrigin: "center center",
            transition: "transform 0.25s ease-out",
          }}
        >
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="kerala-map-svg"
            role="img"
            aria-label="Interactive Kerala Multimodal Transport Map"
          >
          <defs>
            {/* Map Grid Pattern */}
            <pattern id="keralaGrid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#e0ece6" strokeWidth="0.6" />
            </pattern>

            {/* Glowing Gradient for Waterway Canal */}
            <linearGradient id="waterwayGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#0d9488" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>

            {/* Glowing Gradient for Truck Roads */}
            <linearGradient id="truckRoadGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>

            {/* Direct Road Baseline Gradient */}
            <linearGradient id="directRoadGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.75" />
            </linearGradient>

            {/* Marker Drop Shadows */}
            <filter id="markerShadow" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* Background Grid */}
          <rect width="100%" height="100%" fill="#f3f8f5" />
          <rect width="100%" height="100%" fill="url(#keralaGrid)" />

          {/* ─── Kerala Geographic Background Contours ─── */}
          {/* Arabian Sea Shading (West) */}
          <path
            d="M 0 0 L 140 0 L 125 150 L 160 300 L 220 480 L 280 620 L 320 720 L 0 720 Z"
            fill="#e1f1ee"
            opacity="0.65"
          />

          {/* Western Ghats Hills Outline (East) */}
          <path
            d="M 280 40 Q 380 180 395 340 Q 425 480 460 590 L 560 720 L 560 0 Z"
            fill="#dbe9e2"
            opacity="0.45"
          />

          {/* Arabian Sea Label */}
          <text
            x="35"
            y="380"
            fill="#8eb4aa"
            fontSize="11"
            fontWeight="700"
            letterSpacing="2.5"
            transform="rotate(-78, 35, 380)"
          >
            ARABIAN SEA
          </text>

          {/* Western Ghats Label */}
          <text
            x="450"
            y="260"
            fill="#9bb3a8"
            fontSize="9"
            fontWeight="600"
            letterSpacing="1.5"
            transform="rotate(68, 450, 260)"
          >
            WESTERN GHATS RANGES
          </text>

          {/* ─── Full Kerala National Waterway 3 (NW-3) Corridor ─── */}
          {/* Main Spine connecting Kottapuram/Kochi all the way to Kollam */}
          <path
            d="M 185 190 Q 200 240 215 300 Q 235 370 255 450 Q 280 530 305 605"
            fill="none"
            stroke="#a5d5c8"
            strokeWidth="10"
            strokeLinecap="round"
            opacity="0.75"
          />
          {/* Backwater Canals Network Branches */}
          <path
            d="M 215 300 Q 260 315 285 335"
            fill="none"
            stroke="#b4ded3"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="4 3"
          />
          <path
            d="M 235 370 Q 285 390 310 410"
            fill="none"
            stroke="#b4ded3"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="4 3"
          />

          {/* NW-3 Waterway Water Label */}
          <text x="145" y="275" fill="#1b7366" fontSize="9" fontWeight="700" letterSpacing="0.8">
            NW-3 Waterway (Kottapuram – Kollam)
          </text>

          {/* ─── National Highway Network Overlay (Roads) ─── */}
          {/* NH 66 Coastal Road Corridor */}
          <path
            d="M 125 150 Q 155 220 185 290 Q 215 390 260 500 Q 305 600 340 680"
            fill="none"
            stroke="#cbdad3"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          {/* NH 544 (Palakkad to Kochi through Thrissur) */}
          <path
            d="M 370 185 Q 280 205 185 290"
            fill="none"
            stroke="#cbdad3"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />

          {/* ─── ROUTE VISUALIZATIONS ─── */}

          {/* 1. DIRECT ALL-ROAD ROUTE (IF TOGGLED OR COMPARISON MODE) */}
          {(viewMode === "road" || viewMode === "both") && (
            <g className="route-leg-direct-road">
              <path
                d={directRoadPathD}
                fill="none"
                stroke="url(#directRoadGradient)"
                strokeWidth={viewMode === "road" ? "4.5" : "2.8"}
                strokeLinecap="round"
                strokeDasharray="7 5"
              />
              {/* Direct Road Label tag */}
              <g transform={`translate(${(coords.origin.x + coords.dest.x) / 2 + 15}, ${(coords.origin.y + coords.dest.y) / 2})`}>
                <rect x="-65" y="-14" width="130" height="20" rx="10" fill="#fff" stroke="#fca5a5" strokeWidth="1" />
                <text x="0" y="0" textAnchor="middle" fontSize="9" fontWeight="700" fill="#dc2626">
                  ⚠️ Direct Truck: {route.directRoad.distanceKm} km (₹{route.directRoad.cost.toLocaleString()})
                </text>
              </g>
            </g>
          )}

          {/* 2. MULTIMODAL ROUTE (TRUCK + BOAT + TRUCK) */}
          {(viewMode === "multimodal" || viewMode === "both") && (
            <g className="route-multimodal-group">
              {/* LEG 1: FIRST-MILE TRUCK ROUTE */}
              {route.hasFirstMileTruck && (
                <g className="route-leg-truck-first">
                  {/* Outer glow */}
                  <path
                    d={leg1RoadPathD}
                    fill="none"
                    stroke="#fde68a"
                    strokeWidth="8"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                  {/* Main Road Line */}
                  <path
                    d={leg1RoadPathD}
                    fill="none"
                    stroke="url(#truckRoadGradient)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="8 5"
                    className="animated-road-dash"
                  />

                  {/* Truck moving icon indicator at midpoint */}
                  {route.leg1Truck && (
                    <g
                      transform={`translate(${(coords.origin.x + coords.originPort.x) / 2 + 6}, ${(coords.origin.y + coords.originPort.y) / 2 - 4})`}
                      filter="url(#markerShadow)"
                    >
                      <rect x="-42" y="-12" width="84" height="18" rx="9" fill="#fff" stroke="#f59e0b" strokeWidth="1.2" />
                      <text x="0" y="1" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#b45309">
                        🚛 Truck: {route.leg1Truck.distanceKm} km
                      </text>
                    </g>
                  )}
                </g>
              )}

              {/* LEG 2: MAIN-HAUL WATERWAY BARGE ROUTE */}
              <g className="route-leg-waterway">
                {/* Canal Water Glow */}
                <path
                  d={canalPathD}
                  fill="none"
                  stroke="#a7f3d0"
                  strokeWidth="11"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                {/* Flowing Canal Stroke */}
                <path
                  d={canalPathD}
                  fill="none"
                  stroke="url(#waterwayGradient)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Animated Waterway Barge icon at canal center */}
                <g
                  transform={`translate(${(coords.originPort.x + coords.destPort.x) / 2}, ${(coords.originPort.y + coords.destPort.y) / 2})`}
                  filter="url(#markerShadow)"
                >
                  <circle cx="0" cy="0" r="14" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
                  <Ship
                    x="-8"
                    y="-8"
                    width="16"
                    height="16"
                    color="#047857"
                  />
                  {/* Waterway tag */}
                  <g transform="translate(0, 24)">
                    <rect x="-56" y="-10" width="112" height="18" rx="9" fill="#047857" />
                    <text x="0" y="3" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff">
                      🚢 NW-3 Barge: {route.leg2Boat.distanceKm} km
                    </text>
                  </g>
                </g>
              </g>

              {/* LEG 3: LAST-MILE TRUCK ROUTE */}
              {route.hasLastMileTruck && (
                <g className="route-leg-truck-last">
                  {/* Outer glow */}
                  <path
                    d={leg3RoadPathD}
                    fill="none"
                    stroke="#fde68a"
                    strokeWidth="8"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                  {/* Main Road Line */}
                  <path
                    d={leg3RoadPathD}
                    fill="none"
                    stroke="url(#truckRoadGradient)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="8 5"
                    className="animated-road-dash"
                  />

                  {/* Truck moving icon indicator at midpoint */}
                  {route.leg3Truck && (
                    <g
                      transform={`translate(${(coords.destPort.x + coords.dest.x) / 2 + 5}, ${(coords.destPort.y + coords.dest.y) / 2 + 3})`}
                      filter="url(#markerShadow)"
                    >
                      <rect x="-44" y="-12" width="88" height="18" rx="9" fill="#fff" stroke="#f59e0b" strokeWidth="1.2" />
                      <text x="0" y="1" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#b45309">
                        🚛 Delivery: {route.leg3Truck.distanceKm} km
                      </text>
                    </g>
                  )}
                </g>
              )}
            </g>
          )}

          {/* ─── ALL OTHER INLAND CITIES (Subtle dots) ─── */}
          {projectedCities.map((city) => {
            const isOrigin = city.name.toLowerCase() === route.origin.name.toLowerCase();
            const isDest = city.name.toLowerCase() === route.destination.name.toLowerCase();
            if (isOrigin || isDest) return null; // Drawn separately with high prominence

            return (
              <g
                key={city.name}
                className="city-map-node"
                style={{ cursor: "pointer" }}
                onClick={() =>
                  setSelectedNode({
                    name: city.name,
                    type: "city",
                    lat: city.lat,
                    lng: city.lng,
                    details: `District: ${city.district} • Nearest Port: ${route.originPort.name}`,
                  })
                }
              >
                <circle cx={city.x} cy={city.y} r="3" fill="#8cb1a7" />
                <text x={city.x + 6} y={city.y + 3} fontSize="8" fill="#5c7a72" fontWeight="500">
                  {city.name}
                </text>
              </g>
            );
          })}

          {/* ─── WATERWAY PORTS (Anchor hubs along NW-3) ─── */}
          {projectedPorts.map((port) => {
            const isOriginPort = port.id === route.originPort.id;
            const isDestPort = port.id === route.destPort.id;
            const isRoutePort = isOriginPort || isDestPort;

            return (
              <g
                key={port.id}
                className="port-map-node"
                style={{ cursor: "pointer" }}
                onClick={() =>
                  setSelectedNode({
                    name: port.name,
                    type: "port",
                    lat: port.lat,
                    lng: port.lng,
                    details: `Code: ${port.code} • Max Capacity: ${port.maxCapacityTonnes}T • Facilities: ${port.facilities.join(", ")}`,
                  })
                }
              >
                {/* Port Halo */}
                {isRoutePort && (
                  <circle
                    cx={port.x}
                    cy={port.y}
                    r="16"
                    fill="rgba(16, 185, 129, 0.22)"
                    className="port-pulse"
                  />
                )}
                <circle
                  cx={port.x}
                  cy={port.y}
                  r={isRoutePort ? "8" : "5"}
                  fill={isRoutePort ? "#059669" : "#0d9488"}
                  stroke="#ffffff"
                  strokeWidth="2"
                  filter="url(#markerShadow)"
                />

                {/* Port Label */}
                <text
                  x={port.x + (isRoutePort ? 12 : 8)}
                  y={port.y + 3}
                  fontSize={isRoutePort ? "10" : "8.5"}
                  fontWeight={isRoutePort ? "800" : "600"}
                  fill={isRoutePort ? "#064e3b" : "#115e59"}
                >
                  ⚓ {port.city} {isRoutePort ? "Port Hub" : ""}
                </text>
              </g>
            );
          })}

          {/* ─── ORIGIN PIN (DISPATCH POINT FROM ANYWHERE) ─── */}
          <g
            className="origin-pin-group"
            transform={`translate(${coords.origin.x}, ${coords.origin.y})`}
            filter="url(#markerShadow)"
          >
            {/* Pulsing ring */}
            <circle cx="0" cy="0" r="18" fill="rgba(245, 158, 11, 0.28)" className="pulse-ring" />
            <circle cx="0" cy="0" r="10" fill="#f59e0b" stroke="#ffffff" strokeWidth="2.5" />
            <Truck x="-6" y="-6" width="12" height="12" color="#ffffff" />

            {/* Label callout */}
            <g transform="translate(0, -18)">
              <rect x="-65" y="-16" width="130" height="20" rx="5" fill="#1e293b" />
              <text x="0" y="-3" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fef08a">
                📦 ORIGIN: {route.origin.name}
              </text>
            </g>
          </g>

          {/* ─── DESTINATION PIN (DELIVER TO ANYWHERE) ─── */}
          <g
            className="dest-pin-group"
            transform={`translate(${coords.dest.x}, ${coords.dest.y})`}
            filter="url(#markerShadow)"
          >
            {/* Pulsing ring */}
            <circle cx="0" cy="0" r="18" fill="rgba(239, 68, 68, 0.25)" className="pulse-ring" />
            <circle cx="0" cy="0" r="10" fill="#ef4444" stroke="#ffffff" strokeWidth="2.5" />
            <MapPin x="-6" y="-6" width="12" height="12" color="#ffffff" />

            {/* Label callout */}
            <g transform="translate(0, -18)">
              <rect x="-65" y="-16" width="130" height="20" rx="5" fill="#1e293b" />
              <text x="0" y="-3" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fca5a5">
                🎯 DROP: {route.destination.name}
              </text>
            </g>
          </g>
        </svg>
        </div>

        {/* Selected Node Popover Inspector */}
        {selectedNode && (
          <div className="map-node-popover">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>
                {selectedNode.type === "port" ? "⚓ Inland Waterway Port" : "📍 Inland Logistics Hub"}:{" "}
                {selectedNode.name}
              </strong>
              <button
                type="button"
                className="icon-button"
                style={{ width: "20px", height: "20px" }}
                onClick={() => setSelectedNode(null)}
              >
                ✕
              </button>
            </div>
            <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#475569" }}>
              {selectedNode.details}
            </p>
          </div>
        )}
      </div>

      {/* ─── MULTIMODAL ROUTE BREAKDOWN STRIP ─── */}
      <div className="multimodal-legs-strip">
        {/* Leg 1 Box */}
        <div className={`leg-card ${route.hasFirstMileTruck ? "active" : "skip"}`} style={{ background: "#ffffff", borderColor: "var(--border-subtle)", padding: "16px 18px" }}>
          <div className="leg-card-header" style={{ marginBottom: "6px" }}>
            <div className="leg-tag leg-tag-truck" style={{ background: "transparent", color: "var(--status-warning-text)", padding: 0, fontSize: "12px", fontWeight: 750 }}>
              <Truck size={14} /> LEG 1 · FIRST-MILE TRUCK
            </div>
            <span className="leg-distance" style={{ fontSize: "13px", fontWeight: 700 }}>
              {route.hasFirstMileTruck ? `${route.leg1Truck?.distanceKm} km` : "Direct Berth"}
            </span>
          </div>

          <div className="leg-title" style={{ fontSize: "15px", fontWeight: 650, color: "var(--text-heading)", lineHeight: "1.3", margin: "4px 0 8px" }}>
            <strong>{route.origin.name}</strong> <span style={{ color: "var(--text-muted)", margin: "0 4px" }}>➔</span> <span>{route.originPort.name}</span>
          </div>

          {route.hasFirstMileTruck && route.leg1Truck ? (
            <div className="leg-vehicle-info" style={{ gap: "8px" }}>
              <div className="assigned-badge" style={{ background: "transparent", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", borderRadius: "6px", padding: "7px 10px", fontSize: "12px" }}>
                Assigned Truck: <strong>{route.leg1Truck.assignedVehicle.code}</strong> ({route.leg1Truck.assignedVehicle.name})
              </div>
              <div className="leg-meta" style={{ display: "flex", flexWrap: "wrap", gap: "12px", fontSize: "12px", color: "var(--text-secondary)", lineHeight: "1.4" }}>
                <span>Duration: ~{route.leg1Truck.durationHours} hrs</span>
                <span>Cost: ₹{route.leg1Truck.cost.toLocaleString()}</span>
                <span>CO₂: {route.leg1Truck.co2Kg} kg</span>
              </div>
            </div>
          ) : (
            <div className="leg-meta" style={{ fontSize: "12px", color: "var(--status-success-text)", fontWeight: 600 }}>
              Cargo origin is adjacent to berth. Zero first-mile haul.
            </div>
          )}
        </div>

        {/* Leg 2 Box */}
        <div className="leg-card active leg-card-waterway" style={{ background: "#ffffff", color: "var(--text-primary)", borderColor: "var(--border-subtle)", padding: "16px 18px" }}>
          <div className="leg-card-header" style={{ marginBottom: "6px" }}>
            <div className="leg-tag leg-tag-boat" style={{ background: "transparent", color: "var(--brand-dark-teal)", padding: 0, fontSize: "12px", fontWeight: 750 }}>
              <Ship size={14} /> LEG 2 · MAIN-HAUL WATERWAY
            </div>
            <span className="leg-distance" style={{ color: "var(--brand-dark-teal)", fontSize: "13px", fontWeight: 700 }}>{route.leg2Boat.distanceKm} km</span>
          </div>

          <div className="leg-title" style={{ fontSize: "15px", fontWeight: 650, color: "var(--text-heading)", lineHeight: "1.3", margin: "4px 0 8px" }}>
            <strong>{route.originPort.city} Port</strong> <span style={{ color: "var(--text-muted)", margin: "0 4px" }}>➔</span> <span>{route.destPort.city} Port</span>
          </div>

          <div className="leg-vehicle-info" style={{ gap: "8px" }}>
            <div className="assigned-badge" style={{ background: "transparent", color: "var(--brand-dark-teal)", border: "1px solid var(--border-subtle)", borderRadius: "6px", padding: "7px 10px", fontSize: "12px" }}>
              Assigned Vessel: <strong>{route.leg2Boat.assignedVehicle.code}</strong> ({route.leg2Boat.assignedVehicle.name})
            </div>
            <div className="leg-meta" style={{ display: "flex", flexWrap: "wrap", gap: "12px", fontSize: "12px", color: "var(--text-secondary)", lineHeight: "1.4" }}>
              <span>Duration: ~{route.leg2Boat.durationHours} hrs</span>
              <span style={{ color: "var(--brand-dark-teal)", fontWeight: 700 }}>Cost: ₹{route.leg2Boat.cost.toLocaleString()}</span>
              <span style={{ color: "var(--status-success-text)" }}>CO₂: {route.leg2Boat.co2Kg} kg (68% lower)</span>
            </div>
          </div>
        </div>

        {/* Leg 3 Box */}
        <div className={`leg-card ${route.hasLastMileTruck ? "active" : "skip"}`} style={{ background: "#ffffff", borderColor: "var(--border-subtle)", padding: "16px 18px" }}>
          <div className="leg-card-header" style={{ marginBottom: "6px" }}>
            <div className="leg-tag leg-tag-truck" style={{ background: "transparent", color: "var(--status-warning-text)", padding: 0, fontSize: "12px", fontWeight: 750 }}>
              <Truck size={14} /> LEG 3 · LAST-MILE DELIVERY
            </div>
            <span className="leg-distance" style={{ fontSize: "13px", fontWeight: 700 }}>
              {route.hasLastMileTruck ? `${route.leg3Truck?.distanceKm} km` : "Direct Berth"}
            </span>
          </div>

          <div className="leg-title" style={{ fontSize: "15px", fontWeight: 650, color: "var(--text-heading)", lineHeight: "1.3", margin: "4px 0 8px" }}>
            <strong>{route.destPort.name}</strong> <span style={{ color: "var(--text-muted)", margin: "0 4px" }}>➔</span> <span>{route.destination.name}</span>
          </div>

          {route.hasLastMileTruck && route.leg3Truck ? (
            <div className="leg-vehicle-info" style={{ gap: "8px" }}>
              <div className="assigned-badge" style={{ background: "transparent", color: "var(--text-primary)", border: "1px solid var(--border-subtle)", borderRadius: "6px", padding: "7px 10px", fontSize: "12px" }}>
                Assigned Truck: <strong>{route.leg3Truck.assignedVehicle.code}</strong> ({route.leg3Truck.assignedVehicle.name})
              </div>
              <div className="leg-meta" style={{ display: "flex", flexWrap: "wrap", gap: "12px", fontSize: "12px", color: "var(--text-secondary)", lineHeight: "1.4" }}>
                <span>Duration: ~{route.leg3Truck.durationHours} hrs</span>
                <span>Cost: ₹{route.leg3Truck.cost.toLocaleString()}</span>
                <span>CO₂: {route.leg3Truck.co2Kg} kg</span>
              </div>
            </div>
          ) : (
            <div className="leg-meta" style={{ fontSize: "12px", color: "var(--status-success-text)", fontWeight: 600 }}>
              Destination berth adjacent. Zero last-mile haul.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Route Comparison Footer */}
      <div className="map-comparison-summary">
        <div className="comparison-metric">
          <small>Total Multimodal Cost (Truck + Boat + Truck)</small>
          <strong style={{ color: "var(--brand-dark-teal)", fontSize: "17px" }}>
            ₹{route.totalMultimodalCost.toLocaleString()}
          </strong>
        </div>

        <div className="comparison-metric">
          <small>Direct 100% Highway Truck Cost</small>
          <strong style={{ color: "var(--status-danger-text)", textDecoration: "line-through", fontSize: "15px" }}>
            ₹{route.directRoad.cost.toLocaleString()}
          </strong>
        </div>

        <div className="comparison-metric highlight-savings">
          <small>Net Money Saved</small>
          <strong style={{ color: "var(--status-success-text)", fontSize: "17px" }}>
            ₹{route.savings.costSaved.toLocaleString()} ({route.savings.costSavedPercent}% Off)
          </strong>
        </div>

        <div className="comparison-metric highlight-green">
          <small>CO₂ Emissions Prevented</small>
          <strong style={{ color: "var(--status-success-text)", fontSize: "17px" }}>
            {route.savings.co2SavedKg.toLocaleString()} kg ({route.savings.co2SavedPercent}%)
          </strong>
        </div>
      </div>
    </div>
  );
}
