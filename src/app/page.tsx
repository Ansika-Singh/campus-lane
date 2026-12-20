import { isAccessAllowed } from "@/lib/access";
import { getAllMenuItems, getEateries } from "@/lib/swiggy";
import { AccessGate } from "@/components/AccessGate";
import { CampusLaneApp } from "@/components/CampusLaneApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const allowed = await isAccessAllowed();
  if (!allowed) {
    return <AccessGate />;
  }

  const [eateriesResult, menuResult] = await Promise.all([
    getEateries(),
    getAllMenuItems(),
  ]);

  const dataSource =
    eateriesResult.source === "mcp" && menuResult.source === "mcp"
      ? "mcp"
      : "sample";

  return (
    <CampusLaneApp
      initialEateries={eateriesResult.data}
      initialMenuItems={menuResult.data}
      initialDataSource={dataSource}
    />
  );
}
