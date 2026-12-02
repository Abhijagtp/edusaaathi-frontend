import { NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/institutions/${encodeURIComponent(slug)}/`, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: "Unable to reach backend" }, { status: 503 });
  }
}
