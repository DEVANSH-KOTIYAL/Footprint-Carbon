import React, { useState } from "react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { SnapshotHistory } from "../types";
import { TrendingDown, Calendar, Trash2, List, AreaChart as ChartIcon } from "lucide-react";

interface HistoryChartProps {
  history: SnapshotHistory[];
  onDeleteSnapshot: (id: string) => void;
}

export default function HistoryChart({ history, onDeleteSnapshot }: HistoryChartProps) {
  const [viewMode, setViewMode] = useState<"chart" | "list">("chart");

  if (history.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col items-center justify-center text-center space-y-3 min-h-[300px]">
        <Calendar className="w-10 h-10 text-gray-300 stroke-[1.5]" />
        <p className="text-sm font-medium text-gray-800">No calculation logs available</p>
        <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
          Submit your footprint using the calculator form to save your first snapshot and see your progress trendline over time!
        </p>
      </div>
    );
  }

  // Format history snapshots for Recharts display
  const chartData = history.map((snap) => ({
    name: new Date(snap.timestamp).toLocaleDateString([], { month: "short", day: "numeric" }),
    Total: snap.total,
    Transport: snap.categories.transport,
    Housing: snap.categories.housing,
    Diet: snap.categories.diet,
    Consumption: snap.categories.consumption,
    rawDate: snap.timestamp,
  }));

  // Identify the core trends
  const firstVal = history[0].total;
  const lastVal = history[history.length - 1].total;
  const difference = lastVal - firstVal;
  const percentDelta = firstVal > 0 ? Math.round((difference / firstVal) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
      {/* Header and Toggle Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-medium text-gray-900 tracking-tight flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-emerald-600" />
            Your Footprint Progress
          </h3>
          <p className="text-xs text-gray-500">
            {history.length} snapshot{history.length > 1 ? "s" : ""} logged so far. 
            {difference < 0 ? (
              <span className="text-emerald-600 font-semibold ml-1">
                Your annual footprint fell by {Math.abs(difference).toLocaleString()} kg ({Math.abs(percentDelta)}%)!
              </span>
            ) : difference > 0 ? (
              <span className="text-rose-500 font-semibold ml-1">
                Total footprint increased by {difference.toLocaleString()} kg ({percentDelta}%) since your first log.
              </span>
            ) : (
              <span className="text-gray-500 ml-1">Keep logging to track changes over time.</span>
            )}
          </p>
        </div>

        {/* Accessibility Compliant Toggle Switches */}
        <div className="flex bg-gray-100 p-1 rounded-lg self-start sm:self-auto" role="tablist">
          <button
            onClick={() => setViewMode("chart")}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md transition-all ${
              viewMode === "chart"
                ? "bg-white text-gray-900 shadow-xs"
                : "text-gray-500 hover:text-gray-800"
            }`}
            role="tab"
            aria-selected={viewMode === "chart"}
            id="tab-chart"
            aria-controls="panel-chart"
          >
            <ChartIcon className="w-3.5 h-3.5" />
            Trend Chart
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md transition-all ${
              viewMode === "list"
                ? "bg-white text-gray-900 shadow-xs"
                : "text-gray-500 hover:text-gray-800"
            }`}
            role="tab"
            aria-selected={viewMode === "list"}
            id="tab-list"
            aria-controls="panel-list"
          >
            <List className="w-3.5 h-3.5" />
            Logs Table
          </button>
        </div>
      </div>

      {/* Render chart tab */}
      {viewMode === "chart" && (
        <div 
          id="panel-chart" 
          role="tabpanel" 
          aria-labelledby="tab-chart" 
          className="space-y-4 outline-hidden"
        >
          {/* Accessible Description for Screen Readers */}
          <p className="sr-only">
            Active interactive line chart detailing total annual footprint logs over time. 
            The earliest recorded measurement was {firstVal.toLocaleString()} kg CO2e, and the latest measurement is {lastVal.toLocaleString()} kg CO2e.
            The horizontal Paris Safe Target line is set as reference at 2000 kg, and Global Average at 4000 kg.
          </p>
          
          <div className="h-64 sm:h-72 w-full pt-2" role="img" aria-label="Interactive performance trendline of carbon footprint snapshots">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 11, fill: "#6b7280" }} 
                  axisLine={{ stroke: "#e5e7eb" }}
                />
                <YAxis 
                  tick={{ fontSize: 11, fill: "#6b7280" }} 
                  axisLine={{ stroke: "#e5e7eb" }}
                  unit=" kg"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "#ffffff", 
                    border: "1px solid #f3f4f6", 
                    borderRadius: "12px", 
                    boxShadow: "0 1px 3px 0 rgba(0,0,0,0.05)",
                    fontSize: "12px"
                  }} 
                />
                <ReferenceLine y={2000} stroke="#10b981" strokeDasharray="5 5" label={{ value: "Paris Target", fill: "#10b981", fontSize: 10, position: "top" }} />
                <ReferenceLine y={4000} stroke="#9ca3af" strokeDasharray="5 5" label={{ value: "Global Avg", fill: "#9ca3af", fontSize: 10, position: "top" }} />
                <Line 
                  type="monotone" 
                  dataKey="Total" 
                  stroke="#3b82f6" 
                  strokeWidth={2.5} 
                  dot={{ r: 4, stroke: "#3b82f6", strokeWidth: 1.5, fill: "#ffffff" }}
                  activeDot={{ r: 6 }} 
                  name="Grand Total"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Render list logs grid & table */}
      {viewMode === "list" && (
        <div 
          id="panel-list" 
          role="tabpanel" 
          aria-labelledby="tab-list" 
          className="overflow-x-auto rounded-xl border border-gray-100 outline-hidden"
        >
          <table className="w-full text-left text-sm text-gray-500">
            <thead className="bg-[#fcfdfd] text-xs font-semibold text-gray-700 uppercase border-b border-gray-100">
              <tr>
                <th scope="col" className="px-4 py-3">Logged Date</th>
                <th scope="col" className="px-4 py-3 text-right">Transport</th>
                <th scope="col" className="px-4 py-3 text-right">Housing</th>
                <th scope="col" className="px-4 py-3 text-right">Diet</th>
                <th scope="col" className="px-4 py-3 text-right">Consum.</th>
                <th scope="col" className="px-4 py-3 text-right text-gray-950 font-bold">Total</th>
                <th scope="col" className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {history.map((snap) => (
                <tr key={snap.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                    {new Date(snap.timestamp).toLocaleString([], { 
                      month: "short", 
                      day: "numeric", 
                      hour: "2-digit", 
                      minute: "2-digit" 
                    })}
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {snap.categories.transport.toLocaleString()} kg
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {snap.categories.housing.toLocaleString()} kg
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {snap.categories.diet.toLocaleString()} kg
                  </td>
                  <td className="px-4 py-3 text-right text-xs">
                    {snap.categories.consumption.toLocaleString()} kg
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900">
                    {snap.total.toLocaleString()} kg
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => onDeleteSnapshot(snap.id)}
                      className="bg-transparent hover:bg-rose-50 p-1.5 rounded-lg text-gray-400 hover:text-rose-600 transition-colors inline-flex justify-center"
                      title="Delete this footprint history event"
                      aria-label={`Delete snapshot logged on ${new Date(snap.timestamp).toLocaleDateString()}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
