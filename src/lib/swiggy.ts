import sampleEateries from "@/data/eateries.json";
import sampleMenuItems from "@/data/menuItems.json";
import type { CartItem, DataSource, Eatery, MenuItem } from "./types";

export interface AdapterResult<T> {
  data: T;
  source: DataSource;
  note?: string;
}

export interface CartPreview {
  cartId: string;
  itemCount: number;
  subtotal: number;
  simulatedOnly: true;
  source: DataSource;
}

interface McpConfig {
  url: string;
  token?: string;
  toolEateries?: string;
  toolMenu?: string;
  toolCart?: string;
}

function getMcpConfig(): McpConfig | null {
  const url = process.env.SWIGGY_MCP_URL?.trim();
  if (!url) return null;
  return {
    url,
    token: process.env.SWIGGY_MCP_TOKEN?.trim() || undefined,
    toolEateries: process.env.SWIGGY_MCP_TOOL_EATERIES?.trim() || undefined,
    toolMenu: process.env.SWIGGY_MCP_TOOL_MENU?.trim() || undefined,
    toolCart: process.env.SWIGGY_MCP_TOOL_CART?.trim() || undefined,
  };
}

/**
 * Call a read-only or cart-building JSON-RPC MCP tool over HTTP.
 * Safety rule (Section 8): NEVER invoke order placement or payment tools.
 */
async function callMcpTool<T>(
  config: McpConfig,
  toolName: string,
  args: Record<string, unknown>
): Promise<T> {
  const lower = toolName.toLowerCase();
  if (
    lower.includes("place_order") ||
    lower.includes("checkout") ||
    lower.includes("pay")
  ) {
    throw new Error(
      `Blocked unsafe MCP tool "${toolName}": prototype only permits read-only and cart-building calls.`
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (config.token) {
    headers.Authorization = `Bearer ${config.token}`;
  }

  const res = await fetch(config.url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method: "tools/call",
      params: { name: toolName, arguments: args },
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) {
    throw new Error(`MCP HTTP ${res.status}`);
  }

  const payload = (await res.json()) as {
    result?: { content?: Array<{ type: string; text?: string }> };
    error?: { message?: string };
  };

  if (payload.error) {
    throw new Error(payload.error.message ?? "MCP error");
  }

  const text = payload.result?.content?.find((c) => c.type === "text")?.text;
  if (!text) {
    throw new Error("Empty MCP tool response");
  }

  return JSON.parse(text) as T;
}

/**
 * Retrieve partner eateries near campus.
 * Falls back cleanly to local sample data when MCP is unconfigured or unavailable.
 */
export async function getEateries(): Promise<AdapterResult<Eatery[]>> {
  const config = getMcpConfig();
  if (config?.toolEateries) {
    try {
      const live = await callMcpTool<Eatery[]>(config, config.toolEateries, {
        location: "CIT, Bengaluru",
      });
      if (Array.isArray(live) && live.length > 0) {
        return {
          data: live.map((e) => ({ ...e, source: "mcp" as const })),
          source: "mcp",
        };
      }
    } catch (err) {
      return {
        data: (sampleEateries as Eatery[]).map((e) => ({
          ...e,
          source: "sample" as const,
        })),
        source: "sample",
        note: `MCP fallback: ${err instanceof Error ? err.message : "unavailable"}`,
      };
    }
  }

  return {
    data: (sampleEateries as Eatery[]).map((e) => ({
      ...e,
      source: "sample" as const,
    })),
    source: "sample",
    note: "Using local sample data (Swiggy MCP not configured).",
  };
}

/**
 * Retrieve menu items for a specific eatery.
 * Falls back cleanly to local sample data when MCP is unconfigured or unavailable.
 */
export async function getMenu(
  eateryId: string
): Promise<AdapterResult<MenuItem[]>> {
  const config = getMcpConfig();
  if (config?.toolMenu) {
    try {
      const live = await callMcpTool<MenuItem[]>(config, config.toolMenu, {
        eateryId,
      });
      if (Array.isArray(live) && live.length > 0) {
        return { data: live, source: "mcp" };
      }
    } catch (err) {
      return {
        data: (sampleMenuItems as MenuItem[]).filter(
          (item) => item.eateryId === eateryId
        ),
        source: "sample",
        note: `MCP fallback: ${err instanceof Error ? err.message : "unavailable"}`,
      };
    }
  }

  return {
    data: (sampleMenuItems as MenuItem[]).filter(
      (item) => item.eateryId === eateryId
    ),
    source: "sample",
  };
}

/**
 * Retrieve all menu items across eateries (sample or MCP).
 */
export async function getAllMenuItems(): Promise<AdapterResult<MenuItem[]>> {
  const eateriesResult = await getEateries();
  if (eateriesResult.source === "sample") {
    return {
      data: sampleMenuItems as MenuItem[],
      source: "sample",
      note: eateriesResult.note,
    };
  }

  const menuResults = await Promise.all(
    eateriesResult.data.map((e) => getMenu(e.id))
  );
  const allSample = menuResults.every((r) => r.source === "sample");
  return {
    data: menuResults.flatMap((r) => r.data),
    source: allSample ? "sample" : "mcp",
  };
}

/**
 * Build a simulated cart preview (cart building only — never places an order).
 */
export async function buildCart(
  items: CartItem[]
): Promise<AdapterResult<CartPreview>> {
  const subtotal = items.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );
  const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0);

  const config = getMcpConfig();
  if (config?.toolCart && items.length > 0) {
    try {
      const live = await callMcpTool<{ cartId?: string }>(
        config,
        config.toolCart,
        {
          items: items.map((entry) => ({
            id: entry.item.id,
            quantity: entry.quantity,
          })),
        }
      );
      return {
        data: {
          cartId: live.cartId ?? `mcp-${Date.now()}`,
          itemCount,
          subtotal,
          simulatedOnly: true,
          source: "mcp",
        },
        source: "mcp",
      };
    } catch (err) {
      return {
        data: {
          cartId: `sim-${Date.now()}`,
          itemCount,
          subtotal,
          simulatedOnly: true,
          source: "sample",
        },
        source: "sample",
        note: `MCP fallback: ${err instanceof Error ? err.message : "unavailable"}`,
      };
    }
  }

  return {
    data: {
      cartId: `sim-${Date.now()}`,
      itemCount,
      subtotal,
      simulatedOnly: true,
      source: "sample",
    },
    source: "sample",
  };
}
