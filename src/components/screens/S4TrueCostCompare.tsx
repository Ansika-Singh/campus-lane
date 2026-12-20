"use client";

import { ArrowRight, Plus, Minus, Utensils, Info } from "lucide-react";
import type { CartItem, GateWindow } from "@/lib/types";
import { FEE_CONFIG } from "@/lib/config";
import { compareTrueCost, formatINR } from "@/lib/fees";
import { FeeMeter } from "@/components/FeeMeter";

interface S4Props {
  selectedWindow: GateWindow;
  cart: CartItem[];
  onUpdateQty: (itemId: string, delta: number) => void;
  onAddQuickMeal: () => void;
  onProceedCheckout: () => void;
  onViewDineIn: () => void;
}

export function S4TrueCostCompare({
  selectedWindow,
  cart,
  onUpdateQty,
  onAddQuickMeal,
  onProceedCheckout,
  onViewDineIn,
}: S4Props) {
  const rawSubtotal = cart.reduce(
    (sum, c) => sum + c.item.price * c.quantity,
    0
  );
  const itemsTotal = rawSubtotal > 0 ? rawSubtotal : 150;
  const cmp = compareTrueCost(itemsTotal, selectedWindow.orders.length);

  return (
    <div className="flex flex-col flex-1 bg-white">
      <div className="px-4 pt-3.5 pb-3 space-y-3 flex-1">
        <div>
          <h1 className="text-lg font-extrabold text-[#231F20]">
            True cost per meal
          </h1>
          <p className="text-xs text-[#5C534F] mt-0.5">
            {selectedWindow.label} window · watch the fee fall as students join.
          </p>
        </div>

        {/* Animated live fee meter */}
        <FeeMeter
          joined={selectedWindow.orders.length}
          capacity={selectedWindow.capacity}
        />

        {/* Cart summary */}
        <div className="rounded-2xl border border-[#EAD9CC] bg-[#FFF1E6]/50 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#5C534F]">
              Your basket
            </h2>
            {cart.length === 0 ? (
              <span className="text-[11px] font-medium text-[#B93E04]">
                Showing ₹150 example meal
              </span>
            ) : null}
          </div>

          {cart.length === 0 ? (
            <button
              type="button"
              onClick={onAddQuickMeal}
              className="w-full min-h-[44px] rounded-xl bg-white border border-[#FC8019] text-[#231F20] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#FFF1E6] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#B93E04]" aria-hidden="true" />
              Add Chicken fried rice (₹150)
            </button>
          ) : (
            <div className="divide-y divide-[#EAD9CC]">
              {cart.map((entry) => (
                <div
                  key={entry.item.id}
                  className="py-1.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#231F20] truncate">
                      {entry.item.name}
                    </div>
                    <div className="text-[11px] text-[#5C534F] tabular-nums">
                      {entry.eateryName} · {formatINR(entry.item.price)}
                    </div>
                  </div>
                  <div className="inline-flex items-center rounded-lg border border-[#D4BEB0] bg-white shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(entry.item.id, -1)}
                      className="min-h-[36px] min-w-[34px] flex items-center justify-center cursor-pointer"
                      aria-label={`Decrease ${entry.item.name}`}
                    >
                      <Minus className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <span className="w-5 text-center text-xs font-bold tabular-nums">
                      {entry.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(entry.item.id, 1)}
                      className="min-h-[36px] min-w-[34px] flex items-center justify-center cursor-pointer"
                      aria-label={`Increase ${entry.item.name}`}
                    >
                      <Plus className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Three-column true cost comparison table */}
        <div className="rounded-2xl border border-[#EAD9CC] overflow-hidden">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#231F20] text-[#FFF1E6]">
                <th className="text-left py-2.5 px-2.5 font-semibold w-[31%]">
                  Cost
                </th>
                <th className="text-right py-2.5 px-2 font-semibold w-[23%]">
                  Standard
                </th>
                <th className="text-right py-2.5 px-2 font-bold bg-[#FC8019] text-[#231F20] w-[23%]">
                  Gate Drop
                </th>
                <th className="text-right py-2.5 px-2 font-semibold w-[23%]">
                  Dine-in
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2E7DD] tabular-nums">
              <tr>
                <td className="py-2.5 px-2.5 text-[#5C534F] font-medium">
                  Item total
                </td>
                <td className="py-2.5 px-2 text-right font-medium text-[#231F20]">
                  {formatINR(cmp.itemsTotal)}
                </td>
                <td className="py-2.5 px-2 text-right font-semibold bg-[#FFF1E6] text-[#231F20]">
                  {formatINR(cmp.itemsTotal)}
                </td>
                <td className="py-2.5 px-2 text-right font-medium text-[#231F20]">
                  {formatINR(cmp.itemsTotal)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-2.5 text-[#5C534F] font-medium">
                  Delivery fee
                </td>
                <td className="py-2.5 px-2 text-right text-[#231F20]">
                  {formatINR(cmp.standard.deliveryFee)}
                </td>
                <td className="py-2.5 px-2 text-right font-bold bg-[#FFF1E6] text-[#B93E04]">
                  {formatINR(cmp.gateDrop.deliveryFee)}
                </td>
                <td className="py-2.5 px-2 text-right text-[#2E7D5B] font-semibold">
                  ₹0
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-2.5 text-[#5C534F] font-medium">
                  Platform fee
                </td>
                <td className="py-2.5 px-2 text-right text-[#231F20]">
                  {formatINR(cmp.standard.platformFee)}
                </td>
                <td className="py-2.5 px-2 text-right bg-[#FFF1E6] text-[#231F20]">
                  {formatINR(cmp.gateDrop.platformFee)}
                </td>
                <td className="py-2.5 px-2 text-right text-[#2E7D5B] font-semibold">
                  ₹0
                </td>
              </tr>
              <tr className="bg-[#FAF5F0]">
                <td className="py-3 px-2.5 font-extrabold text-[#231F20]">
                  Total
                </td>
                <td className="py-3 px-2 text-right font-bold text-[#5C534F]">
                  {formatINR(cmp.standard.total)}
                </td>
                <td className="py-3 px-2 text-right text-sm font-extrabold bg-[#FFF1E6] text-[#231F20]">
                  {formatINR(cmp.gateDrop.total)}
                </td>
                <td className="py-3 px-2 text-right font-extrabold text-[#231F20]">
                  {formatINR(cmp.dineIn.total)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-2.5 text-[#5C534F] font-medium">
                  Savings
                </td>
                <td className="py-2.5 px-2 text-right text-[#5C534F]">—</td>
                <td className="py-2.5 px-2 text-right bg-[#FFF1E6]">
                  {cmp.gateDrop.savingsVsStandard > 0 ? (
                    <span className="inline-block rounded-full bg-[#2E7D5B] text-white text-[10px] font-bold px-2 py-0.5">
                      Save {formatINR(cmp.gateDrop.savingsVsStandard)}
                    </span>
                  ) : (
                    <span className="text-[#5C534F]">₹0</span>
                  )}
                </td>
                <td className="py-2.5 px-2 text-right">
                  <span className="inline-block rounded-full bg-[#2E7D5B] text-white text-[10px] font-bold px-2 py-0.5">
                    Save {formatINR(cmp.dineIn.savingsVsStandard)}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="flex items-start gap-1.5 text-[11px] text-[#5C534F] leading-snug">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B93E04]" aria-hidden="true" />
          <span>{FEE_CONFIG.ASSUMPTION_NOTE}</span>
        </p>
      </div>

      {/* Bottom CTAs */}
      <div className="sticky bottom-0 px-4 py-3 bg-white border-t border-[#EAD9CC] space-y-2">
        <button
          type="button"
          onClick={onProceedCheckout}
          className="w-full min-h-[48px] rounded-xl bg-[#FC8019] text-[#231F20] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#ff9338] transition-colors cursor-pointer"
        >
          Proceed to checkout · {formatINR(cmp.gateDrop.total)}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onViewDineIn}
          className="w-full min-h-[44px] rounded-xl bg-[#FFF1E6] border border-[#E6CDBD] text-[#231F20] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-[#fde3ce] transition-colors cursor-pointer"
        >
          <Utensils className="w-3.5 h-3.5 text-[#B93E04]" aria-hidden="true" />
          Or dine-in with Student Bites ({formatINR(cmp.dineIn.total)})
        </button>
      </div>
    </div>
  );
}
