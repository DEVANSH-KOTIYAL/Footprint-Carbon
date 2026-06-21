import React from "react";
import { Leaf, Award, Compass, AlertCircle } from "lucide-react";

interface BenchmarkCompareProps {
  total: number;
}

export default function BenchmarkCompare({ total }: BenchmarkCompareProps) {
  const globalAverage = 4000;
  const parisTarget = 2000;

  // Calculate percentages for simple horizontal visual display
  const maxBenchmark = Math.max(total, globalAverage, parisTarget);
  const getPercent = (value: number) => {
    return Math.max(8, Math.min(100, (value / maxBenchmark) * 100));
  };

  const getStatusColor = () => {
    if (total <= parisTarget) return "bg-emerald-50 border-emerald-200 text-emerald-800";
    if (total <= globalAverage) return "bg-amber-50 border-amber-200 text-amber-800";
    return "bg-rose-50 border-rose-200 text-rose-800";
  };

  const getStatusMessage = () => {
    if (total <= parisTarget) {
      return {
        title: "Paris 1.5°C Composed",
        desc: "Superb! Your footprint aligns with the Paris 1.5°C target. You are leading the path toward carbon neutrality.",
        badge: "Eco Hero",
        color: "text-emerald-700 bg-emerald-100",
        icon: <Award className="w-5 h-5 text-emerald-600" />,
      };
    }
    if (total <= globalAverage) {
      return {
        title: "Below Global Average",
        desc: "Excellent! You reside below the global personal average. Adopting a few targeted tips could cross you under the Paris threshold.",
        badge: "Eco Active",
        color: "text-amber-700 bg-amber-100",
        icon: <Compass className="w-5 h-5 text-amber-600" />,
      };
    }
    return {
      title: "Above Global Threshold",
      desc: "Your footprint exceeds the 4,000 kg global average. Explore the personalized actions recommended by Gemini to trim impact areas.",
      badge: "Eco Aware",
      color: "text-rose-700 bg-rose-100",
      icon: <AlertCircle className="w-5 h-5 text-rose-600" />,
    };
  };

  const status = getStatusMessage();

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900 tracking-tight">Climate Benchmarks</h3>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status.color}`}>
          {status.badge}
        </span>
      </div>

      <div className={`p-4 rounded-xl border ${getStatusColor()} flex gap-3.5 items-start`}>
        {status.icon}
        <div className="space-y-1">
          <p className="font-semibold text-sm leading-none">{status.title}</p>
          <p className="text-xs opacity-90 leading-relaxed">{status.desc}</p>
        </div>
      </div>

      {/* Benchmark indicators */}
      <div className="space-y-4">
        {/* Your Footprint */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-gray-900 flex items-center gap-1">
              <Leaf className="w-3.5 h-3.5 text-emerald-600" /> Your Annual Carbon Output
            </span>
            <span className="font-semibold text-gray-950">{total.toLocaleString()} kg CO₂e</span>
          </div>
          <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                total <= parisTarget
                  ? "bg-emerald-500"
                  : total <= globalAverage
                  ? "bg-amber-400"
                  : "bg-rose-500"
              }`}
              style={{ width: `${getPercent(total)}%` }}
            />
          </div>
        </div>

        {/* Paris Target */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Paris 1.5°C Climate Safe Target</span>
            <span className="font-medium text-gray-700">2,000 kg CO₂e / yr</span>
          </div>
          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-400 opacity-60 rounded-full"
              style={{ width: `${getPercent(parisTarget)}%` }}
            />
          </div>
        </div>

        {/* Global Average */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Global Personal average</span>
            <span className="font-medium text-gray-700">4,000 kg CO₂e / yr</span>
          </div>
          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gray-400 opacity-60 rounded-full"
              style={{ width: `${getPercent(globalAverage)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pt-2 text-[11px] text-gray-400 leading-relaxed text-center">
        Factors scaled from standard EPA, DEFRA, Our World in Data, and IPCC databases.
      </div>
    </div>
  );
}
