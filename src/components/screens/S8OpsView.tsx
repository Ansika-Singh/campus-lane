"use client";

import { TrendingDown, Route, Repeat, Layers } from "lucide-react";
import type { DataSource, GateWindow } from "@/lib/types";
import { FEE_CONFIG, PILOT_METRICS } from "@/lib/config";
import { formatINR, summarizeWindowOps } from "@/lib/fees";
import { DataSourceChip } from "@/components/DataSourceChip";

interface S8Props {
  windows: GateWindow[];
  dataSource: DataSource;
}

export function S8OpsView({ windows, dataSource }: S8Props) {
  const summaries = windows.map(summarizeWindowOps);
  const activeWindows = summaries.filter((w) => w.orders > 0);

  const totalOrders = summaries.reduce((s, w) => s + w.orders, 0);
  const totalTripsSolo = summaries.reduce((s, w) => s + w.tripsSolo, 0);
  const totalTripsPooled = summaries.reduce((s, w) => s + w.tripsPooled, 0);
  const totalTripsSaved = totalTripsSolo - totalTripsPooled;
  const totalRupeeSaved = summaries.reduce((s, w) => s + w.totalSaving, 0);

  const weightedAvgFee =
    totalOrders === 0
      ? 0
      : Math.round(
          (totalTripsPooled * FEE_CONFIG.TRIP_COST) / totalOrders
        );

  const windowsAtTarget = activeWindows.filter(
    (w) => w.orders >= PILOT_METRICS.targetFillOrders
  ).length;
  const batchFillRatePct =
    activeWindows.length === 0
      ? 0
      : Math.round((windowsAtTarget / activeWindows.length) * 100);

  return (
    <div className="flex flex-col flex-1 bg-white">
      <div className="px-4 pt-3.5 pb-4 space-y-3.5 flex-1">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <h1 className="text-lg font-extrabold text-[#231F20]">
              Swiggy Ops view
            </h1>
            <p className="text-xs text-[#5C534F]">
              Why Gate Drop works: denser routes, fewer rider trips.
            </p>
          </div>
          <DataSourceChip source={dataSource} />
        </div>

        {/* KPI tiles */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-[#231F20] text-[#FFF1E6] p-3">
            <Layers className="w-4 h-4 text-[#FC8019] mb-1.5" aria-hidden="true" />
            <div className="text-lg font-extrabold text-white tabular-nums">
              {batchFillRatePct}%
            </div>
            <div className="text-[10px] text-[#d9cfc7] leading-tight mt-0.5">
              Fill rate (4+ target: {PILOT_METRICS.targetFillRatePct}%)
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFF1E6] border border-[#EAD9CC] p-3">
            <TrendingDown className="w-4 h-4 text-[#B93E04] mb-1.5" aria-hidden="true" />
            <div className="text-lg font-extrabold text-[#231F20] tabular-nums">
              {formatINR(weightedAvgFee)}
            </div>
            <div className="text-[10px] text-[#5C534F] leading-tight mt-0.5">
              Avg fee/order (vs ₹40 solo)
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFF1E6] border border-[#EAD9CC] p-3">
            <Repeat className="w-4 h-4 text-[#2E7D5B] mb-1.5" aria-hidden="true" />
            <div className="text-lg font-extrabold text-[#231F20] tabular-nums">
              {PILOT_METRICS.simulatedRepeatOrdersPct}%
            </div>
            <div className="text-[10px] text-[#5C534F] leading-tight mt-0.5">
              Repeat orders (simulated)
            </div>
          </div>
        </div>

        {/* Trips saved highlight */}
        <div className="rounded-2xl bg-[#E6F4EE] border border-[#9CD4BA] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#2E7D5B] text-white flex items-center justify-center shrink-0">
              <Route className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-[#1E5C41]">
                {totalTripsSaved} rider trip{totalTripsSaved === 1 ? "" : "s"}{" "}
                saved tonight
              </div>
              <div className="text-[11px] text-[#1E5C41]/90 tabular-nums">
                {totalTripsPooled} pooled vs {totalTripsSolo} solo trips (
                {totalOrders} orders)
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm font-extrabold text-[#1E5C41] tabular-nums">
              {formatINR(totalRupeeSaved)}
            </div>
            <div className="text-[10px] text-[#1E5C41]">trip cost saved</div>
          </div>
        </div>

        {/* Batch table */}
        <div className="rounded-2xl border border-[#EAD9CC] overflow-hidden">
          <div className="px-3 py-2 bg-[#FFF1E6] border-b border-[#EAD9CC] flex items-center justify-between">
            <h2 className="text-xs font-bold text-[#231F20]">
              Tonight&apos;s Gate Drop batches
            </h2>
            <span className="text-[10px] text-[#5C534F]">
              Max {FEE_CONFIG.MAX_BATCH}/trip
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] border-collapse tabular-nums">
              <thead>
                <tr className="bg-[#231F20] text-[#FFF1E6]">
                  <th className="text-left py-2 px-2 font-semibold">Window</th>
                  <th className="text-right py-2 px-1.5 font-semibold">Ord</th>
                  <th className="text-right py-2 px-1.5 font-semibold">Eatery</th>
                  <th className="text-right py-2 px-1.5 font-semibold">Trips</th>
                  <th className="text-right py-2 px-1.5 font-semibold">Fee</th>
                  <th className="text-right py-2 px-2 font-semibold">Saved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2E7DD]">
                {summaries.map((row) => (
                  <tr
                    key={row.windowId}
                    className={row.orders > 0 ? "bg-white" : "bg-[#FAF6F2] text-[#7a6d65]"}
                  >
                    <td className="py-2 px-2 font-semibold text-[#231F20] whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className="py-2 px-1.5 text-right">{row.orders}</td>
                    <td className="py-2 px-1.5 text-right">{row.eateries}</td>
                    <td className="py-2 px-1.5 text-right whitespace-nowrap">
                      {row.orders > 0 ? (
                        <>
                          <strong>{row.tripsPooled}</strong>
                          <span className="text-[#7a6d65]">/{row.tripsSolo}</span>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-2 px-1.5 text-right font-semibold text-[#B93E04]">
                      {row.orders > 0 ? formatINR(row.costPerOrder) : "—"}
                    </td>
                    <td className="py-2 px-2 text-right font-bold text-[#2E7D5B]">
                      {row.totalSaving > 0 ? formatINR(row.totalSaving) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pilot feasibility note matching Slides 4 & 5 */}
        <div className="rounded-2xl bg-[#231F20] text-[#FFF1E6] p-3.5 text-[11px] leading-relaxed space-y-1">
          <div className="font-bold text-[#FC8019] text-xs">
            4-week campus pilot feasibility
          </div>
          <p className="text-[#e8ddd5]">
            Est. pilot cost ₹30,000* · 5–8 FSSAI partner eateries · simple
            Next.js + Swiggy MCP adapter stack (read-only/cart only).
          </p>
          <p className="text-[#c7b9af] text-[10px]">
            {FEE_CONFIG.ASSUMPTION_NOTE}
          </p>
        </div>
      </div>
    </div>
  );
}
