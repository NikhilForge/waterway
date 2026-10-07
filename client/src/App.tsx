import { useEffect, useMemo, useState } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Box,
  Building2,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Clock3,
  DollarSign,
  Filter,
  HelpCircle,
  IndianRupee,
  KeyRound,
  Layers,
  Leaf,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  MapPinned,
  Package,
  PackageCheck,
  Phone,
  Plus,
  RefreshCcw,
  Route,
  Search,
  Send,
  Ship,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  TrendingDown,
  Truck,
  User,
  UserCheck,
  UserPlus,
  Waves,
  X,
  Zap,
  Radio,
  FileText,
  CheckCircle2,
  Download,
  Navigation,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import {
  KERALA_PORTS,
  KERALA_CITIES,
  computeMultimodalRoute,
  MultimodalRouteResult,
} from "./data/kerala-logistics";
import { MultimodalRouteMap } from "./components/MultimodalRouteMap";
import { DispatchChatbot } from "./components/DispatchChatbot";
import {
  supabase,
  supabaseSignIn,
  supabaseSignUp,
  supabaseSignOut,
  getSupabaseSession,
} from "./lib/supabase";

// Two interfaces only: Shipper (Send My Load) and Carrier (Transport Fleet)
type ActiveInterface = "shipper" | "carrier";

export interface UserAccount {
  name: string;
  email: string;
  phone?: string;
  role: "shipper" | "carrier";
  companyName: string;
  location: string;
  fleetType?: "Boats" | "Trucks" | "Both";
}

export interface CargoItem {
  id: string;
  cargoRef: string;
  ownerName: string;
  pickup: string;
  destination: string;
  cargoType: string;
  weight: number;
  deliveryDate: string;
  waterwayCost: number;
  roadCost: number;
  savings: number;
  co2SavedKg: number;
  status: "Suggested" | "Booked" | "In transit" | "Delivered";
  assignedVehicle: string;
  routeSummary: string;
}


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

export interface VehicleItem {
  id: string;
  code: string;
  type: "Boat" | "Truck";
  subType: string;
  name: string;
  capacityTonnes: number;
  currentLoadTonnes: number;
  location: string;
  operatingArea: string;
  priceRate: number; // ₹ per tonne for boats, ₹ per km for trucks
  availability: "Available" | "In transit" | "Maintenance" | "Unavailable";
  availableFrom: string;
  operator: string;
}

// Initial Kerala dummy data
const initialCargoList: CargoItem[] = [
  {
    id: "1",
    cargoRef: "LD-2026-0042",
    ownerName: "Cochin Builders Ltd",
    pickup: "Kochi",
    destination: "Alappuzha",
    cargoType: "Cement",
    weight: 180,
    deliveryDate: "14 Oct · 17:00",
    waterwayCost: 48600,
    roadCost: 74200,
    savings: 25600,
    co2SavedKg: 3840,
    status: "Booked",
    assignedVehicle: "River Fern (B-104)",
    routeSummary: "Kochi Port ➔ NW-3 Waterway ➔ Alappuzha Jetty",
  },
  {
    id: "2",
    cargoRef: "LD-2026-0039",
    ownerName: "Kerala Agro Hub",
    pickup: "Kollam",
    destination: "Kottayam",
    cargoType: "Grains & Rice",
    weight: 95,
    deliveryDate: "15 Oct · 11:30",
    waterwayCost: 31200,
    roadCost: 47800,
    savings: 16600,
    co2SavedKg: 2150,
    status: "In transit",
    assignedVehicle: "Backwater Star (B-087)",
    routeSummary: "Kollam Port ➔ Ashtamudi-Vembanad Waterway ➔ Kottayam Wharf",
  },
  {
    id: "3",
    cargoRef: "LD-2026-0035",
    ownerName: "Malabar Timber Co.",
    pickup: "Alappuzha",
    destination: "Kollam",
    cargoType: "Timber Logs",
    weight: 120,
    deliveryDate: "16 Oct · 09:00",
    waterwayCost: 39500,
    roadCost: 58900,
    savings: 19400,
    co2SavedKg: 2680,
    status: "Booked",
    assignedVehicle: "Matsya 4 (B-119)",
    routeSummary: "Alappuzha Terminal ➔ NW-3 Canal ➔ Kollam Inland Berth",
  },
];

const initialFleetList: VehicleItem[] = [
  // Boats / Barges
  {
    id: "1",
    code: "B-104",
    type: "Boat",
    subType: "River Cargo Barge",
    name: "River Fern",
    capacityTonnes: 420,
    currentLoadTonnes: 180,
    location: "Kochi Waterway Terminal",
    operatingArea: "Kochi – Alappuzha – Cherthala (NW-3)",
    priceRate: 185,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Blue Current Logistics",
  },
  {
    id: "2",
    code: "B-087",
    type: "Boat",
    subType: "Backwater Cruiser Barge",
    name: "Backwater Star",
    capacityTonnes: 260,
    currentLoadTonnes: 95,
    location: "Kollam Inland Port",
    operatingArea: "Kollam – Alappuzha – Kottayam",
    priceRate: 160,
    availability: "In transit",
    availableFrom: "14 Oct · 16:00",
    operator: "Delta Freight Co.",
  },
  {
    id: "3",
    code: "B-119",
    type: "Boat",
    subType: "Heavy Industrial Barge",
    name: "Matsya 4",
    capacityTonnes: 520,
    currentLoadTonnes: 0,
    location: "Alappuzha Boat Terminal",
    operatingArea: "Alappuzha – Kollam – Kochi",
    priceRate: 175,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Malabar Marine",
  },
  {
    id: "4",
    code: "B-061",
    type: "Boat",
    subType: "Feeder Vessel",
    name: "Cochin Belle",
    capacityTonnes: 180,
    currentLoadTonnes: 0,
    location: "Kochi Waterway Terminal",
    operatingArea: "Kochi – Kottayam – Vaikom",
    priceRate: 145,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "HarborLink",
  },
  // Trucks
  {
    id: "5",
    code: "TK-001",
    type: "Truck",
    subType: "Heavy Multi-axle (25T)",
    name: "Tata Prima 4028 (KL-07-AB-1234)",
    capacityTonnes: 25,
    currentLoadTonnes: 0,
    location: "Kochi Terminal Berth",
    operatingArea: "First/Last Mile within 120 km of Kochi",
    priceRate: 42,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Kerala Road Carriers",
  },
  {
    id: "6",
    code: "TK-002",
    type: "Truck",
    subType: "Medium Commercial (14T)",
    name: "Ashok Leyland 1618 (KL-04-CD-5678)",
    capacityTonnes: 14,
    currentLoadTonnes: 14,
    location: "Alappuzha Port Hub",
    operatingArea: "Alappuzha – Changanacherry Connectors",
    priceRate: 36,
    availability: "In transit",
    availableFrom: "14 Oct · 18:00",
    operator: "Backwater Logistics",
  },
  {
    id: "7",
    code: "TK-003",
    type: "Truck",
    subType: "Heavy Multi-axle (30T)",
    name: "BharatBenz 2823 (KL-02-EF-9012)",
    capacityTonnes: 30,
    currentLoadTonnes: 0,
    location: "Kollam Port Berth",
    operatingArea: "Kollam – Trivandrum Corridor",
    priceRate: 44,
    availability: "Available",
    availableFrom: "Ready now",
    operator: "Southern Carriers",
  },
];

