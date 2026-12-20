"use client";

import {
  Clock,
  MapPin,
  CheckCircle2,
  ChefHat,
  Bike,
  PackageCheck,
  Utensils,
  BarChart3,
} from "lucide-react";
import type { GateWindow, OrderStatus } from "@/lib/types";
import type { CampusGate } from "@/lib/config";
import { formatCountdown, formatINR, gateDropFee } from "@/lib/fees";

interface S6Props {
  gate: CampusGate;
  pickupCode: string;
  selectedWindow: GateWindow;
  countdownSec: number;
  orderStatus: OrderStatus;
  onAdvanceStatus: () => void;
  onOpenStudentBites: () => void;
  onOpenOps: () => void;
}

const TIMELINE_STEPS: Array<{
  id: OrderStatus;
  label: string;
  detail: string;
  icon: typeof ChefHat;
}> = [
  {
    id: "preparing",
    label: "Preparing",
    detail: "Eateries are cooking your pooled batch orders",
    icon: ChefHat,
  },
  {
    id: "picked_up",
    label: "Rider picked up batch",
    detail: "One rider carrying all orders for this gate",
    icon: Bike,
  },
  {
    id: "arrived",
    label: "Arrived at gate",
    detail: "Show your pickup code at the Gate Drop point",
    icon: MapPin,
  },
  {
    id: "collected",
    label: "Collected",
    detail: "Code verified — enjoy your meal!",
    icon: PackageCheck,
  },
];

export function S6PickupStatus({
  gate,
  pickupCode,
  selectedWindow,
  countdownSec,
  orderStatus,
  onAdvanceStatus,
  onOpenStudentBites,
  onOpenOps,
}: S6Props) {
  const activeIdx = TIMELINE_STEPS.findIndex((s) => s.id === orderStatus);
  const fee = gateDropFee(selectedWindow.orders.length);

  return (
    <div className="flex flex-col flex-1 bg-white">
      <div className="px-4 pt-3.5 pb-4 space-y-4 flex-1">
        {/* Pickup code hero */}
        <div className="rounded-2xl bg-[#231F20] text-[#FFF1E6] p-5 text-center space-y-2 border border-[#3B2F2A]">
          <span className="inline-block rounded-full bg-[#3B2F2A] border border-[#5a4840] text-[#FC8019] text-[11px] font-semibold px-3 py-0.5">
            Simulated order · {selectedWindow.label} batch
          </span>
          <div className="text-xs text-[#d9cfc7] pt-1">Pickup code at {gate}</div>
          <div className="text-4xl font-extrabold tracking-widest text-white tabular-nums">
            {pickupCode}
          </div>
          <div className="flex items-center justify-center gap-3 text-xs pt-1 tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#FC8019] font-semibold">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {orderStatus === "collected"
                ? "Delivered"
                : `Drop in ${formatCountdown(countdownSec)}`}
            </span>
            <span className="text-[#8e7f76]">•</span>
            <span className="text-[#d9cfc7]">
              Fee share: <strong className="text-white">{formatINR(fee)}</strong>
            </span>
          </div>
        </div>

        {/* Status timeline */}
        <div className="rounded-2xl border border-[#EAD9CC] p-4 space-y-1">
          <h1 className="text-sm font-extrabold text-[#231F20] mb-3">
            Live Gate Drop status
          </h1>

          <ol className="space-y-0">
            {TIMELINE_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isDone = idx < activeIdx;
              const isCurrent = idx === activeIdx;
              const isLast = idx === TIMELINE_STEPS.length - 1;

              return (
                <li key={step.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 ${
                        isDone
                          ? "bg-[#2E7D5B] border-[#2E7D5B] text-white"
                          : isCurrent
                          ? "bg-[#FC8019] border-[#E2570F] text-[#231F20]"
                          : "bg-white border-[#EAD9CC] text-[#9b8e86]"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                    {!isLast ? (
                      <span
                        className={`w-0.5 flex-1 min-h-[26px] ${
                          isDone ? "bg-[#2E7D5B]" : "bg-[#EAD9CC]"
                        }`}
                      />
                    ) : null}
                  </div>
                  <div className="pb-4 min-w-0">
                    <div
                      className={`text-sm font-bold leading-snug ${
                        isDone || isCurrent
                          ? "text-[#231F20]"
                          : "text-[#8a7d75]"
                      }`}
                    >
                      {step.label}
                    </div>
                    <p className="text-[11px] text-[#5C534F] mt-0.5">
                      {step.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            onClick={onAdvanceStatus}
            disabled={orderStatus === "collected"}
            className="mt-1 w-full min-h-[44px] rounded-xl bg-[#FFF1E6] border border-[#FC8019] text-[#231F20] text-xs font-bold hover:bg-[#fde3ce] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {orderStatus === "collected"
              ? "Order collected — demo complete!"
              : "Advance status (demo)"}
          </button>
        </div>

        {/* Next stops in demo script */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenStudentBites}
            className="min-h-[44px] rounded-xl bg-[#FC8019] text-[#231F20] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#ff9338] cursor-pointer"
          >
            <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
            Student Bites
          </button>
          <button
            type="button"
            onClick={onOpenOps}
            className="min-h-[44px] rounded-xl bg-[#231F20] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#3B2F2A] cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#FC8019]" aria-hidden="true" />
            Ops view
          </button>
        </div>
      </div>
    </div>
  );
}
