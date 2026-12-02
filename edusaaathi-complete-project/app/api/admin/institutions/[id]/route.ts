import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/auth";
import { backendFetch } from "@/lib/backend-client";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const res = await backendFetch(`/api/admin/institutions/${encodeURIComponent(id)}/`);
  if (!res.ok) return NextResponse.json({ error: res.error || "Institution not found" }, { status: res.status });
  return NextResponse.json(res.data);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });

  const res = await backendFetch(`/api/admin/institutions/${encodeURIComponent(id)}/`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  if (!res.ok) return NextResponse.json({ error: res.error || "Failed to update institution", details: res.data }, { status: res.status });
  revalidatePath("/");
  revalidatePath("/universities");
  if (res.data?.slug) revalidatePath(`/universities/${res.data.slug}`);
  return NextResponse.json(res.data);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { id } = await params;
  const res = await backendFetch(`/api/admin/institutions/${encodeURIComponent(id)}/`, { method: "DELETE" });
  if (!res.ok) return NextResponse.json({ error: res.error || "Failed to delete institution" }, { status: res.status });
  revalidatePath("/");
  revalidatePath("/universities");
  return NextResponse.json({ success: true });
}
