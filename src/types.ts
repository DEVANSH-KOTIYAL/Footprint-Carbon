export interface TransportInput {
  carDroveWeekly: number;
  carFuelType: "gasoline" | "diesel" | "hybrid" | "electric" | "none";
  busDroveWeekly: number;
  trainDroveWeekly: number;
  shortFlightsAnnual: number;
  longFlightsAnnual: number;
}

export interface HousingInput {
  electricityInputType: "bill" | "usage";
  electricityBill: number; // in $/month
  electricityKwh: number; // in kWh/month
  cleanEnergyOffset: number; // percentage (0-100)
  gasInputType: "bill" | "usage";
  gasBill: number; // in $/month
  gasKwh: number; // in kWh/month
}

export interface DietInput {
  dietStyle: "high-meat" | "moderate-meat" | "pescatarian" | "vegetarian" | "vegan";
  foodWaste: "high" | "average" | "low";
}

export interface ConsumptionInput {
  lifestyleSpend: number; // $/month on luxury/shopping
  recyclingStyle: "none" | "partial" | "full";
}

export interface CarbonCalculatorState {
  transport: TransportInput;
  energy: HousingInput;
  diet: DietInput;
  consumption: ConsumptionInput;
}

export interface CalculationResult {
  total: number;
  categories: {
    transport: number;
    housing: number;
    diet: number;
    consumption: number;
  };
}

export interface ReductionAction {
  title: string;
  description: string;
  impact: number; // in kg CO2e saved
  effort: "Low" | "Medium" | "High";
  category: "transport" | "housing" | "diet" | "consumption";
}

export interface SnapshotHistory {
  id: string;
  deviceId: string;
  timestamp: string;
  categories: {
    transport: number;
    housing: number;
    diet: number;
    consumption: number;
  };
  total: number;
}
