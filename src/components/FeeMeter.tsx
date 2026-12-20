"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FEE_CONFIG } from "@/lib/config";
import { formatINR, gateDropFee } from "@/lib/fees";
import { ProgressDots } from "./ProgressDots";

interface FeeMeterProps {
  joined: number;
  capacity?: number;
}

const FEE_TIERS = [
  { orders: 1, fee: 40 },
  { orders: 2, fee: 20 },
  { orders: 4, fee: 10 },
  { orders: 6, fee: 7 },
];

export function FeeMeter({
  joined,
  capacity = FEE_CONFIG.MAX_BATCH,
}: FeeMeterProps) {
  const currentFee = gateDropFee(joined);
  const progressPct = Math.min(100, (Math.max(1, joined) / capacity) * 100);
  const savingsVsSolo = FEE_CONFIG.TRIP_COST - currentFee;

  return (
    <div className="rounded-2xl bg-[#231F20] text-[#FFF1E6] p-4 border border-[#3B2F2A]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#FC8019]">
            Live delivery fee
          </p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={currentFee}
                initial={{ y: -10, opacity: 0, scale: 0.92 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 10, opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22 }}
                className="text-3xl font-bold tabular-nums text-white"
              >
                {formatINR(currentFee)}
              </motion.span>
            </AnimatePresence>
            <span className="text-xs text-[#d9cfc7]">per order</span>
          </div>
        </div>

        <div className="text-right">
          {savingsVsSolo > 0 ? (
            <span className="inline-block rounded-full bg-[#2E7D5B] text-white text-[11px] font-semibold px-2.5 py-1 tabular-nums">
              Save {formatINR(savingsVsSolo)} vs solo
            </span>
          ) : (
            <span className="inline-block rounded-full bg-[#3B2F2A] text-[#FFF1E6] text-[11px] font-medium px-2.5 py-1">
              Solo rate (₹40)
            </span>
          )}
          <div className="mt-2 flex items-center justify-end gap-2">
            <ProgressDots filled={joined} capacity={capacity} size="sm" />
            <span className="text-xs text-[#FFF1E6] font-medium tabular-nums">
              {Math.min(joined, capacity)}/{capacity}
            </span>
          </div>
        </div>
      </div>

      {/* Animated fee-drop progress bar */}
      <div className="mt-3.5 h-2.5 w-full rounded-full bg-[#3B2F2A] overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#FC8019] to-[#2E7D5B]"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
        />
      </div>

      {/* Tier checkpoints matching slide 4 */}
      <div className="mt-2 grid grid-cols-4 text-[11px] tabular-nums">
        {FEE_TIERS.map((tier) => {
          const active = Math.max(1, joined) >= tier.orders;
          return (
            <div
              key={tier.orders}
              className={`text-center ${
                active ? "text-[#FC8019] font-semibold" : "text-[#b6a79d]"
              }`}
            >
              <div>{tier.orders === 1 ? "Solo" : `${tier.orders} join`}</div>
              <div>{formatINR(tier.fee)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
