"use client";

import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, CalendarClock, Utensils, Scale, BarChart3 } from "lucide-react";
import initialWindowsData from "@/data/windows.json";
import { FEE_CONFIG, type CampusGate } from "@/lib/config";
import type {
  CartItem,
  DataSource,
  Eatery,
  GateWindow,
  MenuItem,
  OrderStatus,
  ScreenId,
} from "@/lib/types";
import { PhoneFrame } from "./PhoneFrame";
import { Footer } from "./Footer";
import { DemoControls } from "./DemoControls";
import { S1CampusMode } from "./screens/S1CampusMode";
import { S2GateDropBoard } from "./screens/S2GateDropBoard";
import { S3EateriesMenu } from "./screens/S3EateriesMenu";
import { S4TrueCostCompare } from "./screens/S4TrueCostCompare";
import { S5Checkout } from "./screens/S5Checkout";
import { S6PickupStatus } from "./screens/S6PickupStatus";
import { S7StudentBites } from "./screens/S7StudentBites";
import { S8OpsView } from "./screens/S8OpsView";

const FAKE_STUDENT_NAMES = [
  "Rohan V.",
  "Diya P.",
  "Arjun M.",
  "Kavya S.",
  "Nikhil R.",
  "Tanvi G.",
  "Siddharth K.",
  "Isha B.",
  "Varun D.",
  "Pooja T.",
];

const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  "preparing",
  "picked_up",
  "arrived",
  "collected",
];

function cloneInitialWindows(): GateWindow[] {
  return JSON.parse(JSON.stringify(initialWindowsData)) as GateWindow[];
}

function buildInitialCountdowns(windows: GateWindow[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const w of windows) {
    map[w.id] = w.initialCountdownSec;
  }
  return map;
}

interface CampusLaneAppProps {
  initialEateries: Eatery[];
  initialMenuItems: MenuItem[];
  initialDataSource: DataSource;
}

