"use client";

import { useState } from "react";
import type { AdmissionStatus, Institution } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { AdminButton } from "./admin-ui";
import styles from "./admin.module.css";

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
  const logoUrl = resolveMediaUrl(institution?.logo);
  const imgUrl = resolveMediaUrl(viewport === "mobile" && mobileBannerImage ? mobileBannerImage : bannerImage);

  return (
    <div style={{ border: "1px solid #e2e8f0", borderRadius: 14, padding: 16, background: "#f8fafc" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <strong style={{ fontSize: 13, color: "#0f172a" }}>Live Banner Preview</strong>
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
          maxWidth: viewport === "mobile" ? 360 : "100%",
          marginInline: "auto",
          background: "#fffefa",
          border: "1px solid #deded9",
          borderRadius: 16,
          padding: viewport === "mobile" ? 18 : 24,
          boxShadow: "0 10px 28px rgba(23,35,63,0.06)",
          display: "grid",
          gridTemplateColumns: viewport === "desktop" && imgUrl ? "1fr 220px" : "1fr",
          gap: 20,
          alignItems: "center",
          color: "#17233f",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={institution?.name || "Institution logo"}
                style={{ width: 38, height: 38, borderRadius: 8, objectFit: "contain", border: "1px solid #e5e7eb", background: "#fff", padding: 3 }}
              />
            ) : null}
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{institution?.name || "Partner Institution"}</div>
              <span
                style={{
                  display: "inline-block",
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 999,
                  background: "#fef3c7",
                  color: "#92400e",
                }}
              >
                {ADMISSION_STATUS_LABELS[admissionStatus]} • {academicYear || "2026–27"}
              </span>
            </div>
          </div>

          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
            {title || "Admissions Open"}
          </div>

          {featuredCourses.length > 0 ? (
            <div style={{ fontSize: 12, fontWeight: 700, color: "#c86632", marginBottom: 8 }}>
              {featuredCourses.join("  |  ")}
            </div>
          ) : null}

          <p style={{ fontSize: 13, color: "#475569", margin: "0 0 12px" }}>
            {description || "Explore programmes and admission opportunities."}
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "#df7d3b",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
                padding: "10px 16px",
                borderRadius: 8,
              }}
            >
              {ctaLabel || "Explore University"} →
            </span>
            {applicationDeadline ? (
              <span style={{ fontSize: 12, color: "#64748b" }}>
                Apply by: <strong>{applicationDeadline}</strong>
              </span>
            ) : null}
          </div>
        </div>

        {imgUrl ? (
          <img
            src={imgUrl}
            alt={title}
            style={{
              width: "100%",
              height: viewport === "mobile" ? 140 : 150,
              objectFit: "cover",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
