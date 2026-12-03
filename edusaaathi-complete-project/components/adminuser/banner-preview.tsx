"use client";

import { useState } from "react";
import type { AdmissionStatus, Institution } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";
import { AdminButton } from "./admin-ui";

type PreviewProps = {
  title: string;
  institution?: Institution;
  academicYear: string;
  description: string;
  featuredCourses: string[];
  applicationDeadline?: string;
  ctaLabel: string;
  bannerImage?: string;
  mobileBannerImage?: string;
  admissionStatus: AdmissionStatus;
};

export function BannerPreview({
  title,
  institution,
  academicYear,
  featuredCourses,
  applicationDeadline,
  ctaLabel,
  admissionStatus,
}: PreviewProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const statusText = (ADMISSION_STATUS_LABELS[admissionStatus] || "Admissions Open").toUpperCase();

  return (
    <div style={{ border: "1px solid #e2e8f0", borderRadius: 14, padding: 16, background: "#F7F3EC" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <strong style={{ fontSize: 13, color: "#172342" }}>Live Announcement Ticker Preview</strong>
        <div style={{ display: "flex", gap: 6 }}>
          <AdminButton
            type="button"
            variant={viewport === "desktop" ? "primary" : "secondary"}
            onClick={() => setViewport("desktop")}
          >
            Desktop
          </AdminButton>
          <AdminButton
            type="button"
            variant={viewport === "mobile" ? "primary" : "secondary"}
            onClick={() => setViewport("mobile")}
          >
            Mobile
          </AdminButton>
        </div>
      </div>

      <div
        style={{
          maxWidth: viewport === "mobile" ? 375 : "100%",
          minHeight: 46,
          marginInline: "auto",
          borderRadius: 10,
          overflow: "hidden",
          padding: viewport === "mobile" ? "8px 12px" : "8px 20px",
          background: "linear-gradient(90deg, #121c36 0%, #172342 50%, #1c2b50 100%)",
          borderTop: "2px solid #E47D38",
          borderBottom: "2px solid rgba(228, 125, 56, 0.65)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          color: "#FFFFFF",
          boxShadow: "0 6px 18px rgba(23, 35, 66, 0.14)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flex: 1 }}>
          <span
            style={{
              flexShrink: 0,
              fontSize: 9.5,
              fontWeight: 800,
              letterSpacing: "0.08em",
              padding: "3px 9px",
              borderRadius: 999,
              background: "#E47D38",
              color: "#FFFFFF",
            }}
          >
            {statusText}
          </span>
          {academicYear ? (
            <span style={{ flexShrink: 0, fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.8)" }}>
              {academicYear}
            </span>
          ) : null}
          <strong
            style={{
              fontSize: 13,
              fontWeight: 750,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {institution?.name || title || "Partner University"}
          </strong>
          {viewport === "desktop" && featuredCourses.length > 0 ? (
            <span
              style={{
                fontSize: 12.5,
                color: "rgba(255,255,255,0.86)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              — {featuredCourses.join(", ")}
            </span>
          ) : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          {viewport === "desktop" && applicationDeadline ? (
            <span style={{ fontSize: 11.5, color: "#FFD9BE", whiteSpace: "nowrap" }}>
              • Apply by <strong>{applicationDeadline}</strong>
            </span>
          ) : null}
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: "4px 10px",
              borderRadius: 999,
              background: "rgba(228, 125, 56, 0.16)",
              border: "1px solid rgba(228, 125, 56, 0.45)",
              color: "#FFB685",
              fontSize: 11.5,
              fontWeight: 750,
              whiteSpace: "nowrap",
            }}
          >
            {ctaLabel || "Explore University"} →
          </span>
        </div>
      </div>
    </div>
  );
}
