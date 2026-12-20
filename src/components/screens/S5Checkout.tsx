"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  CheckCircle2,
  Smartphone,
  ArrowRight,
  MapPin,
} from "lucide-react";
import type { CartItem, GateWindow } from "@/lib/types";
import type { CampusGate } from "@/lib/config";
import { compareTrueCost, formatINR } from "@/lib/fees";

interface S5Props {
  gate: CampusGate;
  selectedWindow: GateWindow;
  cart: CartItem[];
  onCompleteSimulatedPayment: () => string;
  onGoToPickup: () => void;
}

const UPI_APPS = [
  { id: "gpay", label: "Google Pay (simulated)" },
  { id: "phonepe", label: "PhonePe (simulated)" },
  { id: "paytm", label: "Paytm UPI (simulated)" },
];

export function S5Checkout({
  gate,
  selectedWindow,
  cart,
  onCompleteSimulatedPayment,
  onGoToPickup,
}: S5Props) {
  const [selectedUpi, setSelectedUpi] = useState(UPI_APPS[0].id);
  const [paying, setPaying] = useState(false);
  const [paidCode, setPaidCode] = useState<string | null>(null);

  const itemsTotal =
    cart.reduce((s, c) => s + c.item.price * c.quantity, 0) || 150;
  const cmp = compareTrueCost(itemsTotal, selectedWindow.orders.length);

  function handlePay() {
    setPaying(true);
    setTimeout(() => {
      const code = onCompleteSimulatedPayment();
      setPaidCode(code);
      setPaying(false);
    }, 650);
  }

  if (paidCode) {
    return (
      <div className="flex flex-col flex-1 bg-white px-5 py-8 items-center justify-center text-center">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className="w-16 h-16 rounded-full bg-[#2E7D5B] text-white flex items-center justify-center mb-4"
        >
          <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
        </motion.div>

        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1E6] border border-[#FC8019] text-[#B93E04] text-[11px] font-bold px-3 py-1 mb-3">
          Simulated payment
        </span>

        <h1 className="text-xl font-extrabold text-[#231F20]">
          UPI payment succeeded (simulated)
        </h1>
        <p className="mt-1.5 text-sm text-[#5C534F] max-w-[280px]">
          No real money was charged. Your order joined the{" "}
          <strong>{selectedWindow.label}</strong> Gate Drop at{" "}
          <strong>{gate}</strong>.
        </p>

        <div className="mt-5 w-full rounded-2xl bg-[#FFF1E6] border border-[#EAD9CC] p-4 space-y-1">
          <div className="text-xs font-medium text-[#5C534F]">
            Your Gate Drop pickup code
          </div>
          <div className="text-3xl font-extrabold tracking-wider text-[#231F20] tabular-nums">
            {paidCode}
          </div>
          <div className="text-xs font-semibold text-[#2E7D5B] tabular-nums">
            Paid {formatINR(cmp.gateDrop.total)} · Saved{" "}
            {formatINR(cmp.gateDrop.savingsVsStandard)} vs solo
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToPickup}
          className="mt-6 w-full min-h-[48px] rounded-xl bg-[#FC8019] text-[#231F20] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#ff9338] cursor-pointer"
        >
          Track pickup status
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 bg-white">
      <div className="px-4 pt-3.5 pb-3 space-y-3.5 flex-1">
        {/* Explicit simulated banner */}
        <div className="rounded-xl bg-[#FFF1E6] border border-[#FC8019] px-3 py-2 flex items-center gap-2">
          <ShieldAlert
            className="w-4 h-4 text-[#B93E04] shrink-0"
            aria-hidden="true"
          />
          <span className="text-xs font-bold text-[#231F20]">
            Simulated payment — no real charges or orders
          </span>
        </div>

        <div>
          <h1 className="text-lg font-extrabold text-[#231F20]">Checkout</h1>
          <p className="text-xs text-[#5C534F] flex items-center gap-1 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-[#B93E04]" aria-hidden="true" />
            {selectedWindow.label} Gate Drop · {gate}
          </p>
        </div>

        {/* Order summary */}
        <div className="rounded-2xl border border-[#EAD9CC] p-3.5 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#5C534F]">
            Order summary
          </h2>
          {cart.length > 0 ? (
            <ul className="space-y-1.5 text-xs">
              {cart.map((c) => (
                <li
                  key={c.item.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="text-[#231F20]">
                    {c.quantity}× {c.item.name}
                  </span>
                  <span className="font-semibold text-[#231F20] tabular-nums">
                    {formatINR(c.item.price * c.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#231F20]">
                1× Chicken fried rice (demo meal)
              </span>
              <span className="font-semibold text-[#231F20] tabular-nums">
                ₹150
              </span>
            </div>
          )}

          <div className="border-t border-[#F2E7DD] pt-2 space-y-1 text-xs tabular-nums">
            <div className="flex justify-between text-[#5C534F]">
              <span>Items subtotal</span>
              <span>{formatINR(cmp.itemsTotal)}</span>
            </div>
            <div className="flex justify-between text-[#5C534F]">
              <span>
                Gate Drop fee share ({selectedWindow.orders.length}/
                {selectedWindow.capacity} orders)
              </span>
              <span className="font-bold text-[#B93E04]">
                {formatINR(cmp.gateDrop.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-[#5C534F]">
              <span>Platform fee</span>
              <span>{formatINR(cmp.gateDrop.platformFee)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#231F20] pt-1 border-t border-[#F2E7DD]">
              <span>Total to pay (simulated)</span>
              <span>{formatINR(cmp.gateDrop.total)}</span>
            </div>
          </div>

          {cmp.gateDrop.savingsVsStandard > 0 ? (
            <div className="rounded-lg bg-[#E6F4EE] text-[#1E5C41] px-2.5 py-1.5 text-[11px] font-semibold tabular-nums">
              You save {formatINR(cmp.gateDrop.savingsVsStandard)} compared to
              solo delivery ({formatINR(cmp.standard.total)}).
            </div>
          ) : null}
        </div>

        {/* Simulated UPI method */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-bold uppercase tracking-wide text-[#5C534F] flex items-center gap-1.5 mb-1">
            <Smartphone className="w-3.5 h-3.5 text-[#B93E04]" aria-hidden="true" />
            Simulated UPI app
          </legend>
          {UPI_APPS.map((app) => (
            <label
              key={app.id}
              className={`flex items-center gap-3 rounded-xl border-2 px-3 min-h-[46px] cursor-pointer text-xs font-semibold ${
                selectedUpi === app.id
                  ? "border-[#FC8019] bg-[#FFF1E6] text-[#231F20]"
                  : "border-[#EAD9CC] bg-white text-[#5C534F]"
              }`}
            >
              <input
                type="radio"
                name="upi-app"
                value={app.id}
                checked={selectedUpi === app.id}
                onChange={() => setSelectedUpi(app.id)}
                className="accent-[#E2570F] w-4 h-4"
              />
              <span>{app.label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="sticky bottom-0 px-4 py-3 bg-white border-t border-[#EAD9CC]">
        <button
          type="button"
          onClick={handlePay}
          disabled={paying}
          className="w-full min-h-[48px] rounded-xl bg-[#2E7D5B] text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#358f68] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {paying
            ? "Simulating UPI payment…"
            : `Pay ${formatINR(cmp.gateDrop.total)} (Simulated)`}
        </button>
      </div>
    </div>
  );
}
