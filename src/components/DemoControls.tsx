"use client";

import { useState } from "react";
import {
  UserPlus,
  Users,
  Clock,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { GateWindow, ScreenId } from "@/lib/types";
import { formatINR, gateDropFee } from "@/lib/fees";

interface DemoControlsProps {
  windows: GateWindow[];
  selectedWindowId: string;
  onSelectWindow: (windowId: string) => void;
  onAddStudent: (windowId: string) => void;
  onAutoFill: (windowId: string) => void;
  onJumpClock: () => void;
  onReset: () => void;
  onNavigate?: (screen: ScreenId) => void;
  currentScreen: ScreenId;
}

export function DemoControls({
  windows,
  selectedWindowId,
  onSelectWindow,
  onAddStudent,
  onAutoFill,
  onJumpClock,
  onReset,
  onNavigate,
  currentScreen,
}: DemoControlsProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const selectedWindow =
    windows.find((w) => w.id === selectedWindowId) ?? windows[1];
  const currentCount = selectedWindow?.orders.length ?? 0;
  const currentFee = gateDropFee(currentCount);
  const isFull = currentCount >= (selectedWindow?.capacity ?? 6);

  const panelContent = (
    <div className="space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FC8019]">
            Demo Controls
          </p>
          <p className="text-xs text-[#e8ddd5] mt-0.5">
            Simulate live batching while recording
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-lg text-[#FFF1E6] hover:bg-[#3B2F2A] cursor-pointer"
          aria-label="Close demo controls"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Window selector */}
      <div>
        <label
          htmlFor="demo-window-select"
          className="block text-xs font-medium text-[#FFF1E6] mb-1"
        >
          Target Gate Drop window
        </label>
        <select
          id="demo-window-select"
          value={selectedWindowId}
          onChange={(e) => onSelectWindow(e.target.value)}
          className="w-full min-h-[44px] rounded-xl bg-[#3B2F2A] border border-[#635048] px-3 text-sm text-white"
        >
          {windows.map((w) => (
            <option key={w.id} value={w.id}>
              {w.label} — {w.orders.length}/{w.capacity} ({formatINR(gateDropFee(w.orders.length))})
              {w.status === "dispatched" ? " · Dispatched" : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Live readout */}
      <div className="rounded-xl bg-[#3B2F2A] border border-[#54443d] px-3 py-2.5 flex items-center justify-between">
        <div>
          <div className="text-[11px] text-[#d9cfc7]">Selected batch</div>
          <div className="text-sm font-semibold text-white tabular-nums">
            {currentCount}/{selectedWindow?.capacity ?? 6} joined
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] text-[#d9cfc7]">Delivery fee</div>
          <div className="text-lg font-bold text-[#FC8019] tabular-nums">
            {formatINR(currentFee)}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={() => onAddStudent(selectedWindowId)}
          disabled={isFull}
          className="w-full min-h-[44px] rounded-xl bg-[#FC8019] text-[#231F20] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#ff9338] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          Add student to {selectedWindow?.label}
        </button>

        <button
          type="button"
          onClick={() => onAutoFill(selectedWindowId)}
          disabled={isFull}
          className="w-full min-h-[44px] rounded-xl bg-[#2E7D5B] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#358f68] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Users className="w-4 h-4" aria-hidden="true" />
          Auto-fill window (6/6 · ₹7)
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onJumpClock}
            className="min-h-[44px] rounded-xl bg-[#3B2F2A] border border-[#635048] text-[#FFF1E6] font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-[#4a3b35] transition-colors cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            +5 min clock
          </button>

          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] rounded-xl bg-[#3B2F2A] border border-[#635048] text-[#FFF1E6] font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-[#4a3b35] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset demo
          </button>
        </div>
      </div>

      {/* Quick screen jumper for one-take video prep */}
      {onNavigate ? (
        <div className="pt-2 border-t border-[#3B2F2A]">
          <p className="text-[11px] font-medium text-[#d9cfc7] mb-1.5">
            Jump to screen
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {(["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"] as ScreenId[]).map(
              (sid) => (
                <button
                  key={sid}
                  type="button"
                  onClick={() => {
                    onNavigate(sid);
                    setMobileOpen(false);
                  }}
                  className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    currentScreen === sid
                      ? "bg-[#FC8019] text-[#231F20]"
                      : "bg-[#3B2F2A] text-[#FFF1E6] hover:bg-[#4a3b35]"
                  }`}
                >
                  {sid}
                </button>
              )
            )}
          </div>
        </div>
      ) : null}

      <p className="text-[11px] text-[#c7b9af] leading-snug">
        Tip: On S4, tap <strong>Add student</strong> twice on 8:20 PM to watch
        the fee drop live from <strong>₹20 → ₹10</strong>.
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop persistent side panel */}
      <aside
        aria-label="Demo controls"
        className="hidden md:block rounded-2xl bg-[#231F20] text-[#FFF1E6] p-4 border border-[#3B2F2A] shadow-lg"
      >
        {panelContent}
      </aside>

      {/* Mobile compact floating toggle + drawer */}
      <div className="md:hidden">
        {!mobileOpen ? (
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="fixed bottom-16 right-3 z-40 min-h-[44px] px-3.5 rounded-full bg-[#231F20] text-[#FFF1E6] border border-[#FC8019] shadow-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#FC8019]" aria-hidden="true" />
            Demo
          </button>
        ) : (
          <div className="fixed inset-0 z-50 flex items-end bg-black/50 p-3">
            <div className="w-full max-w-[420px] mx-auto rounded-2xl bg-[#231F20] text-[#FFF1E6] p-4 border border-[#54443d] shadow-2xl">
              {panelContent}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
