"use client";

import { useState } from "react";
import Link from "next/link";
import type { AdmissionCampaign } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { AdmissionStatusBadge } from "@/components/admission-status-badge";
import { ArrowRightIcon } from "@/components/icons";

export function AdmissionCampaignCarousel({ campaigns }: { campaigns: AdmissionCampaign[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!campaigns.length) return null;

  const safeIndex = activeIndex % campaigns.length;
  const campaign = campaigns[safeIndex];
  const inst =
    typeof campaign.institution === "object"
      ? campaign.institution
      : campaign.institution_details;

  const logoUrl = resolveMediaUrl(inst?.logo);
  const thumbUrl = resolveMediaUrl(campaign.mobile_banner_image) || resolveMediaUrl(campaign.banner_image);
  const ctaHref =
    campaign.resolved_cta_destination ||
    campaign.cta_destination ||
    (inst?.slug ? `/universities/${inst.slug}` : "/universities");

  const prev = () => setActiveIndex((i) => (i - 1 + campaigns.length) % campaigns.length);
  const next = () => setActiveIndex((i) => (i + 1) % campaigns.length);

  return (
    <div className="hero-ad-wrap" role="region" aria-label="Featured admission announcement">
      <article className="hero-ad">
        <div className="hero-ad__main">
          <div className="hero-ad__media-col">
            {logoUrl ? (
              <div className="hero-ad__logo">
                <img src={logoUrl} alt={inst?.name || "University logo"} />
              </div>
            ) : thumbUrl ? (
              <div className="hero-ad__thumb">
                <img src={thumbUrl} alt={inst?.name || campaign.title} />
              </div>
            ) : (
              <div className="hero-ad__monogram" aria-hidden="true">
                {(inst?.name || "ES").slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <div className="hero-ad__body">
            <div className="hero-ad__top-row">
              <span className="hero-ad__tag">SPOTLIGHT</span>
              <AdmissionStatusBadge status={campaign.admission_status} />
              {campaign.academic_year ? (
                <span className="hero-ad__year">{campaign.academic_year}</span>
              ) : null}
            </div>

            <div className="hero-ad__headline">
              <strong className="hero-ad__inst">{inst?.name || "Partner Institution"}</strong>
              <span className="hero-ad__sep" aria-hidden="true">•</span>
              <span className="hero-ad__title">{campaign.title}</span>
            </div>

            {campaign.featured_courses?.length ? (
              <p className="hero-ad__courses">{campaign.featured_courses.join("  |  ")}</p>
            ) : campaign.description ? (
              <p className="hero-ad__desc">{campaign.description}</p>
            ) : null}
          </div>
        </div>

        <div className="hero-ad__actions">
          {campaign.application_deadline ? (
            <span className="hero-ad__deadline">
              Apply by{" "}
              <strong>
                {new Date(campaign.application_deadline).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </strong>
            </span>
          ) : null}

          <Link href={ctaHref} className="button button--primary hero-ad__cta">
            {campaign.cta_label || "Explore University"} <ArrowRightIcon />
          </Link>

          {campaigns.length > 1 ? (
            <div className="hero-ad__nav" role="group" aria-label="Switch admission announcement">
              <button
                type="button"
                className="hero-ad__nav-btn"
                onClick={prev}
                aria-label="Previous announcement"
              >
                ←
              </button>
              <span className="hero-ad__counter">
                {safeIndex + 1}/{campaigns.length}
              </span>
              <button
                type="button"
                className="hero-ad__nav-btn"
                onClick={next}
                aria-label="Next announcement"
              >
                →
              </button>
            </div>
          ) : null}
        </div>
      </article>
    </div>
  );
}
