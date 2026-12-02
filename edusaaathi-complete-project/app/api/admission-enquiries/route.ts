import { NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const backendUrl = getBackendUrl();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    const res = await fetch(`${backendUrl}/api/admission-enquiries/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ success: false, message: "Unable to submit enquiry right now." }, { status: 503 });
  }
}
