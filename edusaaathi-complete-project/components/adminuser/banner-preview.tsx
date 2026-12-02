"use client";

import { useState } from "react";
import type { AdmissionStatus, Institution } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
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
  description,
  featuredCourses,
  applicationDeadline,
  ctaLabel,
  bannerImage,
  mobileBannerImage,
  admissionStatus,
}: PreviewProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const desktopUrl =
    resolveMediaUrl(bannerImage) ||
    resolveMediaUrl(institution?.cover_image) ||
    "/images/elegant-education-globe.webp";
  const mobileUrl = resolveMediaUrl(mobileBannerImage) || desktopUrl;
  const bgUrl = viewport === "mobile" ? mobileUrl : desktopUrl;

  const statusText = (ADMISSION_STATUS_LABELS[admissionStatus] || "Admissions Open").toUpperCase();
  const announcement =
    description.trim() ||
    (featuredCourses.length
      ? `Applications are now open for ${featuredCourses.join(", ")} programmes.`
      : title || "Explore programmes and admission opportunities.");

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
            Desktop (112px)
          </AdminButton>
          <AdminButton
            type="button"
            variant={viewport === "mobile" ? "primary" : "secondary"}
            onClick={() => setViewport("mobile")}
          >
            Mobile (96px)
          </AdminButton>
        </div>
      </div>

      <div
        style={{
          maxWidth: viewport === "mobile" ? 375 : "100%",
          height: viewport === "mobile" ? 96 : 114,
          marginInline: "auto",
          borderRadius: 14,
          overflow: "hidden",
          padding: viewport === "mobile" ? "10px 14px" : "14px 26px",
          backgroundImage: `linear-gradient(95deg, rgba(23, 35, 66, 0.92) 0%, rgba(23, 35, 66, 0.76) 55%, rgba(23, 35, 66, 0.45) 100%), url("${bgUrl}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          color: "#FFFFFF",
          boxShadow: "0 10px 26px rgba(23, 35, 66, 0.14)",
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 800,
                letterSpacing: "0.09em",
                padding: "2px 8px",
                borderRadius: 999,
                background: "rgba(228, 125, 56, 0.22)",
                border: "1px solid rgba(228, 125, 56, 0.6)",
                color: "#FFD9BE",
              }}
            >
              {statusText}
            </span>
            {academicYear ? (
              <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.82)" }}>
                {academicYear}
              </span>
            ) : null}
          </div>
          <div
            style={{
              fontSize: viewport === "mobile" ? 15 : 19,
              fontWeight: 750,
              lineHeight: 1.2,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {institution?.name || "Partner University"}
          </div>
          {viewport === "desktop" ? (
            <div
              style={{
                fontSize: 12.5,
                color: "rgba(255,255,255,0.86)",
                marginTop: 3,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {announcement}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
          {viewport === "desktop" && applicationDeadline ? (
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.82)" }}>
              Apply by <strong>{applicationDeadline}</strong>
            </span>
          ) : null}
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#E47D38",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: viewport === "mobile" ? 11.5 : 12.5,
              padding: viewport === "mobile" ? "7px 12px" : "9px 16px",
              borderRadius: 8,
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
