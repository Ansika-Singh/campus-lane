"use client";

import { useState, useMemo } from "react";
import { Star, ShieldCheck, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import type { CartItem, DataSource, Eatery, GateWindow, MenuItem } from "@/lib/types";
import { formatINR, gateDropFee } from "@/lib/fees";
import { DataSourceChip } from "@/components/DataSourceChip";
import { VegBadge } from "@/components/VegBadge";

interface S3Props {
  selectedWindow: GateWindow;
  eateries: Eatery[];
  menuItems: MenuItem[];
  dataSource: DataSource;
  cart: CartItem[];
  onAddToCart: (item: MenuItem, eateryName: string) => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onGoToCompare: () => void;
  onChangeWindow: () => void;
}

type DietFilter = "all" | "veg" | "nonveg";

export function S3EateriesMenu({
  selectedWindow,
  eateries,
  menuItems,
  dataSource,
  cart,
  onAddToCart,
  onUpdateQty,
  onGoToCompare,
  onChangeWindow,
}: S3Props) {
  const [diet, setDiet] = useState<DietFilter>("all");
  const [under250, setUnder250] = useState(true);

  const fee = gateDropFee(selectedWindow.orders.length);

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cart) map.set(c.item.id, c.quantity);
    return map;
  }, [cart]);

  const cartItemCount = cart.reduce((s, c) => s + c.quantity, 0);
  const cartSubtotal = cart.reduce(
    (s, c) => s + c.item.price * c.quantity,
    0
  );

  const filteredSections = useMemo(() => {
    return eateries
      .map((eatery) => {
        const items = menuItems.filter((item) => {
          if (item.eateryId !== eatery.id) return false;
          if (diet === "veg" && !item.veg) return false;
          if (diet === "nonveg" && item.veg) return false;
          if (under250 && item.price >= 250) return false;
          return true;
        });
        return { eatery, items };
      })
      .filter((section) => section.items.length > 0);
  }, [eateries, menuItems, diet, under250]);

  return (
    <div className="flex flex-col flex-1 bg-white">
      {/* Window & data chip header */}
      <div className="px-4 pt-3.5 pb-2.5 space-y-2.5 border-b border-[#EAD9CC]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h1 className="text-lg font-extrabold text-[#231F20]">
            Pick your meal
          </h1>
          <DataSourceChip source={dataSource} />
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#FFF1E6] px-3 py-2">
          <div className="text-xs text-[#231F20] tabular-nums">
            <span className="font-bold">{selectedWindow.label}</span> Gate Drop
            · {selectedWindow.orders.length}/{selectedWindow.capacity} joined ·{" "}
            <span className="font-bold text-[#B93E04]">{formatINR(fee)}</span> fee
          </div>
          <button
            type="button"
            onClick={onChangeWindow}
            className="text-xs font-semibold text-[#B93E04] underline underline-offset-2 min-h-[32px] px-1 cursor-pointer"
          >
            Change
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Menu filters">
          {(["all", "veg", "nonveg"] as DietFilter[]).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setDiet(opt)}
              aria-pressed={diet === opt}
              className={`min-h-[38px] px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                diet === opt
                  ? "bg-[#231F20] text-white border-[#231F20]"
                  : "bg-white text-[#231F20] border-[#D4BEB0] hover:bg-[#FFF1E6]"
              }`}
            >
              {opt === "all" ? "All" : opt === "veg" ? "Veg" : "Non-veg"}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setUnder250((prev) => !prev)}
            aria-pressed={under250}
            className={`min-h-[38px] px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              under250
                ? "bg-[#2E7D5B] text-white border-[#2E7D5B]"
                : "bg-white text-[#231F20] border-[#D4BEB0] hover:bg-[#FFF1E6]"
            }`}
          >
            {under250 ? "✓ " : ""}Under ₹250
          </button>
        </div>
      </div>

      {/* Eatery & menu list */}
      <div className="px-4 py-3 space-y-4 flex-1">
        {filteredSections.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF1E6] p-5 text-center text-sm text-[#5C534F]">
            No items match your filters. Try turning off a filter above.
          </div>
        ) : (
          filteredSections.map(({ eatery, items }) => (
            <section
              key={eatery.id}
              className="rounded-2xl border border-[#EAD9CC] overflow-hidden bg-white"
            >
              <div className="bg-[#FFF1E6] px-3.5 py-2.5 border-b border-[#EAD9CC]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#231F20]">
                      {eatery.name}
                    </h2>
                    <p className="text-[11px] text-[#5C534F]">
                      {eatery.cuisine} · {eatery.distanceM} m ·{" "}
                      <span className="capitalize">{eatery.source}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {eatery.fssai ? (
                      <span
                        className="inline-flex items-center gap-0.5 rounded-full bg-white border border-[#9CD4BA] text-[#1E5C41] text-[10px] font-semibold px-2 py-0.5"
                        title="FSSAI hygiene verified (sample)"
                      >
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                        FSSAI
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#2E7D5B] text-white text-[10px] font-semibold px-2 py-0.5 tabular-nums">
                      <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                      {eatery.studentRating.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[#F2E7DD]">
                {items.map((item) => {
                  const qty = cartQtyMap.get(item.id) ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <VegBadge veg={item.veg} />
                          <span className="text-sm font-semibold text-[#231F20] truncate">
                            {item.name}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-sm font-bold text-[#231F20] tabular-nums">
                            {formatINR(item.price)}
                          </span>
                          {item.studentTier ? (
                            <span className="rounded bg-[#FFF1E6] border border-[#F0CFAF] text-[#B93E04] text-[10px] font-semibold px-1.5 py-0.5">
                              Student tier
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddToCart(item, eatery.name)}
                          className="min-h-[44px] min-w-[74px] px-3 rounded-xl bg-[#FC8019] text-[#231F20] font-bold text-xs flex items-center justify-center gap-1 hover:bg-[#ff9338] transition-colors shrink-0 cursor-pointer"
                          aria-label={`Add ${item.name} to cart`}
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          Add
                        </button>
                      ) : (
                        <div className="inline-flex items-center rounded-xl border border-[#FC8019] bg-[#FFF1E6] shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="min-h-[44px] min-w-[38px] flex items-center justify-center text-[#231F20] hover:bg-[#fde3ce] rounded-l-xl cursor-pointer"
                            aria-label={`Remove one ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center text-xs font-extrabold text-[#231F20] tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="min-h-[44px] min-w-[38px] flex items-center justify-center text-[#231F20] hover:bg-[#fde3ce] rounded-r-xl cursor-pointer"
                            aria-label={`Add one more ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Sticky cart bar */}
      <div className="sticky bottom-0 px-4 py-3 bg-white border-t border-[#EAD9CC]">
        {cartItemCount > 0 ? (
          <button
            type="button"
            onClick={onGoToCompare}
            className="w-full min-h-[48px] rounded-xl bg-[#231F20] text-white px-4 flex items-center justify-between gap-2 hover:bg-[#3B2F2A] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 text-left">
              <ShoppingBag className="w-4 h-4 text-[#FC8019]" aria-hidden="true" />
              <div className="leading-tight">
                <div className="text-xs font-bold tabular-nums">
                  {cartItemCount} item{cartItemCount > 1 ? "s" : ""} ·{" "}
                  {formatINR(cartSubtotal)}
                </div>
                <div className="text-[11px] text-[#d9cfc7] tabular-nums">
                  +{formatINR(fee)} Gate Drop delivery
                </div>
              </div>
            </div>
            <span className="text-xs font-bold text-[#FC8019] inline-flex items-center gap-1">
              Compare cost
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        ) : (
          <div className="min-h-[44px] rounded-xl bg-[#FFF1E6] text-[#5C534F] text-xs font-medium flex items-center justify-center px-3 text-center">
            Add any meal above to compare its true cost
          </div>
        )}
      </div>
    </div>
  );
}
