"use client";

import { Clock, MapPin, ArrowRight, CheckCircle2 } from "lucide-react";
import type { GateWindow } from "@/lib/types";
import type { CampusGate } from "@/lib/config";
import { formatCountdown, formatINR, gateDropFee } from "@/lib/fees";
import { ProgressDots } from "@/components/ProgressDots";

interface S2Props {
  gate: CampusGate;
  windows: GateWindow[];
  countdowns: Record<string, number>;
  selectedWindowId: string;
  onSelectWindow: (windowId: string) => void;
  onContinue: () => void;
}

export function S2GateDropBoard({
  gate,
  windows,
  countdowns,
  selectedWindowId,
  onSelectWindow,
  onContinue,
}: S2Props) {
  const selected =
    windows.find((w) => w.id === selectedWindowId) ?? windows[1];
  const selectedFee = gateDropFee(selected?.orders.length ?? 1);

  return (
    <div className="flex flex-col flex-1 bg-white">
      <div className="px-4 pt-4 pb-2 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-extrabold text-[#231F20]">
            Tonight&apos;s Gate Drops
          </h1>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5C534F] bg-[#FFF1E6] px-2.5 py-1 rounded-full">
            <MapPin className="w-3 h-3 text-[#B93E04]" aria-hidden="true" />
            {gate}
          </span>
        </div>
        <p className="text-xs text-[#5C534F]">
          Shared 20-minute windows (8:00–10:00 PM). Tap a window to join — one
          rider trip splits the ₹40 delivery cost.
        </p>
      </div>

      {/* Six evening windows */}
      <div className="px-4 py-2 space-y-2.5 flex-1">
        {windows.map((w) => {
          const isSelected = w.id === selectedWindowId;
          const count = w.orders.length;
          const fee = gateDropFee(count);
          const secsLeft = countdowns[w.id] ?? w.initialCountdownSec;
          const isDispatched = w.status === "dispatched";

          return (
            <button
              key={w.id}
              type="button"
              onClick={() => onSelectWindow(w.id)}
              aria-pressed={isSelected}
              className={`w-full text-left rounded-2xl p-3.5 border-2 transition-all min-h-[44px] cursor-pointer ${
                isSelected
                  ? "bg-[#FFF1E6] border-[#FC8019] shadow-sm"
                  : "bg-white border-[#EAD9CC] hover:border-[#d6b7a2]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-[#231F20] tabular-nums">
                    {w.label}
                  </span>
                  {isDispatched ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B] text-white text-[10px] font-semibold px-2 py-0.5">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      Dispatched
                    </span>
                  ) : isSelected ? (
                    <span className="rounded-full bg-[#FC8019] text-[#231F20] text-[10px] font-bold px-2 py-0.5">
                      Selected
                    </span>
                  ) : null}
                </div>

                <div className="text-right">
                  <div className="text-lg font-extrabold text-[#231F20] tabular-nums leading-none">
                    {formatINR(fee)}
                  </div>
                  <div className="text-[10px] text-[#5C534F] mt-0.5">
                    fee/order
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <ProgressDots filled={count} capacity={w.capacity} size="sm" />
                  <span className="text-xs font-medium text-[#231F20] tabular-nums">
                    joined {count} of {w.capacity}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5C534F] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#B93E04]" aria-hidden="true" />
                  {isDispatched ? "Batch closed" : formatCountdown(secsLeft)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sticky bottom action */}
      <div className="sticky bottom-0 px-4 py-3 bg-white border-t border-[#EAD9CC]">
        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[48px] rounded-xl bg-[#FC8019] text-[#231F20] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#ff9338] transition-colors cursor-pointer"
        >
          Pick meal for {selected?.label} · {formatINR(selectedFee)} fee
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
