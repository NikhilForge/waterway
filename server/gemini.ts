import { Request, Response } from "express";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

const MODEL_NAME = "gemini-3.5-flash";

const SYSTEM_INSTRUCTION = `You are the AI Dispatch Logistics Advisor for Kerala Waterway OS — India's premier inland multimodal freight platform operating along National Waterway 3 (NW-3) and connecting road networks across Kerala.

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
     - Cost: Waterway bulk freight tariff is ~₹2.85/tonne-km vs Road tariff ~₹5.85/tonne-km. For small loads (<30T), double handling and crane fees make road cheaper; for large loads (≥50-100T), waterways offer 30-55% cost savings!
     - Carbon & Environmental: Waterway emits ~70% less CO2 per tonne-km than diesel trucks on congested Kerala highways.
     - Cargo Suitability: Cement/sugar/moisture-sensitive vs bulk aggregate/tiles/steel/machinery/timber/fertilizer.
3. Recommend the **Better Approach**:
   - Provide a decisive, clear verdict: "Recommend Waterway (Multimodal)" OR "Recommend Direct Road".
   - Explain the exact reasoning:
     - Recommend Waterway if: Load is medium/heavy (≥40-50T), cargo is moisture-safe or containerized, and origin/destination are along or reasonably close to NW-3 ports (Kottapuram, Aluva, Kochi, Vaikom, Cherthala, Alappuzha, Changanacherry, Kayamkulam, Kollam), prioritizing massive cost & carbon savings.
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

export async function handleGeminiChat(req: Request, res: Response) {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

    // Build conversation contents
    const contents: Array<{ role?: string; parts: Array<{ text: string }> }> = [];

    // Include prior chat history if provided
    if (Array.isArray(history)) {
      for (const item of history.slice(-8)) {
        if (item.role && item.text) {
          contents.push({
            role: item.role === "user" ? "user" : "model",
            parts: [{ text: item.text }],
          });
        }
      }
    }

    // Add current user message
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4096,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("[Gemini API Error]", response.status, errText);
      return res.status(response.status).json({
        error: `Gemini API error: ${response.status}`,
        details: errText,
      });
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    const replyText =
      candidate?.content?.parts?.[0]?.text ||
      "I'm sorry, I couldn't generate a dispatch recommendation right now. Please try again.";

    // Extract DISPATCH_ROUTE_DATA if present
    let routeData = null;
    const jsonMatch =
      replyText.match(/```(?:json)?\s*(\{[\s\S]*?"pickup"[\s\S]*?\})\s*```/i) ||
      replyText.match(/(\{[\s\S]*?"pickup"\s*:\s*"[^"]+"\s*,\s*"destination"\s*:\s*"[^"]+"[\s\S]*?\})/i);

    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        routeData = (parsed as any)?.DISPATCH_ROUTE_DATA || parsed;
      } catch (e) {
        console.warn("Failed to parse dispatch route JSON:", e);
      }
    }

    // If still no routeData, attempt city detection from message
    if (!routeData) {
      const knownCities = [
        "Kochi", "Cochin", "Alappuzha", "Alleppey", "Kollam", "Quilon",
        "Kottayam", "Thrissur", "Trichur", "Thiruvananthapuram", "Trivandrum",
        "Palakkad", "Ernakulam", "Kozhikode", "Calicut", "Kannur",
        "Vaikom", "Cherthala", "Changanacherry", "Kayamkulam", "Aluva"
      ];
      const foundCities: string[] = [];
      for (const city of knownCities) {
        const regex = new RegExp(`\\b${city}\\b`, "i");
        if (regex.test(message) || regex.test(replyText)) {
          // Normalize names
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

        // Extract road and waterway km if mentioned in replyText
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
          verdictReason: isWaterRecommended
            ? "Waterway offers superior cost savings and lower carbon emissions for this corridor."
            : "Direct road provides faster delivery with no transshipment overhead for this load.",
        };
      }
    }

    // Cleaned message without raw JSON block
    const cleanedText = replyText
      .replace(/```(?:json)?\s*\{[\s\S]*?"pickup"[\s\S]*?\}\s*```/gi, "")
      .trim();

    return res.json({
      text: cleanedText || replyText,
      rawText: replyText,
      routeData,
      model: MODEL_NAME,
    });
  } catch (error: any) {
    console.error("[Gemini Chat Handler Error]", error);
    return res.status(500).json({
      error: "Internal server error processing dispatch chat",
      message: error?.message,
    });
  }
}
