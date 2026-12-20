"use client";

import { BadgeCheck, MapPin, ArrowRight, Utensils, BarChart3 } from "lucide-react";
import { CAMPUS_GATES, SURVEY_EVIDENCE, type CampusGate } from "@/lib/config";
import type { DataSource } from "@/lib/types";
import { DataSourceChip } from "@/components/DataSourceChip";

interface S1Props {
  gate: CampusGate;
  onGateChange: (gate: CampusGate) => void;
  onSeeGateDrops: () => void;
  onOpenStudentBites: () => void;
  onOpenOps: () => void;
  dataSource: DataSource;
}

export function S1CampusMode({
  gate,
  onGateChange,
  onSeeGateDrops,
  onOpenStudentBites,
  onOpenOps,
  dataSource,
}: S1Props) {
  return (
    <div className="flex flex-col flex-1 bg-[#231F20] text-[#FFF1E6]">
      {/* Hero section matching Slide 1 of the business case deck */}
      <div className="px-5 pt-5 pb-5 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2E7D5B] text-white px-3 py-1 text-xs font-semibold">
            <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            College ID verified
          </span>
          <DataSourceChip source={dataSource} dark />
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FC8019]">
            Team Pixel Pirates · {SURVEY_EVIDENCE.campus}
          </p>
          <h1 className="mt-1.5 text-[26px] font-extrabold leading-tight text-white">
            Campus Lane
          </h1>
          <p className="mt-1.5 text-sm text-[#e8ddd5] leading-relaxed">
            Swiggy&apos;s student offers miss the ₹150 meal. We pool evening
            deliveries to your gate and add a ₹100–250 dining tier.
          </p>
        </div>

        {/* Survey evidence card matching Slide 1 dark brown panel */}
        <div className="rounded-2xl bg-[#3B2F2A] border border-[#54443d] p-4 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FC8019]">
            Our campus survey ({SURVEY_EVIDENCE.campus})
          </p>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-[#231F20]/60 p-2.5">
              <div className="text-xl font-extrabold text-[#FC8019] tabular-nums">
                {SURVEY_EVIDENCE.under250Pct}%
              </div>
              <div className="mt-0.5 text-[11px] leading-tight text-[#e8ddd5]">
                order under ₹250
              </div>
            </div>
            <div className="rounded-xl bg-[#231F20]/60 p-2.5">
              <div className="text-xl font-extrabold text-[#FC8019] tabular-nums">
                {SURVEY_EVIDENCE.skipOrDelayPct}%
              </div>
              <div className="mt-0.5 text-[11px] leading-tight text-[#e8ddd5]">
                skip or delay
              </div>
            </div>
            <div className="rounded-xl bg-[#231F20]/60 p-2.5">
              <div className="text-xl font-extrabold text-[#FC8019] tabular-nums">
                {SURVEY_EVIDENCE.eveningPeakPct}%
              </div>
              <div className="mt-0.5 text-[11px] leading-tight text-[#e8ddd5]">
                orders {SURVEY_EVIDENCE.eveningPeakWindow}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#d9cfc7] leading-snug border-t border-[#54443d] pt-2.5">
            Big-basket terms (2025): Dineout 20% needs ₹
            {SURVEY_EVIDENCE.dineoutMinBill}+; ₹{SURVEY_EVIDENCE.studentCouponOff}{" "}
            coupon targets large orders; {SURVEY_EVIDENCE.studentRewardsEnrolments}{" "}
            Student Rewards enrolments.
          </p>
        </div>

        {/* Campus gate selector */}
        <div className="rounded-2xl bg-[#FFF1E6] text-[#231F20] p-4 space-y-3">
          <div>
            <label
              htmlFor="campus-gate-select"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#231F20] mb-1.5"
            >
              <MapPin className="w-4 h-4 text-[#B93E04]" aria-hidden="true" />
              Drop-off campus gate
            </label>
            <select
              id="campus-gate-select"
              value={gate}
              onChange={(e) => onGateChange(e.target.value as CampusGate)}
              className="w-full min-h-[44px] rounded-xl bg-white border border-[#D4BEB0] px-3 text-sm font-medium text-[#231F20]"
            >
              {CAMPUS_GATES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-[#5C534F]">
              Simulated College ID mode — no real login or order.
            </p>
          </div>

          <button
            type="button"
            onClick={onSeeGateDrops}
            className="w-full min-h-[48px] rounded-xl bg-[#FC8019] text-[#231F20] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#ff9338] transition-colors cursor-pointer"
          >
            See tonight&apos;s Gate Drops
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick secondary entry points */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenStudentBites}
            className="min-h-[44px] rounded-xl bg-[#3B2F2A] border border-[#54443d] text-[#FFF1E6] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#4b3c36] transition-colors cursor-pointer"
          >
            <Utensils className="w-3.5 h-3.5 text-[#FC8019]" aria-hidden="true" />
            Student Bites (Dine)
          </button>
          <button
            type="button"
            onClick={onOpenOps}
            className="min-h-[44px] rounded-xl bg-[#3B2F2A] border border-[#54443d] text-[#FFF1E6] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#4b3c36] transition-colors cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#FC8019]" aria-hidden="true" />
            Swiggy Ops view
          </button>
        </div>
      </div>
    </div>
  );
}
