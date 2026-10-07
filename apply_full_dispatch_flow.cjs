const fs = require('fs');

let content = fs.readFileSync('client/src/App.tsx', 'utf8');

// 1. Add new state variables
const stateHookTarget = `  // Load and Fleet State (Dummy data with instant updates)
  const [cargoList, setCargoList] = useState<CargoItem[]>(initialCargoList);
  const [fleetList, setFleetList] = useState<VehicleItem[]>(initialFleetList);`;

const newStates = `  // Load and Fleet State (Dummy data with instant updates)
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
  const [driverSelectedTruck, setDriverSelectedTruck] = useState<string>("TK-001");`;

if (!content.includes('pendingDispatches')) {
  content = content.replace(stateHookTarget, newStates);
}

// 2. Replace handleBookLoad and add driver acceptance handlers
const oldBookLoad = `  // Handle booking the suggested route
  function handleBookLoad() {
    const newCargo: CargoItem = {
      id: String(Date.now()),
      cargoRef: \`LD-2026-00\${cargoList.length + 45}\`,
      ownerName: currentUser?.companyName || "Your Organization",
      pickup,
      destination,
      cargoType,
      weight: weightTonnes,
      deliveryDate,
      waterwayCost: routeCalculations.totalMultimodalCost,
      roadCost: routeCalculations.directRoad.cost,
      savings: routeCalculations.savings.costSaved,
      co2SavedKg: routeCalculations.savings.co2SavedKg,
      status: "Booked",
      assignedVehicle: \`\${routeCalculations.leg2Boat.assignedVehicle.code} (\${routeCalculations.leg2Boat.assignedVehicle.name})\${
        routeCalculations.hasFirstMileTruck ? \` + Truck \${routeCalculations.leg1Truck?.assignedVehicle.code}\` : ""
      }\`,
      routeSummary: routeCalculations.routeDescription,
    };

    setCargoList([newCargo, ...cargoList]);
    toast.success("Eco-Waterway Multimodal Route Confirmed!", {
      description: \`Saved ₹\${routeCalculations.savings.costSaved.toLocaleString()} & avoided \${routeCalculations.savings.co2SavedKg.toLocaleString()} kg CO₂.\`,
    });
  }`;

const newBookLoadAndAcceptance = `  // Handle broadcasting a new dispatch request to Boat & Truck drivers
  function handleBookLoad() {
    const cargoRef = \`LD-2026-00\${cargoList.length + 45}\`;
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
    // Open the Driver Acceptance Popup when switching to carrier view
    setDriverAcceptModalOffer(offer);

    toast.info("📡 Dispatch Request Broadcasted!", {
      description: \`Offer \${cargoRef} sent to all active boat captains & truck operators in Kerala corridor. Waiting for acceptance...\`,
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
      assignedVehicle: \`\${assignedBoat.name} (\${assignedBoat.code}) + Truck \${assignedTruck.code}\`,
      routeSummary: offer.routeSummary,
    };

    setCargoList((prev) => [newCargo, ...prev.filter((c) => c.cargoRef !== offer.cargoRef)]);
    setPendingDispatches((prev) => prev.filter((p) => p.id !== offer.id));
    setDriverAcceptModalOffer(null);
    setActiveBroadcastOffer(null);
    setShipperReceiptOffer(acceptedOffer);

    toast.success("✅ Load Dispatch Accepted & Assigned to Fleet!", {
      description: \`You accepted \${offer.cargoRef}. Assigned to \${assignedBoat.name} & \${assignedTruck.name}. Consignment note sent to \${offer.ownerName}.\`,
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
  }`;

if (content.includes('function handleBookLoad()')) {
  content = content.replace(oldBookLoad, newBookLoadAndAcceptance);
}

fs.writeFileSync('client/src/App.tsx', content, 'utf8');
console.log("Updated state & handlers");
