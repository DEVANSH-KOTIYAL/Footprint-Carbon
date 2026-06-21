import React, { useState } from "react";
import { CarbonCalculatorState } from "../types";
import { Car, Home, Flame, ShoppingBag, ArrowRight } from "lucide-react";

interface FootprintFormProps {
  onCalculate: (values: CarbonCalculatorState) => void;
  loading: boolean;
}

export default function FootprintForm({ onCalculate, loading }: FootprintFormProps) {
  // Master state for the inputs
  const [inputs, setInputs] = useState<CarbonCalculatorState>({
    transport: {
      carDroveWeekly: 80,
      carFuelType: "gasoline",
      busDroveWeekly: 20,
      trainDroveWeekly: 10,
      shortFlightsAnnual: 2,
      longFlightsAnnual: 0,
    },
    energy: {
      electricityInputType: "bill",
      electricityBill: 120,
      electricityKwh: 350,
      cleanEnergyOffset: 0,
      gasInputType: "bill",
      gasBill: 60,
      gasKwh: 200,
    },
    diet: {
      dietStyle: "moderate-meat",
      foodWaste: "average",
    },
    consumption: {
      lifestyleSpend: 250,
      recyclingStyle: "partial",
    },
  });

  // Current active sub-form category
  const [activeTab, setActiveTab] = useState<"transport" | "energy" | "diet" | "consumption">("transport");

  const updateTransport = (field: string, value: any) => {
    setInputs((prev) => ({
      ...prev,
      transport: { ...prev.transport, [field]: value },
    }));
  };

  const updateEnergy = (field: string, value: any) => {
    setInputs((prev) => ({
      ...prev,
      energy: { ...prev.energy, [field]: value },
    }));
  };

  const updateDiet = (field: string, value: any) => {
    setInputs((prev) => ({
      ...prev,
      diet: { ...prev.diet, [field]: value },
    }));
  };

  const updateConsumption = (field: string, value: any) => {
    setInputs((prev) => ({
      ...prev,
      consumption: { ...prev.consumption, [field]: value },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCalculate(inputs);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
      {/* Tab Selectors */}
      <div className="flex border-b border-gray-100 pb-1 gap-2 overflow-x-auto" role="tablist">
        {(["transport", "energy", "diet", "consumption"] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all border whitespace-nowrap ${
                isActive
                  ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                  : "bg-white border-gray-200 text-gray-500 hover:text-gray-800 hover:border-gray-300"
              }`}
              role="tab"
              aria-selected={isActive}
              id={`form-tab-${tab}`}
              aria-controls={`form-panel-${tab}`}
            >
              {tab === "transport" && <Car className="w-3.5 h-3.5" />}
              {tab === "energy" && <Home className="w-3.5 h-3.5" />}
              {tab === "diet" && <Flame className="w-3.5 h-3.5" />}
              {tab === "consumption" && <ShoppingBag className="w-3.5 h-3.5" />}
              <span className="capitalize">{tab === "energy" ? "Home Energy" : tab}</span>
            </button>
          );
        })}
      </div>

      {/* Form Content Panels */}
      <div className="min-h-[300px]">
        {/* TAB 1: TRANSPORT */}
        {activeTab === "transport" && (
          <div
            id="form-panel-transport"
            role="tabpanel"
            aria-labelledby="form-tab-transport"
            className="space-y-6 animate-fadeIn"
          >
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-gray-900">Personal Travel Commutes</h4>
              <p className="text-xs text-gray-400">Estimate how often and with what vehicle types you transit weekly/yearly.</p>
            </div>

            {/* Grid for inputs */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="carFuelType" className="text-xs font-semibold text-gray-700">Car Engine Type</label>
                <select
                  id="carFuelType"
                  value={inputs.transport.carFuelType}
                  onChange={(e) => updateTransport("carFuelType", e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 bg-white text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-gray-300"
                >
                  <option value="gasoline">Gasoline / Petrol Car</option>
                  <option value="diesel">Diesel Fuel Car</option>
                  <option value="hybrid">Hybrid Engine Car</option>
                  <option value="electric">Battery Electric Vehicle (EV)</option>
                  <option value="none">No regular car transportation</option>
                </select>
              </div>

              {inputs.transport.carFuelType !== "none" && (
                <div className="space-y-1.5">
                  <label htmlFor="carDistance" className="text-xs font-semibold text-gray-700 flex justify-between">
                    <span>Weekly Driving Distance</span>
                    <span className="text-gray-950 font-bold">{inputs.transport.carDroveWeekly} km</span>
                  </label>
                  <input
                    id="carDistance"
                    type="range"
                    min="0"
                    max="500"
                    step="10"
                    value={inputs.transport.carDroveWeekly}
                    onChange={(e) => updateTransport("carDroveWeekly", Number(e.target.value))}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                  <span className="text-[10px] text-gray-400 block">Annual equivalent: {inputs.transport.carDroveWeekly * 52} km / year</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="busDistance" className="text-xs font-semibold text-gray-700 flex justify-between">
                  <span>Weekly Bus Commute</span>
                  <span className="text-gray-950 font-bold">{inputs.transport.busDroveWeekly} km</span>
                </label>
                <input
                  id="busDistance"
                  type="range"
                  min="0"
                  max="200"
                  step="5"
                  value={inputs.transport.busDroveWeekly}
                  onChange={(e) => updateTransport("busDroveWeekly", Number(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="trainDistance" className="text-xs font-semibold text-gray-700 flex justify-between">
                  <span>Weekly Train Commute</span>
                  <span className="text-gray-950 font-bold">{inputs.transport.trainDroveWeekly} km</span>
                </label>
                <input
                  id="trainDistance"
                  type="range"
                  min="0"
                  max="200"
                  step="5"
                  value={inputs.transport.trainDroveWeekly}
                  onChange={(e) => updateTransport("trainDroveWeekly", Number(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="shortFlights" className="text-xs font-semibold text-gray-700">
                  Short Flights Annual (under 2 hours)
                </label>
                <input
                  id="shortFlights"
                  type="number"
                  min="0"
                  max="50"
                  value={inputs.transport.shortFlightsAnnual}
                  onChange={(e) => updateTransport("shortFlightsAnnual", Math.max(0, Number(e.target.value)))}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 focus:outline-hidden focus:ring-1 focus:ring-gray-300"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="longFlights" className="text-xs font-semibold text-gray-700">
                  Long Flights Annual (intercontinental)
                </label>
                <input
                  id="longFlights"
                  type="number"
                  min="0"
                  max="50"
                  value={inputs.transport.longFlightsAnnual}
                  onChange={(e) => updateTransport("longFlightsAnnual", Math.max(0, Number(e.target.value)))}
                  className="w-full text-xs p-2.5 rounded-lg border border-gray-200 focus:outline-hidden focus:ring-1 focus:ring-gray-300"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ENERGY */}
        {activeTab === "energy" && (
          <div
            id="form-panel-energy"
            role="tabpanel"
            aria-labelledby="form-tab-energy"
            className="space-y-6 animate-fadeIn"
          >
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-gray-900">Residential Home Utility usage</h4>
              <p className="text-xs text-gray-400">Specify average parameters for home lighting, heating, cooling, and solar share.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {/* Electricity block */}
              <div className="space-y-4 border border-gray-50 p-4 rounded-xl">
                <h5 className="text-xs font-bold text-gray-800">Home Electricity Plan</h5>
                
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer">
                    <input
                      type="radio"
                      checked={inputs.energy.electricityInputType === "bill"}
                      onChange={() => updateEnergy("electricityInputType", "bill")}
                      className="accent-slate-900"
                    />
                    Avg Monthly Bill ($)
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer">
                    <input
                      type="radio"
                      checked={inputs.energy.electricityInputType === "usage"}
                      onChange={() => updateEnergy("electricityInputType", "usage")}
                      className="accent-slate-900"
                    />
                    kWh Consumed
                  </label>
                </div>

                {inputs.energy.electricityInputType === "bill" ? (
                  <div className="space-y-1.5">
                    <label htmlFor="elecBill" className="text-[11px] text-gray-500 font-medium">Electricity Bill Amount ($/month)</label>
                    <input
                      id="elecBill"
                      type="number"
                      min="0"
                      value={inputs.energy.electricityBill}
                      onChange={(e) => updateEnergy("electricityBill", Math.max(0, Number(e.target.value)))}
                      className="w-full text-xs p-2 rounded-lg border border-gray-200"
                    />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="elecKwh" className="text-[11px] text-gray-500 font-medium">Monthly usage (kWh)</label>
                    <input
                      id="elecKwh"
                      type="number"
                      min="0"
                      value={inputs.energy.electricityKwh}
                      onChange={(e) => updateEnergy("electricityKwh", Math.max(0, Number(e.target.value)))}
                      className="w-full text-xs p-2 rounded-lg border border-gray-200"
                    />
                  </div>
                )}

                {/* Clean Offset */}
                <div className="space-y-1.5 pt-2">
                  <label htmlFor="cleanOffset" className="text-xs font-semibold text-gray-700 flex justify-between">
                    <span>Clean Renewable Power Mix</span>
                    <span className="text-gray-950 font-bold">{inputs.energy.cleanEnergyOffset}%</span>
                  </label>
                  <input
                    id="cleanOffset"
                    type="range"
                    min="0"
                    max="100"
                    value={inputs.energy.cleanEnergyOffset}
                    onChange={(e) => updateEnergy("cleanEnergyOffset", Number(e.target.value))}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                  <p className="text-[10px] text-gray-400">Share of electrical power sourced from solar, green tariffs, or micro-turbines.</p>
                </div>
              </div>

              {/* Natural Gas block */}
              <div className="space-y-4 border border-gray-50 p-4 rounded-xl">
                <h5 className="text-xs font-bold text-gray-800">Natural Gas & Cooking Hub</h5>

                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer">
                    <input
                      type="radio"
                      checked={inputs.energy.gasInputType === "bill"}
                      onChange={() => updateEnergy("gasInputType", "bill")}
                      className="accent-slate-900"
                    />
                    Avg Monthly Bill ($)
                  </label>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-gray-700 cursor-pointer">
                    <input
                      type="radio"
                      checked={inputs.energy.gasInputType === "usage"}
                      onChange={() => updateEnergy("gasInputType", "usage")}
                      className="accent-slate-900"
                    />
                    kWh Consumed
                  </label>
                </div>

                {inputs.energy.gasInputType === "bill" ? (
                  <div className="space-y-1.5">
                    <label htmlFor="gasBill" className="text-[11px] text-gray-500 font-medium">Gas Bill Amount ($/month)</label>
                    <input
                      id="gasBill"
                      type="number"
                      min="0"
                      value={inputs.energy.gasBill}
                      onChange={(e) => updateEnergy("gasBill", Math.max(0, Number(e.target.value)))}
                      className="w-full text-xs p-2 rounded-lg border border-gray-200"
                    />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="gasKwh" className="text-[11px] text-gray-500 font-medium">Monthly usage (kWh)</label>
                    <input
                      id="gasKwh"
                      type="number"
                      min="0"
                      value={inputs.energy.gasKwh}
                      onChange={(e) => updateEnergy("gasKwh", Math.max(0, Number(e.target.value)))}
                      className="w-full text-xs p-2 rounded-lg border border-gray-200"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DIET */}
        {activeTab === "diet" && (
          <div
            id="form-panel-diet"
            role="tabpanel"
            aria-labelledby="form-tab-diet"
            className="space-y-6 animate-fadeIn"
          >
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-gray-900">Diet and Household Food waste</h4>
              <p className="text-xs text-gray-400">Livestock, intensive soil usage, and compost waste are high weight components.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2 border border-gray-50 p-4 rounded-xl">
                <h5 className="text-xs font-bold text-gray-800">Dietary Profile</h5>
                <fieldset className="space-y-2.5">
                  <legend className="sr-only">Choose your primary food diet type</legend>
                  {[
                    { id: "high-meat", label: "High Meat Consumer", description: "Frequently consume red meat or poultry daily." },
                    { id: "moderate-meat", label: "Moderate Meat Consumer", description: "Vary meals, occasionally eating meat/fish." },
                    { id: "pescatarian", label: "Pescatarian", description: "Vegetable diet prioritizing fish, seafood, no land meat." },
                    { id: "vegetarian", label: "Vegetarian", description: "Avoid all animal meats. Consume eggs, cheese, and milk." },
                    { id: "vegan", label: "Vegan", description: "Purely plant-based nutrition entirely." },
                  ].map((diet) => (
                    <label key={diet.id} className="flex gap-2.5 items-start p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                      <input
                        type="radio"
                        name="dietStyle"
                        checked={inputs.diet.dietStyle === diet.id}
                        onChange={() => updateDiet("dietStyle", diet.id)}
                        className="accent-slate-900 mt-1"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-gray-900 block leading-none">{diet.label}</span>
                        <span className="text-[10px] text-gray-505 block leading-tight">{diet.description}</span>
                      </div>
                    </label>
                  ))}
                </fieldset>
              </div>

              <div className="space-y-2 border border-gray-50 p-4 rounded-xl">
                <h5 className="text-xs font-bold text-gray-800">Food Waste profile</h5>
                <p className="text-[10px] text-gray-400 leading-normal mb-3">Rotting food releases biogas in landfills, causing indirect carbon inflation.</p>
                
                <fieldset className="space-y-3">
                  <legend className="sr-only">Choose your food waste levels</legend>
                  {[
                    { id: "high", label: "High Waste", text: "Regularly cook or purchase excess and throw away leftover dishes often." },
                    { id: "average", label: "Average Waste", text: "Discard some spoilage/vegetables weekly, but minimize garbage dumps." },
                    { id: "low", label: "Zero or Minimal waste", text: "Compost and meticulously plan portions to exhaust dishes completely." },
                  ].map((waste) => (
                    <label key={waste.id} className="flex gap-2.5 items-start p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                      <input
                        type="radio"
                        name="foodWaste"
                        checked={inputs.diet.foodWaste === waste.id}
                        onChange={() => updateDiet("foodWaste", waste.id)}
                        className="accent-slate-900 mt-1"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-gray-900 block leading-none">{waste.label}</span>
                        <span className="text-[10px] text-gray-500 block leading-tight">{waste.text}</span>
                      </div>
                    </label>
                  ))}
                </fieldset>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CONSUMPTION */}
        {activeTab === "consumption" && (
          <div
            id="form-panel-consumption"
            role="tabpanel"
            aria-labelledby="form-tab-consumption"
            className="space-y-6 animate-fadeIn"
          >
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-gray-900">Goods, Style & Recycling Stream</h4>
              <p className="text-xs text-gray-400">Emissions generated under the direct lifecycle of electronics, apparel, and waste sorting.</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3 border border-gray-50 p-4 rounded-xl">
                <h5 className="text-xs font-bold text-gray-800">Discretionary Spend Details</h5>
                
                <div className="space-y-1.5">
                  <label htmlFor="spendInput" className="text-xs font-semibold text-gray-700 flex justify-between">
                    <span>Average Monthly Spending on clothes, gadgets, and items</span>
                    <span className="text-gray-950 font-bold">${inputs.consumption.lifestyleSpend}</span>
                  </label>
                  <input
                    id="spendInput"
                    type="range"
                    min="0"
                    max="1000"
                    step="50"
                    value={inputs.consumption.lifestyleSpend}
                    onChange={(e) => updateConsumption("lifestyleSpend", Number(e.target.value))}
                    className="w-full accent-slate-900 cursor-pointer"
                  />
                  <p className="text-[10px] text-gray-400">
                    Calculated average across product design, transport and manufacturing emissions.
                  </p>
                </div>
              </div>

              <div className="space-y-2 border border-gray-50 p-4 rounded-xl">
                <h5 className="text-xs font-bold text-gray-800">Material Sorting Streams</h5>
                
                <fieldset className="space-y-3">
                  <legend className="sr-only">Choose your household recycling sorting type</legend>
                  {[
                    { id: "none", label: "No Recycling", text: "Dump all items (paper, PET, cans) into standard trash bags destined for landfill." },
                    { id: "partial", label: "Partial Recycling", text: "Sort cardboard, tins and basic paper but direct other polymers to garbage." },
                    { id: "full", label: "Proactive Recycling", text: "Sort all recyclable plastics, tins, cardstocks, and engage in home composting." },
                  ].map((rec) => (
                    <label key={rec.id} className="flex gap-2.5 items-start p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                      <input
                        type="radio"
                        name="recyclingStyle"
                        checked={inputs.consumption.recyclingStyle === rec.id}
                        onChange={() => updateConsumption("recyclingStyle", rec.id)}
                        className="accent-slate-900 mt-1"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-gray-900 block leading-none">{rec.label}</span>
                        <span className="text-[10px] text-gray-500 block leading-tight">{rec.text}</span>
                      </div>
                    </label>
                  ))}
                </fieldset>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Calculator submission action */}
      <div className="flex justify-between items-center pt-4 border-t border-gray-100">
        <p className="text-[11px] text-gray-400 max-w-[280px] sm:max-w-md">
          Press 'Calculate Footprint' to process emissions and consult Gemini on trimming major categories.
        </p>
        <button
          type="submit"
          disabled={loading}
          className={`flex items-center gap-1.5 px-6 py-2.5 text-xs font-bold rounded-xl text-white shadow-md transition-all ${
            loading
              ? "bg-slate-400 cursor-not-allowed"
              : "bg-slate-900 hover:bg-slate-850 hover:shadow-lg hover:-translate-y-0.5"
          }`}
        >
          {loading ? "Calculating..." : "Calculate Footprint"}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
