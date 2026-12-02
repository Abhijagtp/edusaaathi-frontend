import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/auth";
import { backendFetch } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  const res = await backendFetch(`/api/admin/admission-enquiries/${qs ? `?${qs}` : ""}`);
  if (!res.ok) return NextResponse.json({ error: res.error || "Failed to fetch enquiries" }, { status: res.status });
  return NextResponse.json(res.data);
}
