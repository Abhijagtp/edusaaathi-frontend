"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { AdmissionCampaign } from "@/lib/university-types";
import {
  getCampaignBackground,
  getCampaignCtaHref,
  getCampaignName,
  getCampaignStatusLabel,
  preloadImage,
} from "@/lib/admission-campaigns";
import { useMediaQuery } from "@/lib/hooks/use-media-query";
import { useCampaignRotation } from "@/lib/hooks/use-campaign-rotation";
import { ArrowRightIcon, CloseIcon } from "@/components/icons";

const ROTATION_INTERVAL_MS = 8000;
const DISMISSAL_STORAGE_KEY = "edusaaathi:floating-admissions:dismissed";
/** Existing elements the card must never sit on top of: the WhatsApp button and the hero's call-to-action row. */
const WHATSAPP_BUTTON_SELECTOR = ".floating-whatsapp-btn";
const HERO_ACTIONS_SELECTOR = ".hero-actions";
const CLEARANCE_PX = 12;

type MobileFloatingAdmissionCardProps = {
  campaigns: AdmissionCampaign[];
  demo?: boolean;
};

function readDismissedFromSession(): boolean {
  try {
    return window.sessionStorage.getItem(DISMISSAL_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function backgroundStyle(campaign: AdmissionCampaign): CSSProperties {
  return { "--adm-float-bg": `url("${getCampaignBackground(campaign).mobile}")` } as CSSProperties;
}

/**
 * Compact floating admissions advertisement for phones (< 768px). Fixed to the
 * right edge at roughly 40–50 % of the viewport, it rotates the same campaigns
 * as the desktop ticker every 8 s, shifts up if it would overlap the WhatsApp
 * button, stays hidden while it would cover the hero's call-to-action row, and
 * stays dismissed for the rest of the browsing session once closed.
 */
export function MobileFloatingAdmissionCard({ campaigns, demo = false }: MobileFloatingAdmissionCardProps) {
  const isMobileLayout = useMediaQuery("(max-width: 767px)");
  const [dismissed, setDismissed] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const revealThresholdRef = useRef(0);
  const { activeIndex, previousIndex, count, goTo, pause, resume } = useCampaignRotation(campaigns.length, {
    intervalMs: ROTATION_INTERVAL_MS,
    active: isMobileLayout && !dismissed,
  });

  // A dismissal earlier in this session (another page, a reload) still applies.
  useEffect(() => {
    setDismissed(readDismissedFromSession());
  }, []);

  // Positioning: clear of the WhatsApp button, and only revealed once the hero CTA row has scrolled above the card.
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    let frame = 0;

    const measure = () => {
      const cardRect = card.getBoundingClientRect();
      const appliedShift = parseFloat(card.style.getPropertyValue("--adm-float-shift")) || 0;
      const naturalTop = cardRect.top + appliedShift;
      let shift = 0;

      const whatsapp = document.querySelector<HTMLElement>(WHATSAPP_BUTTON_SELECTOR);
      if (whatsapp) {
        const naturalBottom = cardRect.bottom + appliedShift;
        shift = Math.max(0, Math.ceil(naturalBottom + CLEARANCE_PX - whatsapp.getBoundingClientRect().top));
      }
      card.style.setProperty("--adm-float-shift", `${shift}px`);

      const heroActions = document.querySelector<HTMLElement>(HERO_ACTIONS_SELECTOR);
      if (!heroActions) {
        revealThresholdRef.current = 0;
        return;
      }
      const actionsRect = heroActions.getBoundingClientRect();
      const overlapsHorizontally = actionsRect.left < cardRect.right && actionsRect.right > cardRect.left;
      const effectiveTop = naturalTop - shift;
      revealThresholdRef.current = overlapsHorizontally
        ? Math.max(0, actionsRect.bottom + window.scrollY + CLEARANCE_PX - effectiveTop)
        : 0;
    };

    const sync = () => {
      frame = 0;
      setRevealed(window.scrollY + 1 >= revealThresholdRef.current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    const onResize = () => {
      measure();
      sync();
    };

    measure();
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [dismissed, count]);

  // Warm up only the next campaign's small image.
  useEffect(() => {
    if (count <= 1) return;
    const upcoming = campaigns[(activeIndex + 1) % count];
    if (upcoming) preloadImage(getCampaignBackground(upcoming).mobile);
  }, [activeIndex, count, campaigns]);

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(DISMISSAL_STORAGE_KEY, "1");
    } catch {
      // Storage unavailable (private mode) — the card is still hidden for this page view.
    }
    setDismissed(true);
  }, []);

  if (!count || dismissed) return null;

  const current = campaigns[activeIndex];
  const previous = previousIndex !== null ? campaigns[previousIndex] : null;
  const name = getCampaignName(current);
  const status = getCampaignStatusLabel(current);

  return (
    <aside
      ref={cardRef}
      className={`adm-float${revealed ? " adm-float--visible" : ""}`}
      aria-label="Featured university admission"
    >
      <link
        rel="preload"
        as="image"
        href={getCampaignBackground(campaigns[0]).mobile}
        media="(max-width: 767px)"
        fetchPriority="high"
      />

      <div
        className="adm-float__card"
        inert={!revealed}
        onPointerEnter={pause}
        onPointerLeave={resume}
        onFocus={pause}
        onBlur={resume}
      >
        {/* Photograph layers: the outgoing image stays put while the incoming one fades in above it. */}
        {previous && previous.id !== current.id ? (
          <div key={previous.id} className="adm-float__bg" data-state="previous" style={backgroundStyle(previous)} aria-hidden="true" />
        ) : null}
        <div key={current.id} className="adm-float__bg" data-state="active" style={backgroundStyle(current)} aria-hidden="true" />
        <div className="adm-float__scrim" aria-hidden="true" />

        <div className="adm-float__top">
          <span className="adm-float__badge">
            <span className="adm-float__badge-dot" aria-hidden="true" />
            {status}
          </span>
          <button type="button" className="adm-float__close" onClick={dismiss} aria-label="Dismiss admissions advertisement">
            <CloseIcon />
          </button>
        </div>

        <Link
          href={getCampaignCtaHref(current)}
          className="adm-float__link"
          aria-label={`${name} — ${status}${current.academic_year ? `, ${current.academic_year}` : ""}. Explore now.`}
        >
          <span className="adm-float__name">{name}</span>
          <span className="adm-float__year">
            {current.academic_year ? `${current.academic_year} Admissions` : status}
            {demo ? <span className="adm-float__sample">Sample</span> : null}
          </span>
          <span className="adm-float__cta">
            Explore Now <ArrowRightIcon />
          </span>
        </Link>

        {count > 1 ? (
          <div className="adm-float__dots" role="group" aria-label="Choose an advertisement">
            {campaigns.map((campaign, index) => (
              <button
                key={campaign.id}
                type="button"
                className={`adm-float__dot${index === activeIndex ? " adm-float__dot--active" : ""}`}
                aria-label={`Show advertisement ${index + 1} of ${count}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => goTo(index)}
              >
                <span className="adm-float__dot-mark" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
