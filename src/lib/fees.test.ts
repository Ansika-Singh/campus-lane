import { describe, it, expect } from "vitest";
import { FEE_CONFIG } from "./config";
import {
  soloFee,
  gateDropFee,
  totalStandard,
  totalGateDrop,
  totalDineIn,
  compareTrueCost,
  summarizeWindowOps,
} from "./fees";
import type { GateWindow } from "./types";

describe("Campus Lane Fee Engine (Section 5)", () => {
  it("keeps illustrative constants aligned with the business case deck", () => {
    expect(FEE_CONFIG.TRIP_COST).toBe(40);
    expect(FEE_CONFIG.PLATFORM_FEE).toBe(10);
    expect(FEE_CONFIG.MIN_FEE).toBe(7);
    expect(FEE_CONFIG.MAX_BATCH).toBe(6);
  });

  it("returns solo delivery fee of ₹40", () => {
    expect(soloFee()).toBe(40);
  });

  it.each([
    { n: 1, expectedFee: 40, expectedTotal150: 200 },
    { n: 2, expectedFee: 20, expectedTotal150: 180 },
    { n: 3, expectedFee: 14, expectedTotal150: 174 },
    { n: 4, expectedFee: 10, expectedTotal150: 170 },
    { n: 6, expectedFee: 7, expectedTotal150: 167 },
  ])(
    "computes exact Gate Drop fee and ₹150 meal total for n=$n",
    ({ n, expectedFee, expectedTotal150 }) => {
      expect(gateDropFee(n)).toBe(expectedFee);
      expect(totalGateDrop(150, n)).toBe(expectedTotal150);
    }
  );

  it("enforces MIN_FEE floor when n exceeds MAX_BATCH", () => {
    expect(gateDropFee(7)).toBe(7);
    expect(gateDropFee(10)).toBe(7);
    expect(gateDropFee(12)).toBe(7);
    expect(totalGateDrop(150, 10)).toBe(167);
  });

  it("handles n <= 0 safely as a solo order", () => {
    expect(gateDropFee(0)).toBe(40);
    expect(gateDropFee(-3)).toBe(40);
  });

  it("computes standard and dine-in totals accurately for a ₹150 meal", () => {
    expect(totalStandard(150)).toBe(200);
    expect(totalDineIn(150)).toBe(150);
  });

  it("produces correct savings breakdown in compareTrueCost", () => {
    const cmp4 = compareTrueCost(150, 4);
    expect(cmp4.standard.total).toBe(200);
    expect(cmp4.gateDrop.total).toBe(170);
    expect(cmp4.gateDrop.deliveryFee).toBe(10);
    expect(cmp4.gateDrop.savingsVsStandard).toBe(30);
    expect(cmp4.dineIn.total).toBe(150);
    expect(cmp4.dineIn.savingsVsStandard).toBe(50);
  });

  it("summarizes ops metrics accurately for a batch window", () => {
    const mockWindow: GateWindow = {
      id: "w-2020",
      startsAt: "20:20",
      label: "8:20 PM",
      capacity: 6,
      initialCountdownSec: 1200,
      status: "open",
      orders: [
        {
          id: "o1",
          studentName: "Aarav",
          windowId: "w-2020",
          code: "CL-101",
          items: [
            {
              id: "m1",
              eateryId: "e-biryani",
              name: "Chicken biryani",
              price: 160,
              veg: false,
              studentTier: true,
            },
          ],
        },
        {
          id: "o2",
          studentName: "Diya",
          windowId: "w-2020",
          code: "CL-102",
          items: [
            {
              id: "m2",
              eateryId: "e-annapurna",
              name: "Masala dosa",
              price: 80,
              veg: true,
              studentTier: false,
            },
          ],
        },
        {
          id: "o3",
          studentName: "Rohan",
          windowId: "w-2020",
          code: "CL-103",
          items: [
            {
              id: "m1",
              eateryId: "e-biryani",
              name: "Chicken biryani",
              price: 160,
              veg: false,
              studentTier: true,
            },
          ],
        },
        {
          id: "o4",
          studentName: "Meera",
          windowId: "w-2020",
          code: "CL-104",
          items: [
            {
              id: "m3",
              eateryId: "e-noodle",
              name: "Veg hakka noodles",
              price: 110,
              veg: true,
              studentTier: true,
            },
          ],
        },
      ],
    };

    const ops = summarizeWindowOps(mockWindow);
    expect(ops.orders).toBe(4);
    expect(ops.eateries).toBe(3);
    expect(ops.tripsSolo).toBe(4);
    expect(ops.tripsPooled).toBe(1);
    expect(ops.tripsSaved).toBe(3);
    expect(ops.costPerOrder).toBe(10);
    expect(ops.totalSaving).toBe(120);
  });
});
