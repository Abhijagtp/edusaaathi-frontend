import { NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/admission-campaigns/featured/`, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json().catch(() => ({ campaigns: [] }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ campaigns: [] }, { status: 503 });
  }
}
