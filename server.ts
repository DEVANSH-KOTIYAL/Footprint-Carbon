import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "history_db.json");

app.use(express.json());

// Initialize History Database file if not present
if (!fs.existsSync(DB_FILE)) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
  } catch (err) {
    console.error("Failed to initialize database file:", err);
  }
}

// Helper to interact with the database file securely
function readDatabase(): any[] {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data || "[]");
    }
  } catch (err) {
    console.error("Error reading database file:", err);
  }
  return [];
}

function writeDatabase(data: any[]) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}

// Lazy Gemini API Client initialization to avoid startup crashes if key is omitted
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
    console.warn("GEMINI_API_KEY is not configured or left as default. Using Rule Engine fallback.");
    return null;
  }
  if (!aiClient) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (err) {
      console.error("Failed to construct GoogleGenAI instance:", err);
      return null;
    }
  }
  return aiClient;
}

// Deterministic Action Rule Engine (Fallback)
function getRuleEngineActions(categories: Record<string, number>, largestCategory: string): any[] {
  if (largestCategory === "transport") {
    return [
      {
        title: "Transition Commuting Options",
        description: "Your transport footprint is substantial. Swapping just 2 commute days per week from single-passenger driving to train, subway, or bus travel decreases your annual transit footprint by roughly 15%. This leverages efficient urban transport networks.",
        impact: 420,
        effort: "Medium",
        category: "transport",
      },
      {
        title: "Incorporate Eco-Driving & Fleet Maintenance",
        description: "Improve fuel efficiency by keeping passenger tires properly inflated and driving at smooth, moderate speeds. Avoiding rapid acceleration and hard braking yields an instant 10% reduction in direct tailpipe gas emissions.",
        impact: 140,
        effort: "Low",
        category: "transport",
      },
      {
        title: "Shift Low-Distance Trips to Active Roll",
        description: "For errands or transit distances under 2.5 kilometers, actively choose bicycling, walking, or scooting. Leaving your gas-powered vehicle parked saves high startup emissions on cold engines.",
        impact: 190,
        effort: "Low",
        category: "transport",
      },
    ];
  } else if (largestCategory === "housing") {
    return [
      {
        title: "Upgrade to Smart LED Lighting",
        description: "Convert remaining high-heat halogen or traditional incandescent bulbs around your home to high-efficiency LEDs. LEDs use up to 80% less power and last 25 times longer, saving power plant drag directly.",
        impact: 160,
        effort: "Low",
        category: "housing",
      },
      {
        title: "Calibrate Thermostat Setpoints",
        description: "Lower the interior room heater by 1.5°C in cool seasons or raise air cooling by the same amount in warm months. This minimal adjustment optimizes home heat pump / furnace cycles.",
        impact: 290,
        effort: "Low",
        category: "housing",
      },
      {
        title: "Neutralize Standby Vampire Power",
        description: "Many home electronics draw standby wattage while turned 'off'. Plug entertainment units, office monitors, and consoles into smart power strips that completely isolate current when idle.",
        impact: 110,
        effort: "Low",
        category: "housing",
      },
    ];
  } else if (largestCategory === "diet") {
    return [
      {
        title: "Implement a Plant-Forward eating schedule",
        description: "Diet choices dictate vast land-use and agriculture carbon. Moving from red meat consumption to local vegetarian or vegan meals just 2 days a week stops heavy livestock carbon footprints.",
        impact: 340,
        effort: "Low",
        category: "diet",
      },
      {
        title: "Establish a No-Waste Meal Outline",
        description: "Design weekly shopping sheets based strictly on planned meals. Municipal landfills turn unused household food wastes into concentrated bio-gases, making food waste mitigation highly impactful.",
        impact: 140,
        effort: "Low",
        category: "diet",
      },
      {
        title: "Integrate Plant milks in Dairy replacements",
        description: "Subbing a portion of milk products for oat, almond, or soy options delivers up to 70% greenhouse gas reductions per serving. It also saves agricultural water resources.",
        impact: 120,
        effort: "Low",
        category: "diet",
      },
    ];
  } else {
    // consumption / general fallback
    return [
      {
        title: "Select Pre-loved Wardrobe Pieces",
        description: "Extend garment life and curb supply-chain emissions. Buying second-hand items saves manufacturing, dye-water, and transport costs. Refuse fast fashion to curb consumer supply streams.",
        impact: 250,
        effort: "Medium",
        category: "consumption",
      },
      {
        title: "Extend Hardware Replacement Interims",
        description: "Over 80% of consumer electronics (phones, tablets, PCs) carbon is spent during production. Delay upgrading fully functional smartphones or laptops by one additional year.",
        impact: 190,
        effort: "Low",
        category: "consumption",
      },
      {
        title: "Conduct Household Material Recovery",
        description: "Improve recycling streams for cardstocks, metal cans, and local plastics. Preventing recyclable clean material from entering general waste landfills drastically curbs localized footprints.",
        impact: 110,
        effort: "Low",
        category: "consumption",
      },
    ];
  }
}

