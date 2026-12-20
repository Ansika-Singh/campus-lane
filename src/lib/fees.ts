import { FEE_CONFIG } from "./config";
import type { GateWindow } from "./types";

/**
 * Clamp and normalize a batch size to at least 1 order.
 */
function normalizeBatchSize(n: number): number {
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}

/**
 * Standard solo delivery fee (always ₹40 under illustrative assumptions).
 */
export function soloFee(): number {
  return FEE_CONFIG.TRIP_COST;
}

/**
 * Gate Drop delivery fee per order for `n` orders in a window.
 * Formula: max(MIN_FEE, ceil(TRIP_COST / effectiveN))
 * where effectiveN is capped at MAX_BATCH for a single rider trip.
 */
export function gateDropFee(n: number): number {
  const count = normalizeBatchSize(n);
  const effectiveN = Math.min(count, FEE_CONFIG.MAX_BATCH);
  return Math.max(
    FEE_CONFIG.MIN_FEE,
    Math.ceil(FEE_CONFIG.TRIP_COST / effectiveN)
  );
}

/**
 * Total meal cost under Standard solo delivery.
 */
export function totalStandard(itemsTotal: number): number {
  return itemsTotal + FEE_CONFIG.TRIP_COST + FEE_CONFIG.PLATFORM_FEE;
}

/**
 * Total meal cost under Gate Drop delivery for a window with `n` orders.
 */
export function totalGateDrop(itemsTotal: number, n: number): number {
  return itemsTotal + gateDropFee(n) + FEE_CONFIG.PLATFORM_FEE;
}

/**
 * Total meal cost under Student Bites dine-in (no delivery or platform fee).
 */
export function totalDineIn(itemsTotal: number): number {
  return itemsTotal;
}

/**
 * Full breakdown comparing all three options for a given basket subtotal and batch count.
 */
export function compareTrueCost(itemsTotal: number, ordersInWindow: number) {
  const stdDelivery = soloFee();
  const gdDelivery = gateDropFee(ordersInWindow);
  const platformFee = FEE_CONFIG.PLATFORM_FEE;

  const standard = totalStandard(itemsTotal);
  const gateDrop = totalGateDrop(itemsTotal, ordersInWindow);
  const dineIn = totalDineIn(itemsTotal);

  return {
    itemsTotal,
    ordersInWindow: normalizeBatchSize(ordersInWindow),
    standard: {
      deliveryFee: stdDelivery,
      platformFee,
      total: standard,
      savingsVsStandard: 0,
    },
    gateDrop: {
      deliveryFee: gdDelivery,
      platformFee,
      total: gateDrop,
      savingsVsStandard: standard - gateDrop,
    },
    dineIn: {
      deliveryFee: 0,
      platformFee: 0,
      total: dineIn,
      savingsVsStandard: standard - dineIn,
    },
  };
}

/**
 * Compute per-window operational summary for the Ops dashboard (S8).
 */
export function summarizeWindowOps(window: GateWindow) {
  const orderCount = window.orders.length;
  const uniqueEateries = new Set(
    window.orders.flatMap((o) => o.items.map((i) => i.eateryId))
  ).size;
  const tripsSolo = orderCount;
  const tripsPooled =
    orderCount === 0 ? 0 : Math.ceil(orderCount / FEE_CONFIG.MAX_BATCH);
  const tripsSaved = tripsSolo - tripsPooled;
  const costPerOrder =
    orderCount === 0 ? 0 : gateDropFee(orderCount);
  const totalSoloCost = orderCount * FEE_CONFIG.TRIP_COST;
  const totalPooledCost = tripsPooled * FEE_CONFIG.TRIP_COST;
  const totalSaving = totalSoloCost - totalPooledCost;

  return {
    windowId: window.id,
    label: window.label,
    status: window.status,
    orders: orderCount,
    capacity: window.capacity,
    eateries: uniqueEateries,
    tripsSolo,
    tripsPooled,
    tripsSaved,
    costPerOrder,
    totalSaving,
  };
}

/**
 * Format an integer rupee amount with the ₹ symbol.
 */
export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

/**
 * Format a countdown in seconds as MM:SS.
 */
export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
