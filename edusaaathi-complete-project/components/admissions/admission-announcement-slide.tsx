import type { CSSProperties } from "react";
import Link from "next/link";
import type { AdmissionCampaign } from "@/lib/university-types";
import {
  formatCampaignDeadline,
  formatCourseList,
  getCampaignAnnouncement,
  getCampaignBackground,
  getCampaignCtaHref,
  getCampaignCtaLabel,
  getCampaignName,
  getCampaignStatusLabel,
} from "@/lib/admission-campaigns";
import { ArrowRightIcon } from "@/components/icons";

type AdmissionAnnouncementSlideProps = {
  campaign: AdmissionCampaign;
  /** `previous` slides stay mounted underneath the active one while they fade out. */
  state: "active" | "previous";
  demo?: boolean;
};

/**
 * One cinematic campaign banner. The photograph is a real CSS background
 * (cover / center / no-repeat) with a navy gradient overlay; the whole slide
 * is a link to the university profile.
 */
export function AdmissionAnnouncementSlide({ campaign, state, demo = false }: AdmissionAnnouncementSlideProps) {
  const name = getCampaignName(campaign);
  const status = getCampaignStatusLabel(campaign);
  const ctaLabel = getCampaignCtaLabel(campaign);
  const background = getCampaignBackground(campaign);
  const courses = formatCourseList(campaign.featured_courses);
  const announcement = getCampaignAnnouncement(campaign);
  const deadline = formatCampaignDeadline(campaign.application_deadline);
  const isPrevious = state === "previous";
  const accessibleLabel = [
    `${name} — ${status}${campaign.academic_year ? `, ${campaign.academic_year}` : ""}`,
    announcement,
    ctaLabel,
  ]
    .map((part) => part.replace(/[.\s]+$/, ""))
    .join(". ")
    .concat(".");

  const style = { "--adm-slide-bg": `url("${background.desktop}")` } as CSSProperties;

  return (
    <Link
      href={getCampaignCtaHref(campaign)}
      className="adm-ticker__slide"
      data-state={state}
      style={style}
      tabIndex={isPrevious ? -1 : undefined}
      aria-hidden={isPrevious ? true : undefined}
      aria-label={accessibleLabel}
    >
      <div className="adm-ticker__content">
        <div className="adm-ticker__main">
          <p className="adm-ticker__eyebrow">
            <span className="adm-ticker__badge">
              <span className="adm-ticker__badge-dot" aria-hidden="true" />
              {status}
            </span>
            {campaign.academic_year ? <span className="adm-ticker__year">{campaign.academic_year}</span> : null}
            {demo ? <span className="adm-ticker__sample">Sample</span> : null}
          </p>
          <p className="adm-ticker__university">{name}</p>
          <p className="adm-ticker__announcement">{announcement}</p>
          {courses ? <p className="adm-ticker__courses">{courses}</p> : null}
        </div>

        <div className="adm-ticker__aside">
          {deadline ? (
            <span className="adm-ticker__deadline">
              Apply by{" "}
              <time dateTime={campaign.application_deadline ?? undefined}>{deadline}</time>
            </span>
          ) : null}
          <span className="adm-ticker__cta">
            <span>{ctaLabel}</span>
            <ArrowRightIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}
