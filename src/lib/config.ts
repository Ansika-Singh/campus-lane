/**
 * Campus Lane — Illustrative fee & pilot assumptions (single source of truth).
 * All monetary amounts are in Indian Rupees (₹).
 * These values match slide 4 of Team Pixel Pirates' business case deck.
 */
export const FEE_CONFIG = {
  /** Assumed rider cost per trip, in rupees (illustrative). */
  TRIP_COST: 40,
  /** Same in delivery options so savings come strictly from pooling delivery. */
  PLATFORM_FEE: 10,
  /** Floor on the Gate Drop delivery fee per order, in rupees. */
  MIN_FEE: 7,
  /** A window dispatches when it reaches 6 orders or its countdown ends. */
  MAX_BATCH: 6,
  /** Duration of each evening Gate Drop window, in minutes. */
  WINDOW_MINUTES: 20,
  /** Illustrative label shown alongside fee figures. */
  ASSUMPTION_NOTE:
    "Illustrative: assumes ₹40 rider cost per trip. Replace with Swiggy's actual figure.",
} as const;

export const SURVEY_EVIDENCE = {
  campus: "CIT, Bengaluru",
  under250Pct: 25,
  skipOrDelayPct: 15,
  eveningPeakPct: 30,
  eveningPeakWindow: "8–10 PM",
  dineoutMinBill: 799,
  studentCouponOff: 200,
  studentRewardsEnrolments: "3 lakh+",
} as const;

export const CAMPUS_GATES = [
  "Main gate",
  "North hostel gate",
  "Girls hostel gate",
  "Academic block gate",
] as const;

export type CampusGate = (typeof CAMPUS_GATES)[number];

export const PILOT_METRICS = {
  targetFillOrders: 4,
  targetFillRatePct: 60,
  reorderTargetPct: 40,
  /** Simulated baseline repeat order share for Ops view KPI tile. */
  simulatedRepeatOrdersPct: 38,
} as const;
