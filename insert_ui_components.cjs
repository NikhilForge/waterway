const fs = require('fs');

let content = fs.readFileSync('client/src/App.tsx', 'utf8');

// 1. Update Carrier Role Button in Header to include notification badge
const oldRolePills = `            <button
              className={\`role-pill \${activeTab === "carrier" ? "active" : ""}\`}
              onClick={() => setActiveTab("carrier")}
              style={{ padding: "8px 18px", fontSize: "12px" }}
            >
              <Ship size={15} />
              <span>Transport Fleet (Boat & Truck)</span>
            </button>`;

const newRolePills = `            <button
              className={\`role-pill \${activeTab === "carrier" ? "active" : ""}\`}
              onClick={() => setActiveTab("carrier")}
              style={{ padding: "8px 18px", fontSize: "12px", position: "relative" }}
            >
              <Ship size={15} />
              <span>Transport Fleet (Boat & Truck)</span>
              {pendingDispatches.length > 0 && (
                <span style={{ marginLeft: "6px", background: "#ef4444", color: "#ffffff", fontSize: "10px", padding: "1px 7px", borderRadius: "10px", fontWeight: 700 }}>
                  {pendingDispatches.length} New Offer
                </span>
              )}
            </button>`;

if (content.includes(oldRolePills)) {
  content = content.replace(oldRolePills, newRolePills);
}

// 2. Add Broadcast Bar right below </header>
const oldHeaderEnd = `        </header>

        {/* Workspace Body */}`;

const newHeaderEnd = `        </header>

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

        {/* Workspace Body */}`;

if (content.includes(oldHeaderEnd)) {
  content = content.replace(oldHeaderEnd, newHeaderEnd);
}

// 3. Add Live Broadcasting card in Shipper view above My Sent Loads List
const oldMySentLoads = `              {/* My Sent Loads List */}
              <div className="card table-card" style={{ marginTop: "24px" }}>`;

const newMySentLoads = `              {/* Active Broadcast Radar Card for Shipper */}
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
              <div className="card table-card" style={{ marginTop: "24px" }}>`;

if (content.includes(oldMySentLoads)) {
  content = content.replace(oldMySentLoads, newMySentLoads);
}

// 4. Add Incoming Dispatch Marketplace in Carrier view
const oldCarrierTop = `          {activeTab === "carrier" && (
            <div>
              {/* Headline Banner */}
              <div style={{ marginBottom: "22px" }}>
                <div className="eyebrow" style={{ color: "#25697a" }}>
                  <Ship size={14} /> FLEET REGISTRATION & CARGO MATCHING
                </div>
                <h1 style={{ fontSize: "28px", color: "#000000", margin: "6px 0" }}>
                  Transport Partner Hub (Boats & Trucks)
                </h1>
                <p style={{ color: "#666666", fontSize: "13px", maxWidth: "780px", margin: 0 }}>
                  Register your water vessels (river barges, container boats) and road feeder trucks in one platform. Receive cargo loads and keep your fleet moving.
                </p>
              </div>`;

const newCarrierTop = `          {activeTab === "carrier" && (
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
              )}`;

if (content.includes(oldCarrierTop)) {
  content = content.replace(oldCarrierTop, newCarrierTop);
}

// 5. Append the 3 Modals right before the last </div>
const modalCode = `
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
                      description: \`Waybill PDF for \${shipperReceiptOffer.cargoRef} saved.\`,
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
`;

content = content.replace('    </div>\n  );\n}\n', modalCode + '\n    </div>\n  );\n}\n');

fs.writeFileSync('client/src/App.tsx', content, 'utf8');
console.log("Successfully inserted UI components & modals");