// --- API ROUTES ---

// 1. Calculate endpoint: Optional help wrapper
app.post("/api/calculate", (req, res) => {
  const { transport, energy, diet, consumption } = req.body;
  
  // High fidelity calculations mirroring official scientific guides
  // 1. Transport Calculations (Annual kg CO2e)
  const carCommuteAnnual = (Number(transport.carDroveWeekly) || 0) * 52;
  let carFactor = 0.18; // Default Gasoline
  if (transport.carFuelType === "diesel") carFactor = 0.16;
  if (transport.carFuelType === "hybrid") carFactor = 0.10;
  if (transport.carFuelType === "electric") carFactor = 0.05;
  
  const transportCarTotal = carCommuteAnnual * carFactor;
  const transportBusTotal = (Number(transport.busDroveWeekly) || 0) * 52 * 0.06;
  const transportTrainTotal = (Number(transport.trainDroveWeekly) || 0) * 52 * 0.03;
  const transportShortFlights = (Number(transport.shortFlightsAnnual) || 0) * 150;
  const transportLongFlights = (Number(transport.longFlightsAnnual) || 0) * 120;
  const transportTotal = transportCarTotal + transportBusTotal + transportTrainTotal + transportShortFlights + transportLongFlights;
  
  // 2. Housing Energy Calculations
  let electricityUsageKwh = Number(energy.electricityKwh) || 0;
  if (energy.electricityInputType === "bill") {
    electricityUsageKwh = (Number(energy.electricityBill) || 0) / 0.15; // Convert from average $0.15/kWh rate
  }
  let electricalEmissions = electricityUsageKwh * 12 * 0.38; // US EPA aggregate factor (0.38 kg CO2e per kWh)
  const cleanEnergyFraction = (Number(energy.cleanEnergyOffset) || 0) / 100;
  electricalEmissions = electricalEmissions * (1 - cleanEnergyFraction);
  
  let gasUsageKwh = Number(energy.gasKwh) || 0;
  if (energy.gasInputType === "bill") {
    gasUsageKwh = (Number(energy.gasBill) || 0) / 0.10; // Convert from average $0.10/kWh gas billing rate
  }
  const gasEmissions = gasUsageKwh * 12 * 0.20; // UK DEFRA natural gas emission factor
  const energyTotal = electricalEmissions + gasEmissions;
  
  // 3. Diet Calculations (Annual footprint)
  let dietBase = 2500; // Moderate meat
  if (diet.dietStyle === "high-meat") dietBase = 3300;
  if (diet.dietStyle === "pescatarian") dietBase = 1900;
  if (diet.dietStyle === "vegetarian") dietBase = 1400;
  if (diet.dietStyle === "vegan") dietBase = 900;
  
  let wasteOffset = 0;
  if (diet.foodWaste === "high") wasteOffset = 300;
  if (diet.foodWaste === "low") wasteOffset = -150;
  const dietTotal = dietBase + wasteOffset;
  
  // 4. Consumption Calculations
  const lifestylePurchasesAnnual = (Number(consumption.lifestyleSpend) || 0) * 12 * 0.25; // standard dollar spending footprint factor
  let recyclingOffset = 100; // Average recycling emission profile
  if (consumption.recyclingStyle === "none") recyclingOffset = 400;
  if (consumption.recyclingStyle === "full") recyclingOffset = -100;
  const consumptionTotal = lifestylePurchasesAnnual + recyclingOffset;
  
  const grandTotal = Math.round(transportTotal + energyTotal + dietTotal + consumptionTotal);
  
  res.json({
    total: grandTotal,
    categories: {
      transport: Math.round(transportTotal),
      housing: Math.round(energyTotal),
      diet: Math.round(dietTotal),
      consumption: Math.round(consumptionTotal),
    },
  });
});

