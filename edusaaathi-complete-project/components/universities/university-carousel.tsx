"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Institution } from "@/lib/university-types";
import { usePrefersReducedMotion } from "@/lib/hooks/use-media-query";
import { UniversityCard } from "@/components/universities/university-card";

type UniversityCarouselProps = { institutions: Institution[] };

/**
 * One markup, three layouts (CSS-driven): a swipeable, snap-scrolling row with
 * pagination dots on phones, two columns on tablets and three on desktop.
 * The JavaScript below only mirrors the swipe position in the dots.
 */
export function UniversityCarousel({ institutions }: UniversityCarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const count = institutions.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track || count <= 1) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const items = Array.from(track.children) as HTMLElement[];
      if (!items.length) return;
      const viewportCentre = track.scrollLeft + track.clientWidth / 2;
      let nearest = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;
      items.forEach((item, index) => {
        const itemCentre = item.offsetLeft + item.offsetWidth / 2;
        const distance = Math.abs(itemCentre - viewportCentre);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = index;
        }
      });
      setActiveIndex(nearest);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [count]);

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const item = track?.children[index] as HTMLElement | undefined;
      if (!track || !item) return;
      const gutter = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
      track.scrollTo({ left: item.offsetLeft - gutter, behavior: reducedMotion ? "auto" : "smooth" });
    },
    [reducedMotion]
  );

  return (
    <div className="university-carousel" data-reveal-sequence>
      <ul ref={trackRef} className="university-carousel__track">
        {institutions.map((institution) => (
          <li key={institution.id} className="university-carousel__item" data-reveal-item>
            <UniversityCard institution={institution} />
          </li>
        ))}
      </ul>

      {count > 1 ? (
        <div className="university-carousel__dots" role="group" aria-label="Browse universities">
          {institutions.map((institution, index) => (
            <button
              key={institution.id}
              type="button"
              className={`university-carousel__dot${index === activeIndex ? " university-carousel__dot--active" : ""}`}
              aria-label={`Show ${institution.name}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => scrollToIndex(index)}
            >
              <span className="university-carousel__dot-mark" aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
