import { NextResponse } from "next/server";
import { getAdminJwtToken, getBackendUrl, hasAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const token = await getAdminJwtToken();
  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid multipart form data" }, { status: 400 });

  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/api/admin/uploads/`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 503 });
  }
}