// 2. Obtain Personalized AI insights or Rule Engine fallback safely
app.post("/api/insights", async (req, res) => {
  const { categories, total, answers } = req.body;
  if (!categories || typeof total !== "number") {
    return res.status(400).json({ error: "Missing calculation data." });
  }

  // Identify highest emission category
  let largestCategory = "transport";
  let maxWeight = categories.transport || 0;
  for (const cat of ["housing", "diet", "consumption"]) {
    if ((categories[cat] || 0) > maxWeight) {
      maxWeight = categories[cat];
      largestCategory = cat;
    }
  }

  const aiClient = getGeminiClient();
  if (!aiClient) {
    // Offline / Rule Engine Fallback Mode
    const fallbackActions = getRuleEngineActions(categories, largestCategory);
    return res.json({ actions: fallbackActions, source: "rule-engine" });
  }

  try {
    const prompt = `
      You are an expert, friendly environmental scientist specializing in personal carbon optimization.
      Analyze the user's annual carbon footprint:
      Total Footprint: ${total} kg CO2e
      Categories:
      - Transport: ${categories.transport} kg CO2e
      - Housing/Energy: ${categories.housing} kg CO2e
      - Diet: ${categories.diet} kg CO2e
      - Goods & Style Consumption: ${categories.consumption} kg CO2e

      Form Details:
      - Car commute fuel type: ${answers?.carFuelType || "Gasoline"}
      - Car km per week commuter rate: ${answers?.carDroveWeekly || 0} km
      - Diet type choice: ${answers?.dietStyle || "moderate-meat"}
      - Waste profile: ${answers?.foodWaste || "average"}
      
      Generate exactly 3 personalized, highly actionable and mathematically realistic reduction goals.
      Ensure the generated actions heavily target the largest footprint source, which is especially: **${largestCategory}**.
      Provide calculated realistic savings (impact field) based on their actual emission numbers (keep values realistic, e.g., 50 kg to 800 kg CO2e, and the sum must not exceed the category's total).
    `;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional sustainability carbon coach. Always return valid, schema-compliant JSON of the actions list.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            actions: {
              type: Type.ARRAY,
              description: "Array of exactly 3 custom goals.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "Short proactive dynamic title (e.g. 'Offset Heating with smart curtains').",
                  },
                  description: {
                    type: Type.STRING,
                    description: "Quantified personal description. Address details they inputted directly.",
                  },
                  impact: {
                    type: Type.INTEGER,
                    description: "Estimated annual reduction in kg CO2e. Positive number representable.",
                  },
                  effort: {
                    type: Type.STRING,
                    enum: ["Low", "Medium", "High"],
                    description: "Targeted implementation challenge.",
                  },
                  category: {
                    type: Type.STRING,
                    enum: ["transport", "housing", "diet", "consumption"],
                    description: "Matching category classification.",
                  },
                },
                required: ["title", "description", "impact", "effort", "category"],
              },
            },
          },
          required: ["actions"],
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    if (parsed.actions && Array.isArray(parsed.actions)) {
      res.json({ actions: parsed.actions, source: "gemini" });
    } else {
      throw new Error("Invalid structure returned from Gemini model.");
    }
  } catch (error) {
    console.error("Gemini API calculation call failed, invoking Rule Engine:", error);
    const fallbackActions = getRuleEngineActions(categories, largestCategory);
    res.json({ actions: fallbackActions, source: "rule-engine" });
  }
});

// 3. Keep logs / tracking snaps for device identification
app.post("/api/history", (req, res) => {
  const { deviceId, categories, total } = req.body;
  if (!deviceId || !categories || typeof total !== "number") {
    return res.status(400).json({ error: "Missing state data for logging history." });
  }

  const database = readDatabase();
  const newSnapshot = {
    id: Math.random().toString(36).substring(7),
    deviceId,
    timestamp: new Date().toISOString(),
    categories,
    total,
  };

  database.push(newSnapshot);
  writeDatabase(database);

  res.json({ success: true, snapshot: newSnapshot });
});

app.get("/api/history", (req, res) => {
  const { deviceId } = req.query;
  if (!deviceId) {
    return res.status(400).json({ error: "Missing deviceId query parameter." });
  }

  const database = readDatabase();
  const filtered = database
    .filter((snap) => snap.deviceId === deviceId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  res.json({ success: true, history: filtered });
});

// Configure Vite or Static Production middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start the Express + Vite server:", err);
});