export function CampusLaneApp({
  initialEateries,
  initialMenuItems,
  initialDataSource,
}: CampusLaneAppProps) {
  const [screen, setScreen] = useState<ScreenId>("S1");
  const [gate, setGate] = useState<CampusGate>("Main gate");
  const [windows, setWindows] = useState<GateWindow[]>(() =>
    cloneInitialWindows()
  );
  const [countdowns, setCountdowns] = useState<Record<string, number>>(() =>
    buildInitialCountdowns(cloneInitialWindows())
  );
  // Default to 8:20 PM (2 of 6 joined, ₹20 fee) to align directly with the demo script
  const [selectedWindowId, setSelectedWindowId] = useState<string>("w-2020");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [pickupCode, setPickupCode] = useState<string>("CL-742");
  const [orderStatus, setOrderStatus] = useState<OrderStatus>("preparing");
  const [demoCounter, setDemoCounter] = useState<number>(0);

  const [eateries] = useState<Eatery[]>(initialEateries);
  const [menuItems] = useState<MenuItem[]>(initialMenuItems);
  const [dataSource] = useState<DataSource>(initialDataSource);

  const selectedWindow =
    windows.find((w) => w.id === selectedWindowId) ?? windows[1];

  // Gentle live countdown ticker (1s)
  useEffect(() => {
    const id = setInterval(() => {
      setCountdowns((prev) => {
        const next: Record<string, number> = {};
        let changed = false;
        for (const w of windows) {
          const cur = prev[w.id] ?? w.initialCountdownSec;
          if (w.status === "open" && cur > 0) {
            next[w.id] = cur - 1;
            changed = true;
          } else {
            next[w.id] = cur;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [windows]);

  const handleAddToCart = useCallback((item: MenuItem, eateryName: string) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      const next = existing
        ? prev.map((c) =>
            c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
          )
        : [...prev, { item, eateryName, quantity: 1 }];
      return next;
    });
  }, []);

  const handleUpdateQty = useCallback((itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.item.id === itemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const handleAddQuickMeal = useCallback(() => {
    const item =
      menuItems.find((m) => m.price === 150) ??
      menuItems.find((m) => m.studentTier) ??
      menuItems[0];
    if (!item) return;
    const eatery = eateries.find((e) => e.id === item.eateryId);
    handleAddToCart(item, eatery?.name ?? "Noodle Box");
  }, [menuItems, eateries, handleAddToCart]);

  const handleAddStudent = useCallback(
    (windowId: string) => {
      const nameIdx = demoCounter;
      const itemIdx = demoCounter % menuItems.length;
      const sampleItem = menuItems[itemIdx];
      setDemoCounter((c) => c + 1);

      setWindows((prev) =>
        prev.map((w) => {
          if (w.id !== windowId || w.orders.length >= w.capacity) return w;
          const newCount = w.orders.length + 1;
          const newOrder = {
            id: `demo-${Date.now()}-${nameIdx}`,
            studentName: FAKE_STUDENT_NAMES[nameIdx % FAKE_STUDENT_NAMES.length],
            windowId: w.id,
            code: `CL-${500 + nameIdx * 7}`,
            items: sampleItem ? [sampleItem] : [],
          };
          return {
            ...w,
            orders: [...w.orders, newOrder],
            status: newCount >= w.capacity ? "dispatched" : w.status,
          };
        })
      );
    },
    [demoCounter, menuItems]
  );

  const handleAutoFill = useCallback(
    (windowId: string) => {
      setWindows((prev) =>
        prev.map((w) => {
          if (w.id !== windowId) return w;
          const needed = w.capacity - w.orders.length;
          if (needed <= 0) return { ...w, status: "dispatched" };
          const extras = Array.from({ length: needed }).map((_, i) => {
            const pick = menuItems[(w.orders.length + i) % menuItems.length];
            return {
              id: `fill-${Date.now()}-${i}`,
              studentName:
                FAKE_STUDENT_NAMES[(w.orders.length + i) % FAKE_STUDENT_NAMES.length],
              windowId: w.id,
              code: `CL-${610 + i * 9}`,
              items: pick ? [pick] : [],
            };
          });
          return {
            ...w,
            orders: [...w.orders, ...extras],
            status: "dispatched",
          };
        })
      );
    },
    [menuItems]
  );

  const handleJumpClock = useCallback(() => {
    setCountdowns((prev) => {
      const next: Record<string, number> = {};
      for (const w of windows) {
        const cur = prev[w.id] ?? w.initialCountdownSec;
        next[w.id] = Math.max(0, cur - 300);
      }
      return next;
    });

    setWindows((prev) =>
      prev.map((w) => {
        const cur = countdowns[w.id] ?? w.initialCountdownSec;
        if (cur - 300 <= 0 && w.orders.length > 0) {
          return { ...w, status: "dispatched" };
        }
        return w;
      })
    );

    setOrderStatus((prev) => {
      const idx = ORDER_STATUS_SEQUENCE.indexOf(prev);
      return ORDER_STATUS_SEQUENCE[
        Math.min(idx + 1, ORDER_STATUS_SEQUENCE.length - 1)
      ];
    });
  }, [windows, countdowns]);

  const handleReset = useCallback(() => {
    const fresh = cloneInitialWindows();
    setWindows(fresh);
    setCountdowns(buildInitialCountdowns(fresh));
    setSelectedWindowId("w-2020");
    setCart([]);
    setPickupCode("CL-742");
    setOrderStatus("preparing");
    setGate("Main gate");
    setScreen("S1");
    setDemoCounter(0);
  }, []);

  const handleCompleteSimulatedPayment = useCallback(() => {
    const code = `CL-${700 + Math.floor((Date.now() % 280))}`;
    setPickupCode(code);
    setOrderStatus("preparing");

    const orderItems =
      cart.length > 0
        ? cart.flatMap((c) => Array.from({ length: c.quantity }, () => c.item))
        : menuItems.filter((m) => m.price === 150).slice(0, 1);

    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== selectedWindowId) return w;
        if (w.orders.some((o) => o.isUserOrder)) return w;
        const capped = w.orders.length >= FEE_CONFIG.MAX_BATCH;
        const updatedOrders = capped
          ? w.orders
          : [
              ...w.orders,
              {
                id: `user-${Date.now()}`,
                studentName: "You (CIT student)",
                windowId: w.id,
                code,
                items: orderItems,
                isUserOrder: true,
              },
            ];
        return {
          ...w,
          orders: updatedOrders,
          status:
            updatedOrders.length >= w.capacity ? "dispatched" : w.status,
        };
      })
    );

    // Fire non-blocking cart preview through MCP adapter (read-only / cart only)
    if (cart.length > 0) {
      void fetch("/api/swiggy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart }),
      }).catch(() => {});
    }

    return code;
  }, [cart, menuItems, selectedWindowId]);

  const handleAdvanceStatus = useCallback(() => {
    setOrderStatus((prev) => {
      const idx = ORDER_STATUS_SEQUENCE.indexOf(prev);
      return ORDER_STATUS_SEQUENCE[
        Math.min(idx + 1, ORDER_STATUS_SEQUENCE.length - 1)
      ];
    });
  }, []);

  const handleBack = useCallback(() => {
    const backMap: Record<ScreenId, ScreenId> = {
      S1: "S1",
      S2: "S1",
      S3: "S2",
      S4: "S3",
      S5: "S4",
      S6: "S5",
      S7: "S2",
      S8: "S2",
    };
    setScreen(backMap[screen]);
  }, [screen]);

  const isOps = screen === "S8";

  const renderScreen = () => {
    switch (screen) {
      case "S1":
        return (
          <S1CampusMode
            gate={gate}
            onGateChange={setGate}
            onSeeGateDrops={() => setScreen("S2")}
            onOpenStudentBites={() => setScreen("S7")}
            onOpenOps={() => setScreen("S8")}
            dataSource={dataSource}
          />
        );
      case "S2":
        return (
          <S2GateDropBoard
            gate={gate}
            windows={windows}
            countdowns={countdowns}
            selectedWindowId={selectedWindowId}
            onSelectWindow={setSelectedWindowId}
            onContinue={() => setScreen("S3")}
          />
        );
      case "S3":
        return (
          <S3EateriesMenu
            selectedWindow={selectedWindow}
            eateries={eateries}
            menuItems={menuItems}
            dataSource={dataSource}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onGoToCompare={() => setScreen("S4")}
            onChangeWindow={() => setScreen("S2")}
          />
        );
      case "S4":
        return (
          <S4TrueCostCompare
            selectedWindow={selectedWindow}
            cart={cart}
            onUpdateQty={handleUpdateQty}
            onAddQuickMeal={handleAddQuickMeal}
            onProceedCheckout={() => setScreen("S5")}
            onViewDineIn={() => setScreen("S7")}
          />
        );
      case "S5":
        return (
          <S5Checkout
            gate={gate}
            selectedWindow={selectedWindow}
            cart={cart}
            onCompleteSimulatedPayment={handleCompleteSimulatedPayment}
            onGoToPickup={() => setScreen("S6")}
          />
        );
      case "S6":
        return (
          <S6PickupStatus
            gate={gate}
            pickupCode={pickupCode}
            selectedWindow={selectedWindow}
            countdownSec={countdowns[selectedWindow.id] ?? 600}
            orderStatus={orderStatus}
            onAdvanceStatus={handleAdvanceStatus}
            onOpenStudentBites={() => setScreen("S7")}
            onOpenOps={() => setScreen("S8")}
          />
        );
      case "S7":
        return (
          <S7StudentBites
            eateries={eateries}
            menuItems={menuItems}
            dataSource={dataSource}
          />
        );
      case "S8":
        return <S8OpsView windows={windows} dataSource={dataSource} />;
    }
  };

  return (
    <PhoneFrame
      sidePanel={
        <DemoControls
          windows={windows}
          selectedWindowId={selectedWindowId}
          onSelectWindow={setSelectedWindowId}
          onAddStudent={handleAddStudent}
          onAutoFill={handleAutoFill}
          onJumpClock={handleJumpClock}
          onReset={handleReset}
          onNavigate={setScreen}
          currentScreen={screen}
        />
      }
    >
      {/* Top app bar with Student / Ops toggle on S2–S8 */}
      {screen !== "S1" ? (
        <header className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 bg-[#231F20] text-[#FFF1E6] border-b border-[#3B2F2A]">
          <button
            type="button"
            onClick={handleBack}
            className="min-w-[44px] min-h-[44px] -ml-1 flex items-center justify-center rounded-xl text-[#FFF1E6] hover:bg-[#3B2F2A] transition-colors cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setScreen("S1")}
            className="text-sm font-extrabold tracking-tight text-white hover:text-[#FC8019] transition-colors cursor-pointer"
          >
            Campus Lane
          </button>

          {/* Student / Ops view toggle (Section 4 & 12 M5) */}
          <div
            className="inline-flex rounded-full bg-[#3B2F2A] p-0.5 border border-[#54443d]"
            role="group"
            aria-label="View mode toggle"
          >
            <button
              type="button"
              onClick={() => {
                if (isOps) setScreen("S2");
              }}
              aria-pressed={!isOps}
              className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                !isOps
                  ? "bg-[#FC8019] text-[#231F20]"
                  : "text-[#e8ddd5] hover:text-white"
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setScreen("S8")}
              aria-pressed={isOps}
              className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                isOps
                  ? "bg-[#FC8019] text-[#231F20]"
                  : "text-[#e8ddd5] hover:text-white"
              }`}
            >
              Ops
            </button>
          </div>
        </header>
      ) : null}

      {/* Scrollable active screen */}
      <main className="flex-1 flex flex-col overflow-y-auto phone-scroll">
        {renderScreen()}
      </main>

      {/* Bottom quick nav on S2–S8 so demo has zero dead ends */}
      {screen !== "S1" ? (
        <nav
          aria-label="Primary sections"
          className="shrink-0 grid grid-cols-4 border-t border-[#EAD9CC] bg-white"
        >
          {[
            { id: "S2" as ScreenId, label: "Drops", icon: CalendarClock },
            { id: "S4" as ScreenId, label: "Compare", icon: Scale },
            { id: "S7" as ScreenId, label: "Bites", icon: Utensils },
            { id: "S8" as ScreenId, label: "Ops", icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active =
              screen === tab.id ||
              (tab.id === "S2" && screen === "S3") ||
              (tab.id === "S4" && (screen === "S5" || screen === "S6"));
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScreen(tab.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? "text-[#B93E04] bg-[#FFF1E6]/70"
                    : "text-[#5C534F] hover:bg-[#FFF1E6]/40"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      ) : null}

      {/* Required footer on every screen */}
      <Footer dark={screen === "S1"} />
    </PhoneFrame>
  );
}
