"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AdmissionCampaign } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";
import { ArrowRightIcon } from "@/components/icons";

function formatCoursesList(courses: string[]): string {
  if (!courses.length) return "";
  if (courses.length === 1) return courses[0];
  return `${courses.slice(0, -1).join(", ")} & ${courses[courses.length - 1]}`;
}

function getCampaignMeta(campaign: AdmissionCampaign) {
  const inst =
    typeof campaign.institution === "object"
      ? campaign.institution
      : campaign.institution_details;

  const ctaHref =
    campaign.resolved_cta_destination ||
    campaign.cta_destination ||
    (inst?.slug ? `/universities/${inst.slug}` : "/universities");

  const statusText = ADMISSION_STATUS_LABELS[campaign.admission_status] || "Admissions Open";
  const coursesFormatted = formatCoursesList(campaign.featured_courses || []);

  return { inst, ctaHref, statusText, coursesFormatted };
}

export function AdmissionAnnouncementTicker({ campaigns }: { campaigns: AdmissionCampaign[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = campaigns.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (!count) return null;

  const mobileSequence = count === 1 ? [campaigns[0], campaigns[0]] : campaigns;

  return (
    <div
      className="adm-ticker-bar"
      role="region"
      aria-label="University Admissions Announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Mobile: Smooth continuous marquee without arrows so full text is readable */}
      <div className="adm-ticker-mobile-marquee">
        <div className="adm-ticker-mobile-marquee__track">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              className="adm-ticker-mobile-marquee__group"
              aria-hidden={dupIdx === 1 ? true : undefined}
            >
              {mobileSequence.map((campaign, idx) => {
                const { inst, ctaHref, statusText, coursesFormatted } = getCampaignMeta(campaign);
                return (
                  <Link
                    key={`m-${dupIdx}-${campaign.id}-${idx}`}
                    href={ctaHref}
                    tabIndex={dupIdx === 1 ? -1 : undefined}
                    className="adm-ticker-mobile-marquee__item"
                  >
                    <span className="adm-ticker-bar__pill">
                      <span className="adm-ticker-bar__pulse" aria-hidden="true" />
                      {statusText.toUpperCase()}
                    </span>
                    {campaign.academic_year ? (
                      <span className="adm-ticker-bar__year">{campaign.academic_year}</span>
                    ) : null}
                    <strong className="adm-ticker-bar__uni">{inst?.name || campaign.title}</strong>
                    {coursesFormatted ? (
                      <span className="adm-ticker-mobile-marquee__courses">— {coursesFormatted}</span>
                    ) : null}
                    <span className="adm-ticker-bar__cta">
                      <span>{campaign.cta_label || "Explore"}</span>
                      <ArrowRightIcon />
                    </span>
                    <span className="adm-ticker-mobile-marquee__sep" aria-hidden="true">•</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Tablet & Desktop: 4-second sliding carousel with controls */}
      <div className="adm-ticker-bar__inner adm-ticker-desktop">
        <div className="adm-ticker-carousel__viewport">
          <div
            className="adm-ticker-carousel__track"
            style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
          >
            {campaigns.map((campaign) => {
              const { inst, ctaHref, statusText, coursesFormatted } = getCampaignMeta(campaign);
              return (
                <Link key={campaign.id} href={ctaHref} className="adm-ticker-carousel__slide">
                  <div className="adm-ticker-bar__meta">
                    <span className="adm-ticker-bar__pill">
                      <span className="adm-ticker-bar__pulse" aria-hidden="true" />
                      {statusText.toUpperCase()}
                    </span>
                    {campaign.academic_year ? (
                      <span className="adm-ticker-bar__year">{campaign.academic_year}</span>
                    ) : null}
                  </div>

                  <div className="adm-ticker-bar__main">
                    <strong className="adm-ticker-bar__uni">{inst?.name || campaign.title}</strong>
                    {coursesFormatted ? (
                      <span className="adm-ticker-bar__courses">— {coursesFormatted}</span>
                    ) : null}
                    {campaign.application_deadline ? (
                      <span className="adm-ticker-bar__deadline">
                        • Apply by{" "}
                        {new Date(campaign.application_deadline).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    ) : null}
                    <span className="adm-ticker-bar__cta">
                      <span>{campaign.cta_label || "Explore University"}</span>
                      <ArrowRightIcon />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {count > 1 ? (
          <div className="adm-ticker-bar__controls">
            <button
              type="button"
              className="adm-ticker-bar__btn"
              onClick={() => setActiveIndex((i) => (i - 1 + count) % count)}
              aria-label="Previous announcement"
            >
              ‹
            </button>
            <span className="adm-ticker-bar__count">
              {safeIndex + 1}/{count}
            </span>
            <button
              type="button"
              className="adm-ticker-bar__btn"
              onClick={() => setActiveIndex((i) => (i + 1) % count)}
              aria-label="Next announcement"
            >
              ›
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
