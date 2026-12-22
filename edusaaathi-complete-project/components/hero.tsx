"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRightIcon, SparkIcon } from "@/components/icons";
import { EnquiryTrigger } from "@/components/enquiry-trigger";

const CTA_PHRASES = [
  "Book Free Counselling",
  "Get Free 1-on-1 Guidance",
  "Claim Free Admission Help",
];

function HeroBackdrop() {
  return <div className="hero-backdrop" aria-hidden="true" />;
}

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % CTA_PHRASES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
        timeline
          .fromTo(".hero-backdrop", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0)
          .fromTo(".hero-eyebrow", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.34 }, 0.08)
          .fromTo(
            ".hero-title-line",
            { clipPath: "inset(0 0 100% 0)", y: 16 },
            { clipPath: "inset(0 0 -8% 0)", y: 0, duration: 0.56, stagger: 0.12 },
            0.18
          )
          .fromTo(".hero-underline", { scaleX: 0 }, { scaleX: 1, duration: 0.38, ease: "power2.inOut" }, 0.73)
          .fromTo(".hero-description", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 0.75)
          .fromTo(".hero-actions", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.36 }, 0.92)
          .fromTo(".hero-proof-item", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.28, stagger: 0.07 }, 1.08);
      }, root);
      return () => context.revert();
    });
    return () => media.revert();
  }, []);

  return (
    <section className="hero-section page-wrap" ref={rootRef} aria-labelledby="hero-title">
      <HeroBackdrop />
      <div className="hero-copy">
        <p className="hero-eyebrow">
          <span className="hero-eyebrow__mark">
            <SparkIcon />
          </span>{" "}
          YOUR EDUCATION PARTNER
        </p>

        <h1 className="hero-title" id="hero-title">
          <span className="hero-title-line">
            Not Sure What to <em>Study Next?<span className="hero-underline" /></em>
          </span>
          <span className="hero-title-line">
            Let&apos;s Figure It <em>Out Together.</em>
          </span>
        </h1>

        <p className="hero-description">
          Get free 1-on-1 counselling, compare verified partner universities, and get complete admission enquiry support — all in one place at Edusaaathi.
        </p>

        <div className="hero-actions">
          <EnquiryTrigger className="button button--primary hero-primary" aria-label="Book Free Counselling">
            <span className="hero-primary__text-wrap">
              <span key={phraseIndex} className="hero-primary__text">
                {CTA_PHRASES[phraseIndex]}
              </span>
            </span>
            <ArrowRightIcon />
          </EnquiryTrigger>
          <Link className="button button--outline hero-secondary" href="/universities">
            Explore Universities <ArrowRightIcon />
          </Link>
        </div>

        <ul className="hero-trust-strip" aria-label="How Edusaaathi supports your admission">
          <li className="hero-proof-item hero-trust-card">
            <span className="hero-trust-card__dot" aria-hidden="true" />
            <div>
              <strong>100% Free Guidance</strong>
              <small>Unbiased 1-on-1 counselling</small>
            </div>
          </li>
          <li className="hero-proof-item hero-trust-card">
            <span className="hero-trust-card__dot" aria-hidden="true" />
            <div>
              <strong>Partner Universities</strong>
              <small>Courses, fees &amp; eligibility</small>
            </div>
          </li>
          <li className="hero-proof-item hero-trust-card">
            <span className="hero-trust-card__dot" aria-hidden="true" />
            <div>
              <strong>Admission Support</strong>
              <small>End-to-end enquiry help</small>
            </div>
          </li>
        </ul>
      </div>

      <div className="hero-scroll-cue" aria-hidden="true">
        <span /> SCROLL TO DISCOVER
      </div>
    </section>
  );
}


