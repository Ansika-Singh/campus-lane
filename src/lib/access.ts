import { cookies } from "next/headers";
import crypto from "crypto";

const COOKIE_NAME = "campus_lane_access";

function hashCode(code: string): string {
  return crypto.createHash("sha256").update(`campus-lane:${code}`).digest("hex");
}

export async function isAccessAllowed(): Promise<boolean> {
  const configured = process.env.ACCESS_CODE?.trim();
  if (!configured) return true;

  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return false;

  return token === hashCode(configured);
}