// Terminal coordinates for the small interactive map
const MAP_PORTS: Record<string, { x: number; y: number; label: string }> = {
  Kochi: { x: 75, y: 70, label: "Kochi Port" },
  Cherthala: { x: 130, y: 110, label: "Cherthala" },
  Alappuzha: { x: 185, y: 150, label: "Alappuzha" },
  Vaikom: { x: 230, y: 95, label: "Vaikom" },
  Kottayam: { x: 285, y: 130, label: "Kottayam Wharf" },
  Changanacherry: { x: 330, y: 170, label: "Changanacherry" },
  Kayamkulam: { x: 375, y: 210, label: "Kayamkulam" },
  Kollam: { x: 425, y: 250, label: "Kollam Inland Port" },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveInterface>("shipper");

  // User Authentication State
  const [currentUser, setCurrentUser] = useState<UserAccount>({
    name: "Anita Menon",
    companyName: "Cochin Builders Ltd",
    email: "anita@cochinbuilders.in",
    role: "shipper",
    location: "Kochi",
  });
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authRole, setAuthRole] = useState<"shipper" | "carrier">("shipper");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");

  // Form states for login & signup
  const [loginEmail, setLoginEmail] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");

  const [signupCompany, setSignupCompany] = useState<string>("");
  const [signupName, setSignupName] = useState<string>("");
  const [signupEmail, setSignupEmail] = useState<string>("");
  const [signupPhone, setSignupPhone] = useState<string>("");
  const [signupLocation, setSignupLocation] = useState<string>("Kochi");
  const [signupFleetType, setSignupFleetType] = useState<"Boats" | "Trucks" | "Both">("Both");
  const [signupPassword, setSignupPassword] = useState<string>("");

  // User input states for "Send My Load" (Default inland origin to demonstrate truck-to-port connection)
  const [pickup, setPickup] = useState<string>("Palakkad");
  const [destination, setDestination] = useState<string>("Thiruvananthapuram");
  const [cargoType, setCargoType] = useState<string>("Cement");
  const [weightTonnes, setWeightTonnes] = useState<number>(150);
  const [deliveryDate, setDeliveryDate] = useState<string>("15 Oct · 16:00");

  // Load and Fleet State (Dummy data with instant updates)
  const [cargoList, setCargoList] = useState<CargoItem[]>(initialCargoList);
  const [fleetList, setFleetList] = useState<VehicleItem[]>(initialFleetList);

  // Dispatch and Acceptance System States
  const [pendingDispatches, setPendingDispatches] = useState<DispatchOffer[]>([
    {
      id: "demo-dispatch-1",
      cargoRef: "LD-2026-0044",
      ownerName: "Malabar Infrastructure Group",
      shipperName: "Kiran Thomas",
      pickup: "Thrissur",
      destination: "Thiruvananthapuram",
      cargoType: "Steel Rods & Coils",
      weightTonnes: 120,
      deliveryDate: "16 Oct · 18:00",
      waterwayCost: 52400,
      roadCost: 81200,
      savings: 28800,
      co2SavedKg: 4120,
      routeSummary: "Thrissur ➔ Kochi Terminal (Truck) ➔ NW-3 Canal ➔ Kollam Port ➔ Trivandrum (Truck)",
      hasFirstMileTruck: true,
      hasLastMileTruck: true,
      boatLeg: {
        originPort: "Kochi Port",
        destPort: "Kollam Port",
        distanceKm: 135,
        assignedVehicleCode: "B-104",
        assignedVehicleName: "River Fern",
        cost: 36000,
      },
      leg1Truck: {
        from: "Thrissur",
        to: "Kochi Port",
        distanceKm: 75,
        assignedVehicleCode: "TK-001",
        cost: 8200,
      },
      leg3Truck: {
        from: "Kollam Port",
        to: "Thiruvananthapuram",
        distanceKm: 65,
        assignedVehicleCode: "TK-003",
        cost: 8200,
      },
      boatPayout: 36000,
      truckPayout: 16400,
      status: "pending",
      createdAt: "Just now",
    }
  ]);
  const [activeBroadcastOffer, setActiveBroadcastOffer] = useState<DispatchOffer | null>(null);
  const [driverAcceptModalOffer, setDriverAcceptModalOffer] = useState<DispatchOffer | null>(null);
  const [shipperReceiptOffer, setShipperReceiptOffer] = useState<DispatchOffer | null>(null);
  const [driverSelectedBoat, setDriverSelectedBoat] = useState<string>("B-104");
  const [driverSelectedTruck, setDriverSelectedTruck] = useState<string>("TK-001");

  // New vehicle registration form state
  const [newVehType, setNewVehType] = useState<"Boat" | "Truck">("Boat");
  const [newVehName, setNewVehName] = useState<string>("");
  const [newVehCode, setNewVehCode] = useState<string>("");
  const [newVehLocation, setNewVehLocation] = useState<string>("Kochi Waterway Terminal");
  const [newVehCapacity, setNewVehCapacity] = useState<number>(300);
  const [newVehArea, setNewVehArea] = useState<string>("Kochi – Alappuzha Canal");
  const [newVehPrice, setNewVehPrice] = useState<number>(165);
  const [newVehOperator, setNewVehOperator] = useState<string>("Kerala Waterways Logistics");

  // Fleet filter states
  const [fleetFilter, setFleetFilter] = useState<"All" | "Boats" | "Trucks" | "Available">("All");
  const [fleetSearch, setFleetSearch] = useState<string>("");

  // Full Multimodal Route calculation (First-mile truck + NW-3 Waterway Barge + Last-mile truck)
  const routeCalculations: MultimodalRouteResult = useMemo(() => {
    return computeMultimodalRoute(pickup, destination, weightTonnes);
  }, [pickup, destination, weightTonnes]);

  // Restore Supabase Session on Mount & Listen to Changes
  useEffect(() => {
    getSupabaseSession().then((session) => {
      if (session?.user) {
        const meta = session.user.user_metadata || {};
        const role = (meta.role as "shipper" | "carrier") || "shipper";
        const company = meta.companyName || (role === "shipper" ? "Cochin Builders Ltd" : "Blue Current Logistics");
        const name = meta.name || session.user.email?.split("@")[0] || "Logged In User";
        setCurrentUser({
          name,
          companyName: company,
          email: session.user.email || "",
          role,
          location: meta.location || "Kochi",
          phone: meta.phone,
          fleetType: meta.fleetType || "Both",
        });
        setActiveTab(role);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const meta = session.user.user_metadata || {};
        const role = (meta.role as "shipper" | "carrier") || "shipper";
        const company = meta.companyName || (role === "shipper" ? "Cochin Builders Ltd" : "Blue Current Logistics");
        const name = meta.name || session.user.email?.split("@")[0] || "Logged In User";
        setCurrentUser({
          name,
          companyName: company,
          email: session.user.email || "",
          role,
          location: meta.location || "Kochi",
          phone: meta.phone,
          fleetType: meta.fleetType || "Both",
        });
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // Auth Submit Handlers via Supabase
  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (authMode === "login") {
      const email = loginEmail.trim() || (authRole === "shipper" ? "shipper@keralabuild.in" : "partner@bluelogistics.in");
      const company = authRole === "shipper" ? "Cochin Builders Ltd" : "Blue Current Logistics";
      const name = authRole === "shipper" ? "Anita Menon" : "Ravi Kumar";
      const password = loginPassword || "Password123!";

      try {
        const { data, error } = await supabaseSignIn(email, password);
        if (!error && data?.user) {
          const meta = data.user.user_metadata || {};
          const user: UserAccount = {
            name: meta.name || name,
            companyName: meta.companyName || company,
            email: data.user.email || email,
            role: (meta.role as "shipper" | "carrier") || authRole,
            location: meta.location || "Kochi",
          };
          setCurrentUser(user);
          setActiveTab(user.role);
          setShowAuthModal(false);
          setLoginEmail("");
          setLoginPassword("");
          toast.success(`Welcome back, ${user.name}! (Supabase Auth)`, {
            description: `Signed in as ${user.role === "shipper" ? "Cargo Shipper" : "Transport Partner"}.`,
          });
          return;
        }
      } catch (err) {
        console.warn("[Supabase] Login error:", err);
      }

      // Demo or local fallback
      const user: UserAccount = {
        name,
        companyName: company,
        email,
        role: authRole,
        location: "Kochi",
      };
      setCurrentUser(user);
      setActiveTab(authRole);
      setShowAuthModal(false);
      setLoginEmail("");
      setLoginPassword("");
      toast.success(`Welcome back, ${name}!`, {
        description: `Signed in to ${authRole === "shipper" ? "Shipper Portal" : "Transport Partner Portal"}.`,
      });
    } else {
      // Sign up via Supabase
      const company = signupCompany.trim() || (authRole === "shipper" ? "Malabar Infra Ltd" : "Periyar Water Carriers");
      const name = signupName.trim() || (authRole === "shipper" ? "Kiran Thomas" : "Suresh Varma");
      const email = signupEmail.trim() || `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`;
      const password = signupPassword || "Password123!";

      try {
        const { data, error } = await supabaseSignUp(email, password, {
          name,
          companyName: company,
          role: authRole,
          location: signupLocation,
          phone: signupPhone,
          fleetType: signupFleetType,
        });

        if (!error && data?.user) {
          const user: UserAccount = {
            name,
            companyName: company,
            email,
            phone: signupPhone,
            role: authRole,
            location: signupLocation,
            fleetType: authRole === "carrier" ? signupFleetType : undefined,
          };
          setCurrentUser(user);
          setActiveTab(authRole);
          setShowAuthModal(false);
          setSignupCompany("");
          setSignupName("");
          setSignupEmail("");
          setSignupPhone("");
          setSignupPassword("");
          toast.success(`Account Registered with Supabase Auth!`, {
            description: `Welcome to Kerala Waterway OS as a ${authRole === "shipper" ? "Shipper" : "Transport Partner"}.`,
          });
          return;
        }
      } catch (err) {
        console.warn("[Supabase] Signup error:", err);
      }

      // Fallback
      const user: UserAccount = {
        name,
        companyName: company,
        email,
        phone: signupPhone,
        role: authRole,
        location: signupLocation,
        fleetType: authRole === "carrier" ? signupFleetType : undefined,
      };

      setCurrentUser(user);
      setActiveTab(authRole);
      setShowAuthModal(false);
      setSignupCompany("");
      setSignupName("");
      setSignupEmail("");
      setSignupPhone("");
      setSignupPassword("");
      toast.success(`Account Created Successfully!`, {
        description: `Welcome to Kerala Waterway OS as a ${authRole === "shipper" ? "Shipper" : "Transport Partner"}.`,
      });
    }
  }

  // Quick Demo Logins with Supabase Profile
  function handleDemoLogin(role: "shipper" | "carrier") {
    if (role === "shipper") {
      const user: UserAccount = {
        name: "Anita Menon",
        companyName: "Cochin Builders Ltd",
        email: "anita@cochinbuilders.in",
        role: "shipper",
        location: "Kochi",
      };
      setCurrentUser(user);
      setActiveTab("shipper");
      setShowAuthModal(false);
      toast.success("Signed in as Demo Shipper", { description: "Cochin Builders Ltd (Load Sender)" });
    } else {
      const user: UserAccount = {
        name: "Ravi Kumar",
        companyName: "Blue Current Logistics",
        email: "ravi@bluecurrent.in",
        role: "carrier",
        location: "Kochi Waterway Terminal",
        fleetType: "Both",
      };
      setCurrentUser(user);
      setActiveTab("carrier");
      setShowAuthModal(false);
      toast.success("Signed in as Demo Fleet Partner", { description: "Blue Current Logistics (Boats & Trucks)" });
    }
  }

  // Sign out handler
  async function handleSignOut() {
    try {
      await supabaseSignOut();
    } catch (e) {
      // ignore
    }
    setCurrentUser(null as any);
    setShowAuthModal(true);
    toast.info("Signed out successfully");
  }

  // Handle broadcasting a new dispatch request to Boat & Truck drivers
  function handleBookLoad() {
    const cargoRef = `LD-2026-00${cargoList.length + 45}`;
    const boatCost = routeCalculations.leg2Boat.cost;
    const truck1Cost = routeCalculations.leg1Truck ? routeCalculations.leg1Truck.cost : 0;
    const truck3Cost = routeCalculations.leg3Truck ? routeCalculations.leg3Truck.cost : 0;
    const totalTruckCost = truck1Cost + truck3Cost;

    const offer: DispatchOffer = {
      id: String(Date.now()),
      cargoRef,
      ownerName: currentUser?.companyName || "Your Organization",
      shipperName: currentUser?.name || "Anita Menon",
      pickup,
      destination,
      cargoType,
      weightTonnes,
      deliveryDate,
      waterwayCost: routeCalculations.totalMultimodalCost,
      roadCost: routeCalculations.directRoad.cost,
      savings: routeCalculations.savings.costSaved,
      co2SavedKg: routeCalculations.savings.co2SavedKg,
      routeSummary: routeCalculations.routeDescription,
      hasFirstMileTruck: routeCalculations.hasFirstMileTruck,
      hasLastMileTruck: routeCalculations.hasLastMileTruck,
      boatLeg: {
        originPort: routeCalculations.originPort.name,
        destPort: routeCalculations.destPort.name,
        distanceKm: routeCalculations.leg2Boat.distanceKm,
        assignedVehicleCode: routeCalculations.leg2Boat.assignedVehicle.code,
        assignedVehicleName: routeCalculations.leg2Boat.assignedVehicle.name,
        cost: boatCost,
      },
      leg1Truck: routeCalculations.leg1Truck ? {
        from: pickup,
        to: routeCalculations.originPort.name,
        distanceKm: routeCalculations.leg1Truck.distanceKm,
        assignedVehicleCode: routeCalculations.leg1Truck.assignedVehicle.code,
        cost: truck1Cost,
      } : undefined,
      leg3Truck: routeCalculations.leg3Truck ? {
        from: routeCalculations.destPort.name,
        to: destination,
        distanceKm: routeCalculations.leg3Truck.distanceKm,
        assignedVehicleCode: routeCalculations.leg3Truck.assignedVehicle.code,
        cost: truck3Cost,
      } : undefined,
      boatPayout: boatCost,
      truckPayout: totalTruckCost > 0 ? totalTruckCost : Math.round(routeCalculations.totalMultimodalCost * 0.28),
      status: "pending",
      createdAt: "Just now",
    };

    setPendingDispatches((prev) => [offer, ...prev.filter((o) => o.id !== offer.id)]);
    setActiveBroadcastOffer(offer);
    setDriverSelectedBoat(routeCalculations.leg2Boat.assignedVehicle.code);
    setDriverSelectedTruck(routeCalculations.leg1Truck?.assignedVehicle.code || "TK-001");

    toast.info("📡 Dispatch Request Broadcasted!", {
      description: `Offer ${cargoRef} sent to all active boat captains & truck operators in Kerala corridor. Waiting for acceptance...`,
      duration: 6000,
    });
  }

  // Driver / Carrier accepts the dispatch load and assigns vehicles
  function handleDriverAccept(offer: DispatchOffer, chosenBoatCode?: string, chosenTruckCode?: string) {
    const boatCode = chosenBoatCode || driverSelectedBoat || offer.boatLeg.assignedVehicleCode;
    const truckCode = chosenTruckCode || driverSelectedTruck || offer.leg1Truck?.assignedVehicleCode || "TK-001";
    
    const assignedBoat = fleetList.find((f) => f.code === boatCode) || fleetList.find((f) => f.type === "Boat") || { name: "River Fern", code: "B-104", operator: "Blue Current Logistics" };
    const assignedTruck = fleetList.find((f) => f.code === truckCode) || fleetList.find((f) => f.type === "Truck") || { name: "Tata Prima 4028", code: "TK-001", operator: "Kerala Road Carriers" };

    const acceptedOffer: DispatchOffer = {
      ...offer,
      status: "accepted",
      acceptedByCarrier: currentUser?.companyName || "Blue Current Logistics",
      assignedBoatCode: assignedBoat.code,
      assignedBoatName: assignedBoat.name,
      assignedTruckCode: assignedTruck.code,
      assignedTruckName: assignedTruck.name,
      acceptedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newCargo: CargoItem = {
      id: offer.id,
      cargoRef: offer.cargoRef,
      ownerName: offer.ownerName,
      pickup: offer.pickup,
      destination: offer.destination,
      cargoType: offer.cargoType,
      weight: offer.weightTonnes,
      deliveryDate: offer.deliveryDate,
      waterwayCost: offer.waterwayCost,
      roadCost: offer.roadCost,
      savings: offer.savings,
      co2SavedKg: offer.co2SavedKg,
      status: "Booked",
      assignedVehicle: `${assignedBoat.name} (${assignedBoat.code}) + Truck ${assignedTruck.code}`,
      routeSummary: offer.routeSummary,
    };

    setCargoList((prev) => [newCargo, ...prev.filter((c) => c.cargoRef !== offer.cargoRef)]);
    setPendingDispatches((prev) => prev.filter((p) => p.id !== offer.id));
    setDriverAcceptModalOffer(null);
    setActiveBroadcastOffer(null);
    setShipperReceiptOffer(acceptedOffer);

    toast.success("✅ Load Dispatch Accepted & Assigned to Fleet!", {
      description: `You accepted ${offer.cargoRef}. Assigned to ${assignedBoat.name} & ${assignedTruck.name}. Consignment note sent to ${offer.ownerName}.`,
      duration: 6000,
    });
  }

  // Driver declines offer
  function handleDriverDecline(offerId: string) {
    setPendingDispatches((prev) => prev.filter((p) => p.id !== offerId));
    if (driverAcceptModalOffer?.id === offerId) {
      setDriverAcceptModalOffer(null);
    }
    toast.error("Dispatch Offer Declined", {
      description: "The load has been released back to the marketplace pool.",
    });
  }

  // Handle adding new vehicle (truck or boat)
  function handleRegisterVehicle(e: React.FormEvent) {
    e.preventDefault();
    if (!newVehName.trim()) {
      toast.error("Please enter a vehicle name");
      return;
    }

    const autoCode =
      newVehCode.trim() ||
      (newVehType === "Boat"
        ? `B-${String(fleetList.length + 125).padStart(3, "0")}`
        : `TK-${String(fleetList.length + 10).padStart(3, "0")}`);

    const newVehicle: VehicleItem = {
      id: String(Date.now()),
      code: autoCode,
      type: newVehType,
      subType: newVehType === "Boat" ? "Inland Cargo Vessel" : "Heavy Logistics Truck",
      name: newVehName,
      capacityTonnes: newVehCapacity,
      currentLoadTonnes: 0,
      location: newVehLocation,
      operatingArea: newVehArea || `${newVehLocation} Corridor`,
      priceRate: newVehPrice,
      availability: "Available",
      availableFrom: "Ready now",
      operator: newVehOperator || currentUser?.companyName || "Kerala Transport Operator",
    };

    setFleetList([newVehicle, ...fleetList]);
    setNewVehName("");
    setNewVehCode("");
    toast.success(`${newVehType} Registered Successfully!`, {
      description: `${newVehicle.name} (${newVehicle.capacityTonnes}T) is now live in the network.`,
    });
  }

  // Toggle vehicle availability
  function toggleAvailability(id: string) {
    setFleetList((prev) =>
      prev.map((v) => {
        if (v.id === id) {
          const next = v.availability === "Available" ? "Unavailable" : "Available";
          toast.info(`${v.name} is now marked ${next}`);
          return { ...v, availability: next };
        }
        return v;
      })
    );
  }

  // Filtered fleet list
  const filteredFleet = useMemo(() => {
    return fleetList.filter((v) => {
      const matchFilter =
        fleetFilter === "All" ||
        (fleetFilter === "Boats" && v.type === "Boat") ||
        (fleetFilter === "Trucks" && v.type === "Truck") ||
        (fleetFilter === "Available" && v.availability === "Available");

      const q = fleetSearch.toLowerCase();
      const matchSearch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.code.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q) ||
        v.operatingArea.toLowerCase().includes(q) ||
        v.operator.toLowerCase().includes(q);

      return matchFilter && matchSearch;
    });
  }, [fleetList, fleetFilter, fleetSearch]);

  return (
    <div className="app-shell">
      <Toaster position="bottom-right" richColors />

      {/* Nordic Maritime Fixed Sidebar (238px) */}
      <aside className="sidebar">
        {/* Brand Logo Box with rotated accent tag */}
        <div className="brand" style={{ padding: "0 4px 28px" }}>
          <div className="brand-mark">
            <Waves size={19} />
          </div>
          <div>
            <strong>waterway</strong>
            <span>Kerala OS</span>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        {/* Sidebar Navigation Items */}
        <nav>
          <button
            type="button"
            className={`nav-item ${activeTab === "shipper" ? "active" : ""}`}
            onClick={() => setActiveTab("shipper")}
          >
            <Package size={16} />
            <span>Send My Load</span>
            {activeTab === "shipper" && <i className="nav-dot" />}
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "carrier" ? "active" : ""}`}
            onClick={() => setActiveTab("carrier")}
          >
            <Ship size={16} />
            <span>Transport Fleet</span>
            {pendingDispatches.length > 0 ? (
              <span style={{ marginLeft: "auto", background: "var(--accent-amber)", color: "#ffffff", fontSize: "10px", padding: "1px 7px", borderRadius: "999px", fontWeight: 700 }}>
                {pendingDispatches.length}
              </span>
            ) : (
              activeTab === "carrier" && <i className="nav-dot" />
            )}
          </button>
        </nav>

        {/* Sidebar User Profile Footer */}
        <div className="sidebar-bottom">
          <div className="profile" style={{ cursor: "pointer" }} onClick={() => setShowAuthModal(true)}>
            <div className="avatar">
              {currentUser ? currentUser.name.split(" ").map(n => n[0]).join("").slice(0, 2) : "US"}
            </div>
            <div>
              <strong>{currentUser ? currentUser.companyName : "Guest User"}</strong>
              <span>{currentUser ? (currentUser.role === "shipper" ? "Cargo Owner" : "Fleet Partner") : "Click to Sign In"}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Sticky Topbar with Glassmorphism */}
        <header className="topbar">
          <div className="crumb">
            <span>Platform</span>
            <span style={{ color: "var(--text-muted)" }}>/</span>
            <strong>{activeTab === "shipper" ? "Shipper Command Center" : "Fleet Partner Dashboard"}</strong>
          </div>

          {/* Topbar Right Action Bar */}
          <div className="top-actions">
            {/* Interface Switcher Pill */}
            <div className="role-switcher" style={{ padding: "4px 6px", background: "var(--bg-canvas)" }}>
              <button
                type="button"
                className={`pill-btn ${activeTab === "shipper" ? "active" : ""}`}
                onClick={() => setActiveTab("shipper")}
              >
                <Package size={13} />
                <span>Shipper</span>
              </button>
              <button
                type="button"
                className={`pill-btn ${activeTab === "carrier" ? "active" : ""}`}
                onClick={() => setActiveTab("carrier")}
              >
                <Ship size={13} />
                <span>Carrier</span>
                {pendingDispatches.length > 0 && (
                  <span style={{ background: "var(--accent-amber)", color: "#fff", fontSize: "9px", padding: "1px 5px", borderRadius: "999px", fontWeight: 700 }}>
                    {pendingDispatches.length}
                  </span>
                )}
              </button>
            </div>

            {/* AI Copilot Button */}
            <button
              type="button"
              className="button button-secondary"
              style={{ background: "var(--brand-teal-pill)", color: "var(--brand-dark-teal)", borderColor: "#cce5dc", padding: "6px 12px", fontSize: "11px" }}
              onClick={() => {
                const el = document.getElementById("dispatch-chatbot-launcher");
                if (el) el.click();
              }}
            >
              <Sparkles size={13} />
              <span>AI Copilot</span>
              <span style={{ fontSize: "9px", opacity: 0.75, background: "#ffffff", padding: "1px 5px", borderRadius: "4px" }}>⌘K</span>
            </button>

            {/* Notification Bell */}
            <button type="button" className="icon-button" title="Notifications">
              <Bell size={16} />
              {pendingDispatches.length > 0 && <span className="notification-count" />}
            </button>

            {/* User Account & Actions */}
            {currentUser ? (
              <div
                className="user-profile-badge"
                onClick={() => {
                  setAuthRole(currentUser.role);
                  setShowAuthModal(true);
                }}
                style={{ cursor: "pointer" }}
                title="Click to switch account or sign out"
              >
                <div className="user-avatar-circle">
                  {currentUser.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div className="user-profile-info">
                  <strong>{currentUser.companyName}</strong>
                  <span>{currentUser.role === "shipper" ? "Shipper" : "Carrier"}</span>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  style={{ width: "22px", height: "22px", marginLeft: "4px" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAuthModal(true);
                  }}
                  title="Switch Account"
                >
                  <RefreshCcw size={11} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="button button-primary"
                style={{ padding: "7px 13px", fontSize: "11px" }}
                onClick={() => setShowAuthModal(true)}
              >
                <LogIn size={13} /> Sign In
              </button>
            )}

            {currentUser && (
              <button
                type="button"
                className="button button-ghost"
                style={{ padding: "6px 10px", fontSize: "11px", color: "var(--status-danger-text)" }}
                onClick={handleSignOut}
                title="Sign out"
              >
                <LogOut size={13} />
              </button>
            )}
          </div>
        </header>

        {/* Live Dispatch Broadcast Notification Banner */}
        {pendingDispatches.length > 0 && (
          <div className="broadcast-bar">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span className="live-tag">
                <i className="pulse-dot" /> LIVE LOAD DISPATCH
              </span>
              <span>
                <strong>{pendingDispatches.length} Dispatch Request{pendingDispatches.length > 1 ? "s" : ""}</strong> broadcasted to Kerala Waterway & Truck corridor ({pendingDispatches[0].pickup} ➔ {pendingDispatches[0].destination}, {pendingDispatches[0].weightTonnes}T)
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <button
                type="button"
                className="button"
                style={{ padding: "5px 14px", fontSize: "11px", background: "#ffffff", color: "#000000", border: "none", borderRadius: "6px", fontWeight: 700 }}
                onClick={() => {
                  setActiveTab("carrier");
                  setDriverAcceptModalOffer(pendingDispatches[0]);
                }}
              >
                ⚡ Review & Accept as Driver
              </button>
            </div>
          </div>
        )}

        {/* Workspace Body */}
        <div className="page-wrap" style={{ maxWidth: "1380px" }}>
          {/* ─────────────────────────────────────────────────────────────
              INTERFACE 1: SHIPPER / LOAD SENDER ("Send My Load")
             ───────────────────────────────────────────────────────────── */}
          {activeTab === "shipper" && (
            <div id="shipper-panel">
              {/* Headline Banner */}
              <div style={{ marginBottom: "22px" }}>
                <div className="eyebrow" style={{ color: "#000000" }}>
                  <Leaf size={14} /> GREEN WATERWAY ROUTING · LOWER FREIGHT COST
                </div>
                <h1 style={{ fontSize: "28px", color: "#000000", margin: "6px 0" }}>
                  Send Your Load via Kerala Waterways
                </h1>
                <p style={{ color: "#666666", fontSize: "13px", maxWidth: "780px", margin: 0 }}>
                  Highway trucks are expensive and pollute heavily. Enter your load details to get the most economical route using Kerala’s backwaters and National Waterway 3.
                </p>
              </div>

              {/* Main Route Planner Grid */}
              <div className="route-planner-grid">
                {/* Left Side: Load Input Form */}
                <div className="route-input-panel">
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                    <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: "#f0f0f0", color: "#000000", display: "grid", placeItems: "center" }}>
                      <Package size={15} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0 }}>1. Enter Load & Route Details</h3>
                      <p style={{ margin: 0 }}>Select where to send your cargo</p>
                    </div>
                  </div>

                  {/* Quick Preset Corridors */}
                  <div style={{ marginBottom: "14px" }}>
                    <span style={{ fontSize: "10px", fontWeight: 700, color: "#666666", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: "6px" }}>
                      ⚡ Popular Kerala Multimodal Corridors
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {[
                        { label: "Palakkad ➔ Kollam", from: "Palakkad", to: "Kollam", desc: "Inland to Port" },
                        { label: "Thrissur ➔ Trivandrum", from: "Thrissur", to: "Thiruvananthapuram", desc: "Full Inland to Inland" },
                        { label: "Kozhikode ➔ Alappuzha", from: "Kozhikode", to: "Alappuzha", desc: "North Inland to Port" },
                        { label: "Idukki ➔ Kochi", from: "Idukki", to: "Kochi", desc: "High-range to Port" },
                      ].map((corridor) => (
                        <button
                          key={corridor.label}
                          type="button"
                          className="button button-secondary"
                          style={{
                            padding: "5px 9px",
                            fontSize: "11px",
                            fontWeight: 600,
                            borderRadius: "6px",
                            background: pickup === corridor.from && destination === corridor.to ? "#f0f0f0" : "#ffffff",
                            borderColor: pickup === corridor.from && destination === corridor.to ? "#000000" : "#e2e2e2",
                            color: pickup === corridor.from && destination === corridor.to ? "#000000" : "#666666",
                          }}
                          onClick={() => {
                            setPickup(corridor.from);
                            setDestination(corridor.to);
                            toast.info(`Loaded corridor: ${corridor.label}`, {
                              description: corridor.desc,
                            });
                          }}
                        >
                          📍 {corridor.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: "grid", gap: "14px" }}>
                    {/* Origin & Destination with Anywhere in Kerala Support */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div>
                        <label style={{ fontSize: "11px", fontWeight: 700, color: "#000000", display: "block" }}>
                          Dispatch From Anywhere (Origin)
                          <select
                            value={pickup}
                            onChange={(e) => setPickup(e.target.value)}
                            style={{ width: "100%", marginTop: "6px", padding: "9px 10px", borderRadius: "8px", border: "1px solid #cccccc", background: "#fff", fontSize: "12px", color: "#000000" }}
                          >
                            <optgroup label="🏭 Inland Hubs & Districts (Truck Connects to Port)">
                              <option value="Palakkad">Palakkad (KINFRA Industrial Zone)</option>
                              <option value="Thrissur">Thrissur (Central District Hub)</option>
                              <option value="Kozhikode">Kozhikode (North Malabar Hub)</option>
                              <option value="Kannur">Kannur (North Coastal)</option>
                              <option value="Malappuram">Malappuram (Inland Zone)</option>
                              <option value="Idukki">Idukki / Munnar (High-Ranges)</option>
                              <option value="Pathanamthitta">Pathanamthitta (Inland South)</option>
                              <option value="Thiruvananthapuram">Thiruvananthapuram (Capital Metro)</option>
                              <option value="Perumbavoor">Perumbavoor (Timber & Plywood Zone)</option>
                              <option value="Aluva">Aluva (Industrial Belt)</option>
                              <option value="Angamaly">Angamaly (Logistics Park)</option>
                              <option value="Chalakudy">Chalakudy (Inland Gateway)</option>
                              <option value="Thodupuzha">Thodupuzha (Spices & Rubber Hub)</option>
                              <option value="Pala">Pala (Plantation Zone)</option>
                              <option value="Thiruvalla">Thiruvalla (Commercial Hub)</option>
                              <option value="Punalur">Punalur (Eastern Foothills)</option>
                              <option value="Attingal">Attingal (South Corridor)</option>
                              <option value="Kalpetta">Wayanad / Kalpetta (Hill Station)</option>
                              <option value="Kasaragod">Kasaragod (North Boundary)</option>
                            </optgroup>
                            <optgroup label="⚓ Waterway Port Terminals (Direct Berth)">
                              <option value="Kochi">Kochi (Waterway Terminal)</option>
                              <option value="Alappuzha">Alappuzha (Boat Terminal)</option>
                              <option value="Kollam">Kollam (Inland Port)</option>
                              <option value="Kottayam">Kottayam (River Wharf)</option>
                              <option value="Cherthala">Cherthala (Canal Terminus)</option>
                              <option value="Vaikom">Vaikom (Terminal)</option>
                              <option value="Changanacherry">Changanacherry (Waterway Jetty)</option>
                              <option value="Kayamkulam">Kayamkulam (Wharf)</option>
                            </optgroup>
                          </select>
                        </label>

                        {/* First-Mile Truck Assignment Callout */}
                        {routeCalculations.hasFirstMileTruck ? (
                          <div style={{ marginTop: "6px", fontSize: "10.5px", background: "#fef3c7", border: "1px solid #fde68a", color: "#92400e", padding: "6px 9px", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                            <Truck size={13} style={{ flexShrink: 0 }} />
                            <span>
                              <strong>1st-Mile Truck Assigned:</strong> {pickup} ➔ {routeCalculations.originPort.name} ({routeCalculations.leg1Truck?.distanceKm} km via {routeCalculations.leg1Truck?.assignedVehicle.code})
                            </span>
                          </div>
                        ) : (
                          <div style={{ marginTop: "6px", fontSize: "10.5px", background: "#d1fae5", border: "1px solid #a7f3d0", color: "#065f46", padding: "6px 9px", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                            <Ship size={13} style={{ flexShrink: 0 }} />
                            <span>
                              <strong>Direct Port Berth:</strong> Direct barge loading at {pickup} Port (0 km road haul)
                            </span>
                          </div>
                        )}
                      </div>

                      <div>
                        <label style={{ fontSize: "11px", fontWeight: 700, color: "#000000", display: "block" }}>
                          Deliver To Anywhere (Destination)
                          <select
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            style={{ width: "100%", marginTop: "6px", padding: "9px 10px", borderRadius: "8px", border: "1px solid #cccccc", background: "#fff", fontSize: "12px", color: "#000000" }}
                          >
                            <optgroup label="🏭 Inland Hubs & Districts (Truck Delivers from Port)">
                              <option value="Thiruvananthapuram">Thiruvananthapuram (Capital Metro)</option>
                              <option value="Palakkad">Palakkad (KINFRA Industrial Zone)</option>
                              <option value="Thrissur">Thrissur (Central District Hub)</option>
                              <option value="Kozhikode">Kozhikode (North Malabar Hub)</option>
                              <option value="Kannur">Kannur (North Coastal)</option>
                              <option value="Malappuram">Malappuram (Inland Zone)</option>
                              <option value="Idukki">Idukki / Munnar (High-Ranges)</option>
                              <option value="Pathanamthitta">Pathanamthitta (Inland South)</option>
                              <option value="Thiruvalla">Thiruvalla (Commercial Hub)</option>
                              <option value="Punalur">Punalur (Eastern Foothills)</option>
                              <option value="Attingal">Attingal (South Corridor)</option>
                              <option value="Neyyattinkara">Neyyattinkara (South)</option>
                              <option value="Perumbavoor">Perumbavoor (Timber & Plywood)</option>
                              <option value="Aluva">Aluva (Industrial Belt)</option>
                              <option value="Angamaly">Angamaly (Logistics Park)</option>
                              <option value="Thodupuzha">Thodupuzha (Spices & Rubber Hub)</option>
                              <option value="Pala">Pala (Plantation Zone)</option>
                            </optgroup>
                            <optgroup label="⚓ Waterway Port Terminals (Direct Berth)">
                              <option value="Alappuzha">Alappuzha (Boat Terminal)</option>
                              <option value="Kollam">Kollam (Inland Port)</option>
                              <option value="Kochi">Kochi (Waterway Terminal)</option>
                              <option value="Kottayam">Kottayam (River Wharf)</option>
                              <option value="Cherthala">Cherthala (Canal Terminus)</option>
                              <option value="Vaikom">Vaikom (Terminal)</option>
                              <option value="Changanacherry">Changanacherry (Waterway Jetty)</option>
                              <option value="Kayamkulam">Kayamkulam (Wharf)</option>
                            </optgroup>
                          </select>
                        </label>

                        {/* Last-Mile Truck Delivery Callout */}
                        {routeCalculations.hasLastMileTruck ? (
                          <div style={{ marginTop: "6px", fontSize: "10.5px", background: "#fef3c7", border: "1px solid #fde68a", color: "#92400e", padding: "6px 9px", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                            <Truck size={13} style={{ flexShrink: 0 }} />
                            <span>
                              <strong>Last-Mile Delivery Truck:</strong> {routeCalculations.destPort.name} ➔ {destination} ({routeCalculations.leg3Truck?.distanceKm} km via {routeCalculations.leg3Truck?.assignedVehicle.code})
                            </span>
                          </div>
                        ) : (
                          <div style={{ marginTop: "6px", fontSize: "10.5px", background: "#d1fae5", border: "1px solid #a7f3d0", color: "#065f46", padding: "6px 9px", borderRadius: "6px", display: "flex", alignItems: "center", gap: "6px" }}>
                            <Ship size={13} style={{ flexShrink: 0 }} />
                            <span>
                              <strong>Direct Berth Delivery:</strong> Unloads directly at {destination} Terminal berth
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "12px" }}>
                      <label style={{ fontSize: "11px", fontWeight: 700, color: "#000000" }}>
                        Cargo Type
                        <select
                          value={cargoType}
                          onChange={(e) => setCargoType(e.target.value)}
                          style={{ width: "100%", marginTop: "6px", padding: "9px 10px", borderRadius: "8px", border: "1px solid #cccccc", background: "#fff", fontSize: "12px", color: "#000000" }}
                        >
                          <option value="Cement">Cement & Construction</option>
                          <option value="Grains & Rice">Grains & Agricultural Produce</option>
                          <option value="Bricks & Sand">Bricks, Tiles & Sand</option>
                          <option value="Timber Logs">Timber & Plywood</option>
                          <option value="Coir & Rubber">Coir, Rubber & Latex</option>
                          <option value="General Packaged">General Palletized Goods</option>
                        </select>
                      </label>

                      <label style={{ fontSize: "11px", fontWeight: 700, color: "#000000" }}>
                        Load Weight (Tonnes)
                        <input
                          type="number"
                          min="5"
                          max="1500"
                          value={weightTonnes}
                          onChange={(e) => setWeightTonnes(Math.max(1, Number(e.target.value)))}
                          style={{ width: "100%", marginTop: "6px", padding: "9px 10px", borderRadius: "8px", border: "1px solid #cccccc", background: "#fff", fontSize: "12px", color: "#000000" }}
                        />
                      </label>
                    </div>

                    <label style={{ fontSize: "11px", fontWeight: 700, color: "#000000" }}>
                      Preferred Delivery Window
                      <input
                        type="text"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        placeholder="e.g. 15 Oct · 16:00"
                        style={{ width: "100%", marginTop: "6px", padding: "9px 10px", borderRadius: "8px", border: "1px solid #cccccc", background: "#fff", fontSize: "12px", color: "#000000" }}
                      />
                    </label>

                    {/* Uber-style Dashboard Feedback */}
                    <div style={{ background: "#ffffff", border: "1px solid #eeeeee", borderRadius: "8px", padding: "16px", marginTop: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.03)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#000000", fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>
                        <Sparkles size={15} /> Efficiency Dashboard
                      </div>
                      
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                        {/* Cost Comparison Bar Chart */}
                        <div style={{ background: "#f9f9f9", borderRadius: "6px", padding: "12px" }}>
                          <h4 style={{ margin: "0 0 10px", fontSize: "10px", color: "#666666", textTransform: "uppercase", letterSpacing: "0.5px" }}>Freight Cost</h4>
                          <div style={{ height: "100px", width: "100%" }}>
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={[
                                { name: 'Road', cost: routeCalculations.directRoad.cost },
                                { name: 'Water', cost: routeCalculations.totalMultimodalCost }
                              ]} layout="vertical" margin={{ top: 0, right: 20, left: -25, bottom: 0 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} style={{ fontSize: '10px', fill: '#666' }} />
                                <RechartsTooltip cursor={{fill: '#f0f0f0'}} formatter={(value) => `₹${value.toLocaleString()}`} contentStyle={{ fontSize: '11px', borderRadius: '4px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="cost" radius={[0, 4, 4, 0]} barSize={16}>
                                  {
                                    [
                                      { name: 'Road Only', cost: routeCalculations.directRoad.cost },
                                      { name: 'Waterway', cost: routeCalculations.totalMultimodalCost }
                                    ].map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={index === 0 ? "#cccccc" : "#000000"} />
                                    ))
                                  }
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          <div style={{ fontSize: "12px", color: "#000000", fontWeight: 700, marginTop: "8px" }}>
                            Save ₹{routeCalculations.savings.costSaved.toLocaleString()}
                          </div>
                        </div>

                        {/* CO2 Emissions Pie Chart */}
                        <div style={{ background: "#f9f9f9", borderRadius: "6px", padding: "12px" }}>
                          <h4 style={{ margin: "0 0 10px", fontSize: "10px", color: "#666666", textTransform: "uppercase", letterSpacing: "0.5px" }}>CO₂ Emissions (kg)</h4>
                          <div style={{ height: "100px", width: "100%" }}>
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <Pie
                                  data={[
                                    { name: 'Emitted', value: routeCalculations.totalMultimodalCo2Kg },
                                    { name: 'Avoided', value: routeCalculations.savings.co2SavedKg }
                                  ]}
                                  innerRadius={28}
                                  outerRadius={40}
                                  paddingAngle={2}
                                  dataKey="value"
                                  stroke="none"
                                >
                                  <Cell fill="#e0e0e0" />
                                  <Cell fill="#000000" />
                                </Pie>
                                <RechartsTooltip formatter={(value) => `${value.toLocaleString()}`} contentStyle={{ fontSize: '11px', borderRadius: '4px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" wrapperStyle={{ fontSize: '10px', color: '#666' }} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div style={{ fontSize: "12px", color: "#008a00", fontWeight: 700, marginTop: "8px" }}>
                            {routeCalculations.savings.co2SavedKg.toLocaleString()} kg Avoided
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      className="button button-primary"
                      style={{ padding: "12px", fontSize: "13px", marginTop: "4px" }}
                      onClick={handleBookLoad}
                    >
                      <Check size={16} /> Book This Economical Multimodal Route
                    </button>
                  </div>
                </div>

                {/* Right Side: Full Multimodal Interactive Route Map Interface */}
                <div className="route-result-panel" style={{ padding: "0", background: "transparent", border: "none", boxShadow: "none" }}>
                  <MultimodalRouteMap
                    route={routeCalculations}
                    pickupLocation={pickup}
                    destinationLocation={destination}
                  />
                </div>
              </div>

              {/* Active Broadcast Radar Card for Shipper */}
              {activeBroadcastOffer && (
                <div className="card" style={{ marginTop: "24px", padding: "20px 24px", background: "#000000", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "20px", flexWrap: "wrap", border: "1px solid #333333" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#1a1a1a", border: "1px solid #333", display: "grid", placeItems: "center", color: "#22c55e", position: "relative" }}>
                      <Radio size={22} className="animate-pulse" />
                    </div>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <strong style={{ fontSize: "16px", color: "#ffffff" }}>Broadcasting Load {activeBroadcastOffer.cargoRef}</strong>
                        <span style={{ background: "#22c55e", color: "#000000", fontSize: "10px", padding: "2px 8px", borderRadius: "4px", fontWeight: 800 }}>AWAITING ACCEPTANCE</span>
                      </div>
                      <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#cccccc" }}>
                        {activeBroadcastOffer.pickup} ➔ {activeBroadcastOffer.destination} · {activeBroadcastOffer.weightTonnes}T {activeBroadcastOffer.cargoType} · Dispatched to all boat captains & truck operators in Kerala.
                      </p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      className="button"
                      style={{ background: "#ffffff", color: "#000000", padding: "9px 16px", fontSize: "12px", fontWeight: 700 }}
                      onClick={() => {
                        setActiveTab("carrier");
                        setDriverAcceptModalOffer(activeBroadcastOffer);
                      }}
                    >
                      ⚡ Switch to Carrier & Accept as Driver
                    </button>
                    <button
                      className="button button-secondary"
                      style={{ background: "#222222", color: "#ffffff", border: "1px solid #444", padding: "9px 14px", fontSize: "12px" }}
                      onClick={() => setActiveBroadcastOffer(null)}
                    >
                      Hide Radar
                    </button>
                  </div>
                </div>
              )}

              {/* My Sent Loads List */}
              <div className="card table-card" style={{ marginTop: "24px" }}>
                <div className="card-header">
                  <div>
                    <div className="section-kicker">MY LOAD TRACKER</div>
                    <h2>Active & Sent Loads ({cargoList.length})</h2>
                  </div>
                </div>

                <div style={{ padding: "0 20px 18px" }}>
                  <div className="cargo-table">
                    <div className="cargo-head" style={{ gridTemplateColumns: "1.2fr 1.3fr 0.8fr 0.9fr 0.9fr 0.8fr" }}>
                      <span>LOAD REFERENCE</span>
                      <span>SUGGESTED ROUTE</span>
                      <span>WEIGHT & CARGO</span>
                      <span>DELIVERY ETA</span>
                      <span>COST & SAVINGS</span>
                      <span>STATUS</span>
                    </div>

                    {cargoList.map((item) => (
                      <div
                        className="cargo-row"
                        key={item.id}
                        style={{ gridTemplateColumns: "1.2fr 1.3fr 0.8fr 0.9fr 0.9fr 0.8fr" }}
                      >
                        <div className="cargo-ref">
                          <strong>{item.cargoRef}</strong>
                          <span>{item.ownerName}</span>
                        </div>

                        <div>
                          <strong style={{ color: "#000000", fontSize: "11px", display: "block" }}>
                            {item.pickup} ➔ {item.destination}
                          </strong>
                          <span style={{ fontSize: "9px", color: "#6e8e87" }}>{item.routeSummary}</span>
                        </div>

                        <div>
                          <strong style={{ color: "#1d3632", fontSize: "11px", display: "block" }}>
                            {item.weight} Tonnes
                          </strong>
                          <span style={{ fontSize: "9px", color: "#748882" }}>{item.cargoType}</span>
                        </div>

                        <div>
                          <span style={{ fontSize: "10px", color: "#314945", fontWeight: 600 }}>{item.deliveryDate}</span>
                        </div>

                        <div>
                          <strong style={{ color: "#1f6b62", fontSize: "11px", display: "block" }}>
                            ₹{item.waterwayCost.toLocaleString()}
                          </strong>
                          <span style={{ fontSize: "9px", color: "#368c7c", fontWeight: 700 }}>
                            Saved ₹{item.savings.toLocaleString()}
                          </span>
                        </div>

                        <div>
                          <span className={`status-chip ${item.status === "In transit" ? "moving" : "success"}`}>
                            <i /> {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              INTERFACE 2: TRANSPORT PARTNER ("Truck & Boat in One Platform")
             ───────────────────────────────────────────────────────────── */}
          {activeTab === "carrier" && (
            <div>
              {/* Headline Banner */}
              <div style={{ marginBottom: "22px" }}>
                <div className="eyebrow" style={{ color: "#000000" }}>
                  <Ship size={14} /> FLEET REGISTRATION & CARGO MATCHING
                </div>
                <h1 style={{ fontSize: "28px", color: "#000000", margin: "6px 0" }}>
                  Transport Partner Hub (Boats & Trucks)
                </h1>
                <p style={{ color: "#666666", fontSize: "13px", maxWidth: "780px", margin: 0 }}>
                  Register your water vessels (river barges, container boats) and road feeder trucks in one platform. Receive cargo loads and keep your fleet moving.
                </p>
              </div>

              {/* Incoming Dispatch Marketplace for Drivers */}
              {pendingDispatches.length > 0 && (
                <div className="card" style={{ marginBottom: "24px", border: "2px solid #000000", background: "#ffffff", overflow: "hidden" }}>
                  <div className="card-header" style={{ background: "#000000", color: "#ffffff", padding: "18px 24px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div style={{ width: "30px", height: "30px", borderRadius: "6px", background: "#22c55e", color: "#000000", display: "grid", placeItems: "center" }}>
                        <Zap size={16} />
                      </div>
                      <div>
                        <div className="section-kicker" style={{ color: "#22c55e" }}>LIVE DISPATCH OFFERS</div>
                        <h2 style={{ color: "#ffffff", margin: 0, fontSize: "18px" }}>
                          New Load Bookings Awaiting Driver Acceptance ({pendingDispatches.length})
                        </h2>
                      </div>
                    </div>
                    <div style={{ fontSize: "12px", color: "#a6a6a6" }}>
                      ⚡ Instant acceptance for Kerala boat captains & feeder truck drivers
                    </div>
                  </div>

                  <div style={{ padding: "18px 24px", display: "grid", gap: "14px" }}>
                    {pendingDispatches.map((offer) => (
                      <div
                        key={offer.id}
                        style={{
                          background: "#fbfbfb",
                          border: "1px solid #e2e2e2",
                          borderRadius: "10px",
                          padding: "16px 20px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "16px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ minWidth: "280px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                            <strong style={{ fontSize: "15px", color: "#000000" }}>{offer.cargoRef}</strong>
                            <span style={{ fontSize: "11px", background: "#eeeeee", padding: "2px 8px", borderRadius: "4px", color: "#333333", fontWeight: 600 }}>
                              {offer.cargoType} · {offer.weightTonnes} Tonnes
                            </span>
                            <span style={{ fontSize: "11px", color: "#0d8246", fontWeight: 700, background: "#e6f7ec", padding: "2px 8px", borderRadius: "4px" }}>
                              🌿 Avoids {offer.co2SavedKg.toLocaleString()}kg CO₂
                            </span>
                          </div>
                          <div style={{ fontSize: "13px", color: "#000000", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                            <span>{offer.pickup}</span>
                            <ArrowRight size={13} style={{ color: "#666" }} />
                            <span>{offer.destination}</span>
                          </div>
                          <div style={{ fontSize: "11px", color: "#666666", marginTop: "4px" }}>
                            Shipper: <strong>{offer.ownerName}</strong> · Delivery ETA: {offer.deliveryDate}
                          </div>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: "11px", color: "#666666", textTransform: "uppercase", fontWeight: 600 }}>Total Driver Payout</div>
                            <div style={{ fontSize: "22px", fontWeight: 700, color: "#000000" }}>
                              ₹{offer.waterwayCost.toLocaleString()}
                            </div>
                            <div style={{ fontSize: "10.5px", color: "#008a00", fontWeight: 600 }}>
                              🚢 Boat ₹{offer.boatPayout.toLocaleString()} + 🚛 Truck ₹{offer.truckPayout.toLocaleString()}
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              className="button button-primary"
                              style={{ padding: "10px 18px", fontSize: "12px", background: "#000000" }}
                              onClick={() => setDriverAcceptModalOffer(offer)}
                            >
                              <Check size={14} /> Review & Accept Offer
                            </button>
                            <button
                              type="button"
                              className="button button-secondary"
                              style={{ padding: "10px 14px", fontSize: "12px" }}
                              onClick={() => handleDriverDecline(offer.id)}
                              title="Decline Offer"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Registration Form Card */}
              <div className="partner-register-card">
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                  <div style={{ width: "32px", height: "32px", borderRadius: "9px", background: "#e0f2ed", color: "#1f6e66", display: "grid", placeItems: "center" }}>
                    <Plus size={18} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "16px", color: "#1d3a36" }}>Register a New Boat or Truck</h3>
                    <p style={{ margin: 0, fontSize: "11px", color: "#778b84" }}>
                      Provide your vehicle location, capacity, rate, and operational corridors
                    </p>
                  </div>
                </div>

                <form onSubmit={handleRegisterVehicle}>
                  {/* Select Vehicle Type Choice */}
                  <div className="type-selector-cards" style={{ padding: 0, marginBottom: "14px" }}>
                    <button
                      type="button"
                      className={`type-select-btn ${newVehType === "Boat" ? "selected" : ""}`}
                      onClick={() => {
                        setNewVehType("Boat");
                        setNewVehLocation("Kochi Waterway Terminal");
                        setNewVehCapacity(320);
                        setNewVehPrice(170);
                        setNewVehArea("Kochi – Alappuzha (NW-3)");
                      }}
                    >
                      <div className="vehicle-badge-type boat">
                        <Ship size={20} />
                      </div>
                      <div>
                        <strong>Inland Waterway Boat / Barge</strong>
                        <span>Barges, cruisers, river cargo boats for NW-3</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      className={`type-select-btn ${newVehType === "Truck" ? "selected" : ""}`}
                      onClick={() => {
                        setNewVehType("Truck");
                        setNewVehLocation("Kochi Port Berth");
                        setNewVehCapacity(25);
                        setNewVehPrice(42);
                        setNewVehArea("120 km radius from Kochi");
                      }}
                    >
                      <div className="vehicle-badge-type truck">
                        <Truck size={20} />
                      </div>
                      <div>
                        <strong>Road Logistics Truck</strong>
                        <span>First/last-mile container & feeder trucks</span>
                      </div>
                    </button>
                  </div>

                  {/* Form Input Fields */}
                  <div className="form-grid" style={{ padding: 0 }}>
                    <label>
                      Vehicle / Vessel Name
                      <input
                        type="text"
                        placeholder={newVehType === "Boat" ? "e.g. Vembanad Pioneer" : "e.g. Tata Signa 4825"}
                        value={newVehName}
                        onChange={(e) => setNewVehName(e.target.value)}
                        required
                      />
                    </label>

                    <label>
                      Registration Number / Code
                      <input
                        type="text"
                        placeholder={newVehType === "Boat" ? "e.g. B-128" : "e.g. KL-07-BQ-3456"}
                        value={newVehCode}
                        onChange={(e) => setNewVehCode(e.target.value)}
                      />
                    </label>

                    <label>
                      Current Location
                      <select
                        value={newVehLocation}
                        onChange={(e) => setNewVehLocation(e.target.value)}
                      >
                        {Object.keys(MAP_PORTS).map((city) => (
                          <option key={city} value={`${city} Terminal Hub`}>
                            {city} Terminal Hub
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Capacity (Tonnes)
                      <input
                        type="number"
                        min="1"
                        max="2000"
                        value={newVehCapacity}
                        onChange={(e) => setNewVehCapacity(Number(e.target.value))}
                        required
                      />
                    </label>

                    <label>
                      Operating Corridor / Area
                      <input
                        type="text"
                        placeholder={newVehType === "Boat" ? "e.g. Kochi ➔ Alappuzha ➔ Kollam" : "e.g. 100 km radius"}
                        value={newVehArea}
                        onChange={(e) => setNewVehArea(e.target.value)}
                      />
                    </label>

                    <label>
                      {newVehType === "Boat" ? "Rate (₹ / Tonne)" : "Rate (₹ / Km)"}
                      <input
                        type="number"
                        min="5"
                        value={newVehPrice}
                        onChange={(e) => setNewVehPrice(Number(e.target.value))}
                        required
                      />
                    </label>

                    <label>
                      Transport Operator / Agency Name
                      <input
                        type="text"
                        placeholder="e.g. Malabar Freight Carriers"
                        value={newVehOperator}
                        onChange={(e) => setNewVehOperator(e.target.value)}
                      />
                    </label>
                  </div>

                  <div style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end" }}>
                    <button type="submit" className="button button-primary" style={{ padding: "10px 20px" }}>
                      <Plus size={15} /> Add {newVehType} to Fleet
                    </button>
                  </div>
                </form>
              </div>

              {/* Fleet Management Cards with Filter */}
              <div className="card table-card">
                <div className="card-header">
                  <div>
                    <div className="section-kicker">ACTIVE FLEET ({filteredFleet.length})</div>
                    <h2>Registered Boats & Trucks in Kerala</h2>
                  </div>
                  <div style={{ fontSize: "11px", color: "#367d71", fontWeight: 700 }}>
                    {fleetList.filter((f) => f.availability === "Available").length} Ready for Dispatch
                  </div>
                </div>

                <div style={{ padding: "0 21px 20px" }}>
                  <div className="tab-filter-bar">
                    <div className="filter-pills">
                      {(["All", "Boats", "Trucks", "Available"] as const).map((tab) => (
                        <button
                          key={tab}
                          className={`filter-pill ${fleetFilter === tab ? "active" : ""}`}
                          onClick={() => setFleetFilter(tab)}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    <div className="search-input-wrap">
                      <Search size={14} />
                      <input
                        type="text"
                        placeholder="Search by code, vessel name, location..."
                        value={fleetSearch}
                        onChange={(e) => setFleetSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="vehicle-grid" style={{ padding: 0 }}>
                    {filteredFleet.map((v) => {
                      const isBoat = v.type === "Boat";
                      const loadPercent = Math.round((v.currentLoadTonnes / v.capacityTonnes) * 100);
                      return (
                        <div className="vehicle-card" key={v.id}>
                          <div className="vehicle-card-top">
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <div className={`vehicle-badge-type ${isBoat ? "boat" : "truck"}`}>
                                {isBoat ? <Ship size={18} /> : <Truck size={18} />}
                              </div>
                              <div className="vehicle-title">
                                <strong>{v.name}</strong>
                                <span>{v.code} · {v.subType}</span>
                              </div>
                            </div>
                            <span className={`status-chip ${v.availability === "Available" ? "success" : v.availability === "In transit" ? "moving" : "danger"}`}>
                              <i /> {v.availability}
                            </span>
                          </div>

                          <div className="vehicle-meta-grid">
                            <div>
                              <span>Current Location</span>
                              <strong>{v.location}</strong>
                            </div>
                            <div>
                              <span>Operating Area</span>
                              <strong>{v.operatingArea}</strong>
                            </div>
                            <div>
                              <span>Capacity & Load</span>
                              <strong>{v.currentLoadTonnes} / {v.capacityTonnes} Tonnes</strong>
                            </div>
                            <div>
                              <span>Operator</span>
                              <strong>{v.operator}</strong>
                            </div>
                          </div>

                          {/* Load bar */}
                          <div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "9px", color: "#8a9a94", marginBottom: "4px" }}>
                              <span>Load Utilization ({loadPercent}%)</span>
                              <span>{v.capacityTonnes - v.currentLoadTonnes}T Free</span>
                            </div>
                            <div className="load-bar" style={{ width: "100%", height: "6px" }}>
                              <i style={{ width: `${loadPercent}%`, background: isBoat ? "#3f9d8f" : "#d87f34" }} />
                            </div>
                          </div>

                          <div className="vehicle-footer">
                            <div className="vehicle-price-tag">
                              ₹{v.priceRate}
                              <small>{isBoat ? "/ Tonne" : "/ Km"}</small>
                            </div>

                            <button
                              className="button button-secondary"
                              style={{ padding: "5px 10px", fontSize: "10px" }}
                              onClick={() => toggleAvailability(v.id)}
                            >
                              {v.availability === "Available" ? "Mark Unavailable" : "Mark Available"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ─────────────────────────────────────────────────────────────
          SEPARATE LOGIN & SIGNUP PORTAL MODAL
         ───────────────────────────────────────────────────────────── */}
      {showAuthModal && (
        <div className="auth-overlay">
          <div className="auth-box">
            {/* Modal Header with User Type Choice */}
            <div className="auth-header">
              <button
                className="icon-button"
                style={{ position: "absolute", top: "16px", right: "16px", color: "#a5cfc6" }}
                onClick={() => setShowAuthModal(false)}
              >
                <X size={18} />
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <Waves size={18} color="#65d9c7" />
                <span style={{ fontSize: "10px", letterSpacing: "1px", textTransform: "uppercase", color: "#8ecac0", fontWeight: 700 }}>
                  KERALA WATERWAY OS AUTHENTICATION
                </span>
              </div>
              <h2>
                {authRole === "shipper"
                  ? authMode === "login"
                    ? "Shipper Sign In"
                    : "Create Shipper Account"
                  : authMode === "login"
                    ? "Transport Partner Sign In"
                    : "Register as Fleet Partner"}
              </h2>
              <p>
                {authRole === "shipper"
                  ? "For cargo owners, manufacturers & traders moving freight via waterways."
                  : "For boat, barge and truck owners operating transport services in Kerala."}
              </p>

              {/* SEPARATE USER TYPE SELECTOR TABS */}
              <div className="auth-role-tabs">
                <button
                  type="button"
                  className={`auth-role-btn ${authRole === "shipper" ? "active" : ""}`}
                  onClick={() => setAuthRole("shipper")}
                >
                  <div className="auth-role-icon">
                    <Package size={14} />
                  </div>
                  <div>
                    <div style={{ lineHeight: 1 }}>Cargo Shipper</div>
                    <small style={{ fontSize: "9px", opacity: 0.85, fontWeight: 500 }}>Send Cargo & Save</small>
                  </div>
                </button>

                <button
                  type="button"
                  className={`auth-role-btn ${authRole === "carrier" ? "active" : ""}`}
                  onClick={() => setAuthRole("carrier")}
                >
                  <div className="auth-role-icon">
                    <Ship size={14} />
                  </div>
                  <div>
                    <div style={{ lineHeight: 1 }}>Transport Partner</div>
                    <small style={{ fontSize: "9px", opacity: 0.85, fontWeight: 500 }}>Boats & Trucks</small>
                  </div>
                </button>
              </div>
            </div>

            {/* Modal Body with Login vs Signup Toggle & Tailored Forms */}
            <div className="auth-body">
              {/* Login vs Sign Up Mode Switch */}
              <div className="auth-mode-switch">
                <button
                  type="button"
                  className={`auth-mode-btn ${authMode === "login" ? "active" : ""}`}
                  onClick={() => setAuthMode("login")}
                >
                  <LogIn size={13} style={{ display: "inline", marginRight: "5px" }} />
                  Sign In
                </button>
                <button
                  type="button"
                  className={`auth-mode-btn ${authMode === "signup" ? "active" : ""}`}
                  onClick={() => setAuthMode("signup")}
                >
                  <UserPlus size={13} style={{ display: "inline", marginRight: "5px" }} />
                  Create Account
                </button>
              </div>

              {/* Form tailored for the active persona & mode */}
              <form onSubmit={handleAuthSubmit} className="auth-form">
                {authMode === "login" ? (
                  // LOGIN FORM
                  <>
                    <label>
                      {authRole === "shipper" ? "Work Email or Shipper ID" : "Operator Email or Fleet ID"}
                      <input
                        type="text"
                        placeholder={authRole === "shipper" ? "e.g. logistics@cochinbuilders.in" : "e.g. operations@bluecurrent.in"}
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                      />
                    </label>

                    <label>
                      Password
                      <input
                        type="password"
                        placeholder="••••••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </label>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "11px", color: "#66807a" }}>
                      <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                        <input type="checkbox" defaultChecked style={{ width: "auto", margin: 0 }} /> Remember me
                      </label>
                      <a href="#forgot" onClick={(e) => { e.preventDefault(); toast.info("Demo mode: click demo login or submit"); }} style={{ color: "#237e72", fontWeight: 600, textDecoration: "none" }}>
                        Forgot password?
                      </a>
                    </div>

                    <button type="submit" className="button button-primary" style={{ padding: "11px", fontSize: "13px", marginTop: "4px" }}>
                      <LogIn size={15} />
                      {authRole === "shipper" ? "Sign In as Shipper" : "Sign In as Fleet Partner"}
                    </button>
                  </>
                ) : (
                  // SIGN UP FORM
                  <>
                    {authRole === "shipper" ? (
                      // Shipper Specific Signup Fields
                      <>
                        <label>
                          Company / Shipper Organization Name
                          <input
                            type="text"
                            placeholder="e.g. Cochin Builders Ltd"
                            value={signupCompany}
                            onChange={(e) => setSignupCompany(e.target.value)}
                            required
                          />
                        </label>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                          <label>
                            Contact Person Name
                            <input
                              type="text"
                              placeholder="e.g. Anita Menon"
                              value={signupName}
                              onChange={(e) => setSignupName(e.target.value)}
                              required
                            />
                          </label>

                          <label>
                            Phone Number
                            <input
                              type="tel"
                              placeholder="+91 98470 12345"
                              value={signupPhone}
                              onChange={(e) => setSignupPhone(e.target.value)}
                            />
                          </label>
                        </div>

                        <label>
                          Work Email Address
                          <input
                            type="email"
                            placeholder="anita@cochinbuilders.in"
                            value={signupEmail}
                            onChange={(e) => setSignupEmail(e.target.value)}
                            required
                          />
                        </label>

                        <label>
                          Primary Kerala Shipping Hub
                          <select value={signupLocation} onChange={(e) => setSignupLocation(e.target.value)}>
                            {Object.keys(MAP_PORTS).map((city) => (
                              <option key={city} value={city}>
                                {city} Port / Terminal
                              </option>
                            ))}
                          </select>
                        </label>

                        <label>
                          Password
                          <input
                            type="password"
                            placeholder="Create a strong password"
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            required
                          />
                        </label>

                        <button type="submit" className="button button-primary" style={{ padding: "11px", fontSize: "13px", marginTop: "4px" }}>
                          <UserPlus size={15} /> Register Shipper Account
                        </button>
                      </>
                    ) : (
                      // Transport Partner Specific Signup Fields
                      <>
                        <label>
                          Transport Company / Agency Name
                          <input
                            type="text"
                            placeholder="e.g. Blue Current Logistics"
                            value={signupCompany}
                            onChange={(e) => setSignupCompany(e.target.value)}
                            required
                          />
                        </label>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                          <label>
                            Fleet Operator Name
                            <input
                              type="text"
                              placeholder="e.g. Ravi Kumar"
                              value={signupName}
                              onChange={(e) => setSignupName(e.target.value)}
                              required
                            />
                          </label>

                          <label>
                            Phone Number
                            <input
                              type="tel"
                              placeholder="+91 94471 98765"
                              value={signupPhone}
                              onChange={(e) => setSignupPhone(e.target.value)}
                            />
                          </label>
                        </div>

                        <label>
                          Operator Email Address
                          <input
                            type="email"
                            placeholder="operations@bluecurrent.in"
                            value={signupEmail}
                            onChange={(e) => setSignupEmail(e.target.value)}
                            required
                          />
                        </label>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                          <label>
                            Fleet Type Operated
                            <select
                              value={signupFleetType}
                              onChange={(e) => setSignupFleetType(e.target.value as any)}
                            >
                              <option value="Both">Both Boats & Trucks</option>
                              <option value="Boats">Waterway Boats / Barges Only</option>
                              <option value="Trucks">Road Trucks Only</option>
                            </select>
                          </label>

                          <label>
                            Home Berth / Port
                            <select value={signupLocation} onChange={(e) => setSignupLocation(e.target.value)}>
                              {Object.keys(MAP_PORTS).map((city) => (
                                <option key={city} value={`${city} Terminal`}>
                                  {city} Terminal
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <label>
                          Password
                          <input
                            type="password"
                            placeholder="Create a strong password"
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            required
                          />
                        </label>

                        <button type="submit" className="button button-primary" style={{ padding: "11px", fontSize: "13px", marginTop: "4px" }}>
                          <Ship size={15} /> Register Fleet Partner Account
                        </button>
                      </>
                    )}
                  </>
                )}
              </form>

              {/* Instant One-Click Demo Login Banner */}
              <div className="auth-demo-banner">
                <div>
                  <span style={{ display: "block" }}>Want to test immediately?</span>
                  <small style={{ color: "#618b82", fontSize: "10px" }}>
                    Sign in with 1 click using verified demo credentials
                  </small>
                </div>
                <button
                  type="button"
                  className="auth-demo-btn"
                  onClick={() => handleDemoLogin(authRole)}
                >
                  ⚡ Instant Demo {authRole === "shipper" ? "Shipper" : "Fleet"} Login
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          POPUP 1: UBER-STYLE DRIVER ACCEPTANCE MODAL (Truck & Boat)
         ───────────────────────────────────────────────────────────── */}
      {driverAcceptModalOffer && (
        <div className="dispatch-modal-overlay">
          <div className="dispatch-modal-box">
            {/* Modal Header */}
            <div className="dispatch-modal-header">
              <button
                className="icon-button"
                style={{ position: "absolute", top: "18px", right: "18px", color: "#ffffff" }}
                onClick={() => setDriverAcceptModalOffer(null)}
              >
                <X size={20} />
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <span className="live-tag" style={{ background: "#22c55e", color: "#000000" }}>
                  <Zap size={12} style={{ display: "inline" }} /> INCOMING DISPATCH OFFER
                </span>
                <span style={{ fontSize: "12px", color: "#a6a6a6" }}>
                  Ref: {driverAcceptModalOffer.cargoRef}
                </span>
              </div>

              <h2 style={{ fontSize: "24px", margin: "4px 0", color: "#ffffff" }}>
                {driverAcceptModalOffer.pickup} ➔ {driverAcceptModalOffer.destination}
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#cccccc" }}>
                Shipper: <strong>{driverAcceptModalOffer.ownerName}</strong> ({driverAcceptModalOffer.shipperName})
              </p>
            </div>

            {/* Modal Body */}
            <div className="dispatch-modal-body">
              {/* Load Payout Highlight Banner */}
              <div style={{ background: "#000000", color: "#ffffff", borderRadius: "10px", padding: "18px 22px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <div>
                  <span style={{ fontSize: "11px", color: "#a6a6a6", textTransform: "uppercase", fontWeight: 600 }}>Total Fleet Earnings</span>
                  <div style={{ fontSize: "28px", fontWeight: 700, color: "#ffffff" }}>
                    ₹{driverAcceptModalOffer.waterwayCost.toLocaleString()}
                  </div>
                  <span style={{ fontSize: "12px", color: "#22c55e" }}>
                    🌿 Avoids {driverAcceptModalOffer.co2SavedKg.toLocaleString()} kg carbon emission
                  </span>
                </div>
                <div style={{ textAlign: "right", borderLeft: "1px solid #333", paddingLeft: "20px" }}>
                  <div style={{ fontSize: "11px", color: "#cccccc", marginBottom: "4px" }}>
                    🚢 Boat: <strong>₹{driverAcceptModalOffer.boatPayout.toLocaleString()}</strong>
                  </div>
                  <div style={{ fontSize: "11px", color: "#cccccc" }}>
                    🚛 Truck: <strong>₹{driverAcceptModalOffer.truckPayout.toLocaleString()}</strong>
                  </div>
                </div>
              </div>

              {/* Multimodal Legs Route Breakdown */}
              <div style={{ marginBottom: "20px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#666666", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
                  Multimodal Route Legs
                </span>

                {driverAcceptModalOffer.leg1Truck && (
                  <div className="dispatch-leg-card">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div className="dispatch-leg-icon truck">
                        <Truck size={18} />
                      </div>
                      <div>
                        <strong style={{ fontSize: "13px", color: "#000000", display: "block" }}>
                          Leg 1: Road Feeder Truck ({driverAcceptModalOffer.leg1Truck.distanceKm} km)
                        </strong>
                        <span style={{ fontSize: "11px", color: "#666666" }}>
                          Pickup at {driverAcceptModalOffer.leg1Truck.from} ➔ Transfer to {driverAcceptModalOffer.leg1Truck.to}
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#000000" }}>
                      ₹{driverAcceptModalOffer.leg1Truck.cost.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="dispatch-leg-card" style={{ borderColor: "#000000", background: "#f5fbf8" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div className="dispatch-leg-icon boat">
                      <Ship size={18} />
                    </div>
                    <div>
                      <strong style={{ fontSize: "13px", color: "#000000", display: "block" }}>
                        Leg 2: Inland Waterway Barge ({driverAcceptModalOffer.boatLeg.distanceKm} km via NW-3)
                      </strong>
                      <span style={{ fontSize: "11px", color: "#006633", fontWeight: 600 }}>
                        {driverAcceptModalOffer.boatLeg.originPort} ➔ {driverAcceptModalOffer.boatLeg.destPort}
                      </span>
                    </div>
                  </div>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "#000000" }}>
                    ₹{driverAcceptModalOffer.boatLeg.cost.toLocaleString()}
                  </span>
                </div>

                {driverAcceptModalOffer.leg3Truck && (
                  <div className="dispatch-leg-card">
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div className="dispatch-leg-icon truck">
                        <Truck size={18} />
                      </div>
                      <div>
                        <strong style={{ fontSize: "13px", color: "#000000", display: "block" }}>
                          Leg 3: Last-Mile Delivery Truck ({driverAcceptModalOffer.leg3Truck.distanceKm} km)
                        </strong>
                        <span style={{ fontSize: "11px", color: "#666666" }}>
                          {driverAcceptModalOffer.leg3Truck.from} ➔ Final Delivery at {driverAcceptModalOffer.leg3Truck.to}
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#000000" }}>
                      ₹{driverAcceptModalOffer.leg3Truck.cost.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Cargo Specifications */}
              <div className="receipt-meta-grid" style={{ marginBottom: "20px" }}>
                <div>
                  <span>Cargo Type</span>
                  <strong>{driverAcceptModalOffer.cargoType}</strong>
                </div>
                <div>
                  <span>Total Weight</span>
                  <strong>{driverAcceptModalOffer.weightTonnes} Tonnes</strong>
                </div>
                <div>
                  <span>Required Delivery ETA</span>
                  <strong>{driverAcceptModalOffer.deliveryDate}</strong>
                </div>
                <div>
                  <span>Road Route Comparison</span>
                  <strong style={{ color: "#990000" }}>₹{driverAcceptModalOffer.roadCost.toLocaleString()} (High Cost)</strong>
                </div>
              </div>

              {/* Fleet Assignment Selectors */}
              <div style={{ background: "#f6f6f6", border: "1px solid #e5e5e5", borderRadius: "8px", padding: "16px", marginBottom: "24px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#000000", textTransform: "uppercase", display: "block", marginBottom: "12px" }}>
                  Confirm Vehicle & Vessel Assignment
                </span>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={{ fontSize: "11px", color: "#555" }}>
                      Assign Waterway Vessel (Boat)
                    </label>
                    <select
                      value={driverSelectedBoat}
                      onChange={(e) => setDriverSelectedBoat(e.target.value)}
                      style={{ marginTop: "4px", padding: "8px 10px", fontSize: "12px" }}
                    >
                      {fleetList.filter(f => f.type === "Boat").map(boat => (
                        <option key={boat.id} value={boat.code}>
                          🚢 {boat.name} ({boat.code} - {boat.capacityTonnes}T)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: "11px", color: "#555" }}>
                      Assign Feeder / Delivery Truck
                    </label>
                    <select
                      value={driverSelectedTruck}
                      onChange={(e) => setDriverSelectedTruck(e.target.value)}
                      style={{ marginTop: "4px", padding: "8px 10px", fontSize: "12px" }}
                    >
                      {fleetList.filter(f => f.type === "Truck").map(truck => (
                        <option key={truck.id} value={truck.code}>
                          🚛 {truck.name} ({truck.code} - {truck.capacityTonnes}T)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px" }}>
                <button
                  type="button"
                  className="button button-primary"
                  style={{ padding: "14px", fontSize: "14px", background: "#000000" }}
                  onClick={() => handleDriverAccept(driverAcceptModalOffer, driverSelectedBoat, driverSelectedTruck)}
                >
                  <Check size={18} /> Accept Load & Start Dispatch
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  style={{ padding: "14px 20px", fontSize: "14px" }}
                  onClick={() => handleDriverDecline(driverAcceptModalOffer.id)}
                >
                  Decline
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          POPUP 2: SHIPPER OFFICIAL BOOKING RECEIPT (After Acceptance)
         ───────────────────────────────────────────────────────────── */}
      {shipperReceiptOffer && (
        <div className="dispatch-modal-overlay">
          <div className="dispatch-modal-box">
            {/* Header */}
            <div className="dispatch-modal-header" style={{ background: "#000000" }}>
              <button
                className="icon-button"
                style={{ position: "absolute", top: "18px", right: "18px", color: "#ffffff" }}
                onClick={() => setShipperReceiptOffer(null)}
              >
                <X size={20} />
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <span className="live-tag" style={{ background: "#22c55e", color: "#000000" }}>
                  <CheckCircle2 size={12} style={{ display: "inline" }} /> BOOKING CONFIRMED & DISPATCHED
                </span>
                <span style={{ fontSize: "12px", color: "#cccccc" }}>
                  Waybill: {shipperReceiptOffer.cargoRef}
                </span>
              </div>

              <h2 style={{ fontSize: "24px", margin: "4px 0", color: "#ffffff" }}>
                Driver Accepted Your Load!
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#cccccc" }}>
                Your eco-friendly waterway & truck multimodal dispatch is officially active.
              </p>
            </div>

            {/* Receipt Body */}
            <div className="dispatch-modal-body">
              <div className="receipt-header-banner">
                <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#22c55e", color: "#000000", display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <strong style={{ fontSize: "14px", color: "#0f5132", display: "block" }}>
                    Verified Carrier Partner: {shipperReceiptOffer.acceptedByCarrier}
                  </strong>
                  <span style={{ fontSize: "12px", color: "#155724" }}>
                    Accepted at {shipperReceiptOffer.acceptedAt} · Gate Pass Generated & Ready for Loading
                  </span>
                </div>
              </div>

              {/* Assigned Fleet Highlight */}
              <div style={{ background: "#f8f8f8", border: "1px solid #e5e5e5", borderRadius: "8px", padding: "16px", marginBottom: "20px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#666666", textTransform: "uppercase", display: "block", marginBottom: "10px" }}>
                  Assigned Fleet & Captains
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "6px", background: "#000000", color: "#ffffff", display: "grid", placeItems: "center" }}>
                      <Ship size={18} />
                    </div>
                    <div>
                      <strong style={{ fontSize: "13px", color: "#000000", display: "block" }}>
                        {shipperReceiptOffer.assignedBoatName}
                      </strong>
                      <span style={{ fontSize: "11px", color: "#666666" }}>
                        Code: {shipperReceiptOffer.assignedBoatCode} · NW-3 Canal
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "6px", background: "#eeeeee", color: "#000000", display: "grid", placeItems: "center" }}>
                      <Truck size={18} />
                    </div>
                    <div>
                      <strong style={{ fontSize: "13px", color: "#000000", display: "block" }}>
                        {shipperReceiptOffer.assignedTruckName}
                      </strong>
                      <span style={{ fontSize: "11px", color: "#666666" }}>
                        Code: {shipperReceiptOffer.assignedTruckCode} · Feeder Route
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary Details Grid */}
              <div className="receipt-meta-grid">
                <div>
                  <span>Origin (Pickup)</span>
                  <strong>{shipperReceiptOffer.pickup}</strong>
                </div>
                <div>
                  <span>Destination (Delivery)</span>
                  <strong>{shipperReceiptOffer.destination}</strong>
                </div>
                <div>
                  <span>Cargo & Weight</span>
                  <strong>{shipperReceiptOffer.weightTonnes}T · {shipperReceiptOffer.cargoType}</strong>
                </div>
                <div>
                  <span>Delivery Schedule</span>
                  <strong>{shipperReceiptOffer.deliveryDate}</strong>
                </div>
                <div>
                  <span>Total Freight Cost</span>
                  <strong style={{ color: "#000000", fontSize: "15px" }}>₹{shipperReceiptOffer.waterwayCost.toLocaleString()}</strong>
                </div>
                <div>
                  <span>Net Savings</span>
                  <strong style={{ color: "#008a00", fontSize: "15px" }}>Saved ₹{shipperReceiptOffer.savings.toLocaleString()}</strong>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <button
                  type="button"
                  className="button button-primary"
                  style={{ padding: "12px", fontSize: "13px" }}
                  onClick={() => {
                    setShipperReceiptOffer(null);
                    setActiveTab("shipper");
                    toast.success("Navigated to active load tracker");
                  }}
                >
                  <PackageCheck size={16} /> View in My Active Loads
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  style={{ padding: "12px", fontSize: "13px" }}
                  onClick={() => {
                    toast.success("Consignment Waybill & QR Downloaded", {
                      description: `Waybill PDF for ${shipperReceiptOffer.cargoRef} saved.`,
                    });
                  }}
                >
                  <Download size={16} /> Download Waybill PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Dispatch Chatbot (Bottom-Right Corner) */}
      <DispatchChatbot
        onApplyDispatch={(route) => {
          setPickup(route.pickup);
          setDestination(route.destination);
          if (route.cargoType) setCargoType(route.cargoType);
          if (route.weightTonnes) setWeightTonnes(route.weightTonnes);
          setActiveTab("shipper");
          setTimeout(() => {
            const panel = document.getElementById("shipper-panel");
            if (panel) {
              panel.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }, 100);
        }}
      />
    </div>
  );
}
