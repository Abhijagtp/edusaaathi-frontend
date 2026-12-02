"use client";

import { useState } from "react";
import Link from "next/link";
import type { AdmissionCampaign } from "@/lib/university-types";
import { AdmissionCampaignBanner } from "@/components/admission-campaign-banner";
import { ArrowRightIcon } from "@/components/icons";

export function AdmissionCampaignCarousel({ campaigns }: { campaigns: AdmissionCampaign[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!campaigns.length) return null;

  const safeIndex = activeIndex % campaigns.length;
  const activeCampaign = campaigns[safeIndex];

  const prev = () => setActiveIndex((i) => (i - 1 + campaigns.length) % campaigns.length);
  const next = () => setActiveIndex((i) => (i + 1) % campaigns.length);

  return (
    <section className="campaign-section" aria-label="Featured admission campaigns">
      <div className="page-wrap">
        <div className="campaign-section__head">
          <p className="eyebrow" style={{ marginBottom: 0 }}>
            <span className="eyebrow__dot" /> ADMISSIONS ANNOUNCEMENTS
          </p>
          <div className="campaign-section__controls">
            {campaigns.length > 1 ? (
              <div className="campaign-carousel__nav" role="group" aria-label="Campaign slides">
                <button
                  type="button"
                  className="campaign-carousel__btn"
                  onClick={prev}
                  aria-label="Previous admission campaign"
                >
                  ←
                </button>
                <span className="campaign-carousel__counter">
                  {safeIndex + 1} / {campaigns.length}
                </span>
                <button
                  type="button"
                  className="campaign-carousel__btn"
                  onClick={next}
                  aria-label="Next admission campaign"
                >
                  →
                </button>
              </div>
            ) : null}
            <Link href="/universities" className="text-link">
              All Universities <ArrowRightIcon />
            </Link>
          </div>
        </div>

        <AdmissionCampaignBanner campaign={activeCampaign} />

        {campaigns.length > 1 ? (
          <div className="campaign-carousel__dots" role="tablist" aria-label="Choose admission campaign">
            {campaigns.map((camp, idx) => (
              <button
                key={camp.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                aria-label={`View ${camp.title}`}
                className={`campaign-carousel__dot ${idx === safeIndex ? "campaign-carousel__dot--active" : ""}`}
                onClick={() => setActiveIndex(idx)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
