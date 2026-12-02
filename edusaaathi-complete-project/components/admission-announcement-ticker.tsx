"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { AdmissionCampaign } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { ArrowRightIcon } from "@/components/icons";

function formatCoursesList(courses: string[]): string {
  if (!courses.length) return "";
  if (courses.length === 1) return courses[0];
  return `${courses.slice(0, -1).join(", ")} & ${courses[courses.length - 1]}`;
}

export function AdmissionAnnouncementTicker({ campaigns }: { campaigns: AdmissionCampaign[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = campaigns.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  // Preload campaign background images to prevent flash/layout shift on transitions
  useEffect(() => {
    if (typeof window === "undefined" || count === 0) return;
    campaigns.forEach((c) => {
      const inst = typeof c.institution === "object" ? c.institution : c.institution_details;
      const desktop = resolveMediaUrl(c.banner_image) || resolveMediaUrl(inst?.cover_image);
      const mobile = resolveMediaUrl(c.mobile_banner_image);
      if (desktop) {
        const img = new Image();
        img.src = desktop;
      }
      if (mobile) {
        const img = new Image();
        img.src = mobile;
      }
    });
  }, [campaigns, count]);

  // Auto-transition every 7 seconds when multiple campaigns exist (pauses on hover/focus)
  useEffect(() => {
    if (count <= 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (!count) return null;

  const campaign = campaigns[safeIndex];
  const inst =
    typeof campaign.institution === "object"
      ? campaign.institution
      : campaign.institution_details;

  const desktopBg =
    resolveMediaUrl(campaign.banner_image) ||
    resolveMediaUrl(inst?.cover_image) ||
    "/images/elegant-education-globe.webp";
  const mobileBg = resolveMediaUrl(campaign.mobile_banner_image) || desktopBg;

  const ctaHref =
    campaign.resolved_cta_destination ||
    campaign.cta_destination ||
    (inst?.slug ? `/universities/${inst.slug}` : "/universities");

  const statusText = ADMISSION_STATUS_LABELS[campaign.admission_status] || "Admissions Open";
  const coursesFormatted = formatCoursesList(campaign.featured_courses || []);
  const announcementText =
    campaign.description?.trim() ||
    (coursesFormatted
      ? `Applications are now open for ${coursesFormatted} programmes.`
      : campaign.title);

  const bgStyle = {
    "--ticker-bg-desktop": `url("${desktopBg}")`,
    "--ticker-bg-mobile": `url("${mobileBg}")`,
  } as CSSProperties;

  return (
    <section
      className="adm-ticker-section"
      aria-label="University Admissions Announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="adm-ticker-container">
        <div className="adm-ticker-frame" style={bgStyle}>
          <Link
            key={campaign.id}
            href={ctaHref}
            className="adm-ticker-banner"
            aria-label={`${inst?.name || "University"} — ${statusText} ${campaign.academic_year || ""}`}
          >
            <div className="adm-ticker-left">
              <div className="adm-ticker-eyebrow">
                <span className="adm-ticker-pill">{statusText.toUpperCase()}</span>
                {campaign.academic_year ? (
                  <span className="adm-ticker-year">{campaign.academic_year}</span>
                ) : null}
              </div>

              <p className="adm-ticker-university">{inst?.name || campaign.title}</p>

              <p className="adm-ticker-announcement">
                {announcementText}
                {campaign.description?.trim() && coursesFormatted ? ` (${coursesFormatted})` : ""}
              </p>
            </div>

            <div className="adm-ticker-right">
              {campaign.application_deadline ? (
                <span className="adm-ticker-deadline">
                  Apply by{" "}
                  <strong>
                    {new Date(campaign.application_deadline).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </strong>
                </span>
              ) : null}

              <span className="adm-ticker-cta">
                <span>{campaign.cta_label || "Explore University"}</span>
                <ArrowRightIcon />
              </span>
            </div>
          </Link>

          {count > 1 ? (
            <div className="adm-ticker-controls" aria-label="Announcement slides">
              <button
                type="button"
                className="adm-ticker-nav-btn"
                onClick={() => setActiveIndex((i) => (i - 1 + count) % count)}
                aria-label="Previous university announcement"
              >
                ‹
              </button>
              <div className="adm-ticker-dots" role="tablist" aria-label="Select announcement">
                {campaigns.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`Announcement ${idx + 1}`}
                    className={`adm-ticker-dot ${idx === safeIndex ? "adm-ticker-dot--active" : ""}`}
                    onClick={() => setActiveIndex(idx)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="adm-ticker-nav-btn"
                onClick={() => setActiveIndex((i) => (i + 1) % count)}
                aria-label="Next university announcement"
              >
                ›
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
