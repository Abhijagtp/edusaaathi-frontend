import Link from "next/link";
import type { AdmissionCampaign } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { AdmissionStatusBadge } from "@/components/admission-status-badge";
import { ArrowRightIcon } from "@/components/icons";

export function AdmissionCampaignBanner({ campaign }: { campaign: AdmissionCampaign }) {
  const inst =
    typeof campaign.institution === "object"
      ? campaign.institution
      : campaign.institution_details;

  const logoUrl = resolveMediaUrl(inst?.logo);
  const desktopImg = resolveMediaUrl(campaign.banner_image);
  const mobileImg = resolveMediaUrl(campaign.mobile_banner_image) || desktopImg;
  const ctaHref =
    campaign.resolved_cta_destination ||
    campaign.cta_destination ||
    (inst?.slug ? `/universities/${inst.slug}` : "/universities");

  return (
    <article className="campaign-banner">
      <div className="campaign-banner__content">
        <div className="campaign-banner__top">
          {logoUrl ? (
            <div className="campaign-banner__logo">
              <img src={logoUrl} alt={inst?.name || "University logo"} />
            </div>
          ) : null}
          <div>
            <p className="campaign-banner__inst">{inst?.name || "Partner Institution"}</p>
            <div className="campaign-banner__badges">
              <AdmissionStatusBadge status={campaign.admission_status} />
              {campaign.academic_year ? (
                <span className="campaign-banner__year">Academic Year {campaign.academic_year}</span>
              ) : null}
            </div>
          </div>
        </div>

        <h3 className="campaign-banner__title">{campaign.title}</h3>

        {campaign.featured_courses?.length ? (
          <p className="campaign-banner__courses" aria-label="Featured courses">
            {campaign.featured_courses.join("  |  ")}
          </p>
        ) : null}

        {campaign.description ? (
          <p className="campaign-banner__desc">{campaign.description}</p>
        ) : null}

        <div className="campaign-banner__actions">
          <Link href={ctaHref} className="button button--primary campaign-banner__cta">
            {campaign.cta_label || "Explore University"} <ArrowRightIcon />
          </Link>
          {campaign.application_deadline ? (
            <span className="campaign-banner__deadline">
              Application deadline:{" "}
              <strong>
                {new Date(campaign.application_deadline).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      {desktopImg || mobileImg ? (
        <div className="campaign-banner__media">
          {desktopImg ? (
            <img
              src={desktopImg}
              alt={`${inst?.name || campaign.title} campus`}
              className="campaign-banner__img--desktop"
            />
          ) : null}
          {mobileImg ? (
            <img
              src={mobileImg}
              alt={`${inst?.name || campaign.title} campus`}
              className="campaign-banner__img--mobile"
            />
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
