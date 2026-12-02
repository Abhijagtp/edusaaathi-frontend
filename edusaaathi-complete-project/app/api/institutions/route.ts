import { NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/institutions/${qs ? `?${qs}` : ""}`, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json().catch(() => ({ institutions: [] }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ institutions: [], error: "Unable to reach backend" }, { status: 503 });
  }
}
