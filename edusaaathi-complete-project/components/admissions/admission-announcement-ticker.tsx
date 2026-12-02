"use client";

import { useEffect } from "react";
import type { AdmissionCampaign } from "@/lib/university-types";
import { getCampaignBackground, preloadImage } from "@/lib/admission-campaigns";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { useCampaignRotation } from "@/lib/hooks/use-campaign-rotation";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { AdmissionAnnouncementSlide } from "@/components/admissions/admission-announcement-slide";

const ROTATION_INTERVAL_MS = 7000;

type AdmissionAnnouncementTickerProps = {
  campaigns: AdmissionCampaign[];
  /** Marks the content as placeholder data (see lib/demo-university-data.ts). */
  demo?: boolean;
};

/**
 * Desktop / tablet university admissions announcement ticker rendered directly
 * below the navigation bar. Hidden below 768px, where the
 * MobileFloatingAdmissionCard takes over. Both variants receive the same
 * campaign list from the homepage.
 */
export function AdmissionAnnouncementTicker({ campaigns, demo = false }: AdmissionAnnouncementTickerProps) {
  const isWideLayout = useMediaQuery("(min-width: 768px)");
  const { activeIndex, previousIndex, count, goTo, next, prev, pause, resume } = useCampaignRotation(
    campaigns.length,
    { intervalMs: ROTATION_INTERVAL_MS, active: isWideLayout }
  );

  // Warm up only the next campaign's photograph so the upcoming cross-fade never flashes.
  useEffect(() => {
    if (count <= 1) return;
    const upcoming = campaigns[(activeIndex + 1) % count];
    if (upcoming) preloadImage(getCampaignBackground(upcoming).desktop);
  }, [activeIndex, count, campaigns]);

  if (!count) return null;

  const current = campaigns[activeIndex];
  const previous = previousIndex !== null ? campaigns[previousIndex] : null;

  return (
    <section
      className="adm-ticker"
      aria-label="University admissions announcements"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
    >
      {/* Only the first slide is preloaded; subsequent images warm up one step ahead. */}
      <link rel="preload" as="image" href={getCampaignBackground(campaigns[0]).desktop} media="(min-width: 768px)" fetchPriority="high" />

      <div className="adm-ticker__container">
        <div className="adm-ticker__frame">
          {previous && previous.id !== current.id ? (
            <AdmissionAnnouncementSlide
              key={previous.id}
              campaign={previous}
              state="previous"
              demo={demo}
            />
          ) : null}
          <AdmissionAnnouncementSlide key={current.id} campaign={current} state="active" demo={demo} />
        </div>

        {count > 1 ? (
          <div className="adm-ticker__controls">
            <button type="button" className="adm-ticker__arrow" onClick={prev} aria-label="Previous university announcement">
              <ChevronLeftIcon />
            </button>
            <div className="adm-ticker__dots" role="group" aria-label="Choose an announcement">
              {campaigns.map((campaign, index) => (
                <button
                  key={campaign.id}
                  type="button"
                  className={`adm-ticker__dot${index === activeIndex ? " adm-ticker__dot--active" : ""}`}
                  aria-label={`Show announcement ${index + 1} of ${count}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  onClick={() => goTo(index)}
                >
                  <span className="adm-ticker__dot-mark" aria-hidden="true" />
                </button>
              ))}
            </div>
            <button type="button" className="adm-ticker__arrow" onClick={next} aria-label="Next university announcement">
              <ChevronRightIcon />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
