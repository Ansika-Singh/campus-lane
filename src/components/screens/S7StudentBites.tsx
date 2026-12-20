"use client";

import { useState } from "react";
import { ShieldCheck, Star, Clock, QrCode, X, MapPin } from "lucide-react";
import type { DataSource, Eatery, MenuItem } from "@/lib/types";
import { formatINR } from "@/lib/fees";
import { DataSourceChip } from "@/components/DataSourceChip";
import { VegBadge } from "@/components/VegBadge";

interface S7Props {
  eateries: Eatery[];
  menuItems: MenuItem[];
  dataSource: DataSource;
}

export function S7StudentBites({ eateries, menuItems, dataSource }: S7Props) {
  const [passEatery, setPassEatery] = useState<Eatery | null>(null);

  const biteEateries = eateries.map((eatery) => {
    const tierMeals = menuItems.filter(
      (m) => m.eateryId === eatery.id && m.price >= 100 && m.price <= 250
    );
    const fallbackMeals = menuItems.filter(
      (m) => m.eateryId === eatery.id && m.price <= 250
    );
    return {
      eatery,
      meals: tierMeals.length > 0 ? tierMeals : fallbackMeals.slice(0, 2),
      hasTierMeal: tierMeals.length > 0,
    };
  });

  function makePassCode(eateryId: string) {
    const suffix = eateryId.replace("e-", "").slice(0, 3).toUpperCase();
    return `BITES-${suffix}-204`;
  }

  return (
    <div className="flex flex-col flex-1 bg-white">
      <div className="px-4 pt-3.5 pb-2.5 border-b border-[#EAD9CC] space-y-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h1 className="text-lg font-extrabold text-[#231F20]">
            Student Bites
          </h1>
          <DataSourceChip source={dataSource} />
        </div>
        <p className="text-xs text-[#5C534F]">
          Small eateries near campus with a <strong>₹100–250</strong> dine-in
          student meal tier — no ₹799 minimum bill.
        </p>
      </div>

      <div className="px-4 py-3 space-y-3 flex-1">
        {biteEateries.map(({ eatery, meals, hasTierMeal }) => (
          <article
            key={eatery.id}
            className="rounded-2xl border border-[#EAD9CC] bg-white overflow-hidden"
          >
            <div className="p-3.5 bg-[#FFF1E6]/70 border-b border-[#EAD9CC]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-[#231F20]">
                    {eatery.name}
                  </h2>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[#5C534F] flex-wrap">
                    <span>{eatery.cuisine}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-0.5">
                      <MapPin className="w-3 h-3 text-[#B93E04]" aria-hidden="true" />
                      {eatery.distanceM} m
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B] text-white text-[11px] font-bold px-2 py-0.5 tabular-nums shrink-0">
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  {eatery.studentRating.toFixed(1)}
                </span>
              </div>

              <div className="mt-2 flex items-center gap-2 flex-wrap">
                {eatery.fssai ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#9CD4BA] text-[#1E5C41] text-[10px] font-semibold px-2 py-0.5">
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    FSSAI verified
                  </span>
                ) : null}
                {eatery.offPeakSlot ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E6CDBD] text-[#B93E04] text-[10px] font-semibold px-2 py-0.5">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    Off-peak: {eatery.offPeakSlot}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="p-3.5 space-y-2.5">
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#5C534F]">
                  {hasTierMeal ? "₹100–250 student meals" : "Quick snack combos"}
                </div>
                {meals.map((meal) => (
                  <div
                    key={meal.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[#231F20] font-medium">
                      <VegBadge veg={meal.veg} />
                      {meal.name}
                    </span>
                    <span className="font-bold text-[#231F20] tabular-nums">
                      {formatINR(meal.price)}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setPassEatery(eatery)}
                className="w-full min-h-[44px] rounded-xl bg-[#231F20] text-[#FFF1E6] text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#3B2F2A] transition-colors cursor-pointer"
              >
                <QrCode className="w-4 h-4 text-[#FC8019]" aria-hidden="true" />
                Show student pass
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Simulated Student Pass modal */}
      {passEatery ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-pass-title"
        >
          <div className="w-full max-w-[340px] rounded-2xl bg-[#231F20] text-[#FFF1E6] p-5 border border-[#54443d] shadow-2xl relative text-center space-y-3">
            <button
              type="button"
              onClick={() => setPassEatery(null)}
              className="absolute top-2 right-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#FFF1E6] hover:bg-[#3B2F2A] cursor-pointer"
              aria-label="Close student pass"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="inline-block rounded-full bg-[#2E7D5B] text-white text-[10px] font-bold px-2.5 py-0.5 uppercase tracking-wide">
              College ID verified
            </span>
            <h2 id="student-pass-title" className="text-lg font-extrabold text-white">
              {passEatery.name}
            </h2>
            <p className="text-xs text-[#d9cfc7]">
              Off-peak window: {passEatery.offPeakSlot ?? "2:30–5:30 PM"}
            </p>

            <div className="rounded-xl bg-white text-[#231F20] py-4 px-3 space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5C534F]">
                Student Bites pass code
              </div>
              <div className="text-2xl font-extrabold tracking-wider tabular-nums">
                {makePassCode(passEatery.id)}
              </div>
              <div className="text-[11px] text-[#2E7D5B] font-semibold">
                ₹100–250 student tier · ₹0 delivery
              </div>
            </div>

            <p className="text-[11px] text-[#c7b9af]">
              Simulated pass for case-study demo. Not valid for real redemption.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
