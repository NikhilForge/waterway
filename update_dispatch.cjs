const fs = require('fs');

let content = fs.readFileSync('client/src/App.tsx', 'utf8');

// 1. Update Lucide icons imports to include needed icons
if (!content.includes('Radio')) {
  content = content.replace('X,\n  Zap,', 'X,\n  Zap,\n  Radio,\n  FileText,\n  CheckCircle2,\n  Download,\n  Navigation,\n  ShieldCheck,\n  AlertCircle,');
}

// 2. Add DispatchOffer interface if not present
if (!content.includes('export interface DispatchOffer')) {
  const dispatchInterface = `
export interface DispatchOffer {
  id: string;
  cargoRef: string;
  ownerName: string;
  shipperName: string;
  pickup: string;
  destination: string;
  cargoType: string;
  weightTonnes: number;
  deliveryDate: string;
  waterwayCost: number;
  roadCost: number;
  savings: number;
  co2SavedKg: number;
  routeSummary: string;
  hasFirstMileTruck: boolean;
  hasLastMileTruck: boolean;
  boatLeg: {
    originPort: string;
    destPort: string;
    distanceKm: number;
    assignedVehicleCode: string;
    assignedVehicleName: string;
    cost: number;
  };
  leg1Truck?: {
    from: string;
    to: string;
    distanceKm: number;
    assignedVehicleCode: string;
    cost: number;
  };
  leg3Truck?: {
    from: string;
    to: string;
    distanceKm: number;
    assignedVehicleCode: string;
    cost: number;
  };
  boatPayout: number;
  truckPayout: number;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
  acceptedByCarrier?: string;
  assignedBoatCode?: string;
  assignedBoatName?: string;
  assignedTruckCode?: string;
  assignedTruckName?: string;
  acceptedAt?: string;
}
`;
  content = content.replace('export interface VehicleItem {', dispatchInterface + '\nexport interface VehicleItem {');
}

fs.writeFileSync('client/src/App.tsx', content, 'utf8');
console.log("Updated interfaces");
