import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getBackendUrl } from "@/lib/auth";
import { getLeads, saveLeads } from "@/lib/data-store";
import type { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const backendUrl = getBackendUrl();
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON payload." }, { status: 400 });
  }

  let backendHandled = false;
  let backendStatus = 201;
  let backendData: Record<string, unknown> = {};

  try {
    const res = await fetch(`${backendUrl}/api/admission-enquiries/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    backendStatus = res.status;
    backendData = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (res.ok) {
      backendHandled = true;
    } else if (res.status === 400) {
      return NextResponse.json(backendData, { status: 400 });
    }
  } catch {
    // Fall through to standard /api/enquiries/ + local store fallback
  }

  if (!backendHandled) {
    const fullName = typeof body.student_name === "string" ? body.student_name.trim() : "";
    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
    const mobile = rawPhone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    const instName =
      typeof body.institution_name === "string" && body.institution_name.trim()
        ? body.institution_name.trim()
        : "";
    const selectedCourse =
      typeof body.interested_course_name === "string" && body.interested_course_name.trim()
        ? body.interested_course_name.trim()
        : "";
    const courseName =
      instName && selectedCourse
        ? `${instName} — ${selectedCourse}`
        : instName || selectedCourse || "University Admission Enquiry";

    // Forward to standard /api/enquiries/ Lead endpoint as fallback
    try {
      await fetch(`${backendUrl}/api/enquiries/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          mobile,
          email: typeof body.email === "string" ? body.email.trim() : undefined,
          course_interest: courseName,
          otherCourse: courseName,
          city: "India",
        }),
        cache: "no-store",
      });
    } catch {
      // Ignore network error; save to local store below
    }

    const fallbackLead: Lead = {
      id: randomUUID(),
      fullName,
      mobile,
      courseSlug: "university-enquiry",
      courseName,
      city: "India",
      status: "New",
      createdAt: new Date().toISOString(),
    };
    const currentLeads = await getLeads();
    await saveLeads([fallbackLead, ...currentLeads]);

    return NextResponse.json(
      {
        success: true,
        message: "Thank you! Your admission enquiry has been submitted successfully.",
      },
      { status: 201 }
    );
  }

  return NextResponse.json(backendData, { status: backendStatus });
}
