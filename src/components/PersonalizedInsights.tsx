import React, { useState } from "react";
import { ReductionAction } from "../types";
import { Sparkles, Car, Home, Flame, ShoppingBag, Eye, CheckCircle2, ChevronRight, HelpCircle } from "lucide-react";

interface PersonalizedInsightsProps {
  actions: ReductionAction[];
  source: "gemini" | "rule-engine" | null;
  loading: boolean;
}

export default function PersonalizedInsights({ actions, source, loading }: PersonalizedInsightsProps) {
  // Goal committed tracker state
  const [committedGoals, setCommittedGoals] = useState<string[]>([]);

  const toggleCommitGoal = (title: string) => {
    if (committedGoals.includes(title)) {
      setCommittedGoals(committedGoals.filter((item) => item !== title));
    } else {
      setCommittedGoals([...committedGoals, title]);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "transport":
        return <Car className="w-4 h-4 text-blue-600" />;
      case "housing":
        return <Home className="w-4 h-4 text-purple-600" />;
      case "diet":
        return <Flame className="w-4 h-4 text-orange-500" />;
      default:
        return <ShoppingBag className="w-4 h-4 text-amber-500" />;
    }
  };

  const getCategoryTheme = (category: string) => {
    switch (category) {
      case "transport":
        return "bg-blue-50 text-blue-800 border-blue-100";
      case "housing":
        return "bg-purple-50 text-purple-800 border-purple-100";
      case "diet":
        return "bg-orange-50 text-orange-850 border-orange-100";
      default:
        return "bg-amber-50 text-amber-800 border-amber-100";
    }
  };

  const getEffortColor = (effort: "Low" | "Medium" | "High") => {
    if (effort === "Low") return "bg-emerald-50 text-emerald-700 border-emerald-100";
    if (effort === "Medium") return "bg-sky-50 text-sky-700 border-sky-100";
    return "bg-red-50 text-red-700 border-red-100";
  };

  const calculateTotalCommittedSaving = () => {
    return actions
      .filter((act) => committedGoals.includes(act.title))
      .reduce((sum, act) => sum + act.impact, 0);
  };

  const totalSavings = calculateTotalCommittedSaving();

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <h3 className="text-lg font-medium text-gray-900 tracking-tight">Personalized Action Guide</h3>
            {source === "gemini" && !loading && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-full border border-violet-100">
                <Sparkles className="w-3 h-3 text-violet-500 fill-violet-200" />
                AI Generated
              </span>
            )}
            {source === "rule-engine" && !loading && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-200">
                Science-Backed Engine
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400">
            Tailored goals prioritizing the largest emissions detected from your snapshot.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 py-8 animate-pulse">
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <div className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Gemini is generating personalized science-backed tips...</span>
          </div>
          <div className="space-y-3">
            <div className="h-20 bg-gray-50 rounded-xl"></div>
            <div className="h-20 bg-gray-50 rounded-xl"></div>
            <div className="h-20 bg-gray-50 rounded-xl"></div>
          </div>
        </div>
      ) : actions.length === 0 ? (
        <div className="py-8 text-center text-gray-400 space-y-2">
          <HelpCircle className="w-8 h-8 mx-auto text-gray-300" />
          <p className="text-xs">No active footprint submitted.</p>
          <p className="text-[11px] max-w-xs mx-auto">
            Input commute, diet, and heating info first, then let Gemini distill specific saving ideas.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Active Goals Tracker Widget */}
          {committedGoals.length > 0 && (
            <div className="bg-emerald-50/70 border border-emerald-100/80 p-4 rounded-xl flex items-center justify-between text-emerald-950">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold leading-none">Goal Committed: Active</p>
                  <p className="text-[11px] opacity-90">
                    You committed to {committedGoals.length} action{committedGoals.length > 1 ? "s" : ""}.
                  </p>
                </div>
              </div>
              <p className="text-right">
                <span className="text-xs block text-emerald-800 font-medium">Target Savings</span>
                <span className="text-lg font-bold leading-none">{totalSavings.toLocaleString()} kg</span>
              </p>
            </div>
          )}

          {/* Action List */}
          <div className="grid gap-4">
            {actions.map((act) => {
              const checked = committedGoals.includes(act.title);
              return (
                <div
                  key={act.title}
                  onClick={() => toggleCommitGoal(act.title)}
                  className={`border rounded-xl p-4 transition-all hover:bg-slate-50 cursor-pointer flex items-start gap-4 ${
                    checked
                      ? "border-emerald-200 bg-emerald-50/10 shadow-xs"
                      : "border-gray-150 bg-white"
                  }`}
                >
                  {/* Circular visual check button */}
                  <button
                    aria-label={`Commit to action goal: ${act.title}`}
                    role="checkbox"
                    aria-checked={checked}
                    className={`shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                      checked
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-gray-300 bg-white hover:border-gray-400"
                    }`}
                  >
                    {checked && <div className="w-2 h-2 rounded-full bg-white" />}
                  </button>

                  <div className="space-y-2 flex-grow">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border uppercase tracking-wider ${getCategoryTheme(act.category)}`}>
                        {getCategoryIcon(act.category)}
                        {act.category}
                      </span>
                      <span className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full border ${getEffortColor(act.effort)}`}>
                        {act.effort} Effort
                      </span>
                      <span className="ml-auto text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                        -{act.impact} kg CO₂e / yr
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className={`text-sm font-semibold transition-colors ${checked ? "text-emerald-950 line-through opacity-80" : "text-gray-950"}`}>
                        {act.title}
                      </h4>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {act.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
