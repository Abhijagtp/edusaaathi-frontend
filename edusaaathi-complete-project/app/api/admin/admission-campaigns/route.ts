import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/auth";
import { backendFetch } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  const res = await backendFetch(`/api/admin/admission-campaigns/${qs ? `?${qs}` : ""}`);
  if (!res.ok) return NextResponse.json({ error: res.error || "Failed to fetch campaigns" }, { status: res.status });
  return NextResponse.json(res.data);
}

export async function POST(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });

  const res = await backendFetch("/api/admin/admission-campaigns/", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok) return NextResponse.json({ error: res.error || "Failed to create campaign", details: res.data }, { status: res.status });
  revalidatePath("/");
  revalidatePath("/universities");
  return NextResponse.json(res.data, { status: 201 });
}
