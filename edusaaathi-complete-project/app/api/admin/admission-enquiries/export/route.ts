import { NextResponse } from "next/server";
import { getAdminJwtToken, getBackendUrl, hasAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await hasAdminSession())) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const token = await getAdminJwtToken();
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  const backendUrl = getBackendUrl();

  const res = await fetch(`${backendUrl}/api/admin/admission-enquiries/export/${qs ? `?${qs}` : ""}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Failed to export CSV" }, { status: res.status });
  }

  const csvText = await res.text();
  return new NextResponse(csvText, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="admission-enquiries.csv"',
    },
  });
}
