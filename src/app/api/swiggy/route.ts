import { NextResponse } from "next/server";
import { buildCart, getAllMenuItems, getEateries, getMenu } from "@/lib/swiggy";
import type { CartItem } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") ?? "catalog";
  const eateryId = searchParams.get("eateryId");

  if (action === "menu" && eateryId) {
    const result = await getMenu(eateryId);
    return NextResponse.json(result);
  }

  if (action === "eateries") {
    const result = await getEateries();
    return NextResponse.json(result);
  }

  const [eateries, menuItems] = await Promise.all([
    getEateries(),
    getAllMenuItems(),
  ]);

  const source =
    eateries.source === "mcp" && menuItems.source === "mcp" ? "mcp" : "sample";

  return NextResponse.json({
    eateries: eateries.data,
    menuItems: menuItems.data,
    source,
    note: eateries.note ?? menuItems.note,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { items?: CartItem[] };
    const items = Array.isArray(body.items) ? body.items : [];
    const result = await buildCart(items);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Invalid cart preview payload" },
      { status: 400 }
    );
  }
}
