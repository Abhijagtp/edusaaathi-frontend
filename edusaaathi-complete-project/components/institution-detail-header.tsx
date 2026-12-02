import Link from "next/link";
import type { Institution } from "@/lib/university-types";
import { INSTITUTION_CATEGORY_LABELS, INSTITUTION_TYPE_LABELS } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { AdmissionStatusBadge } from "@/components/admission-status-badge";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";

export function InstitutionDetailHeader({ institution }: { institution: Institution }) {
  const coverUrl = resolveMediaUrl(institution.cover_image);
  const logoUrl = resolveMediaUrl(institution.logo);
  const locationText = [institution.city, institution.state, institution.country].filter(Boolean).join(", ");

  return (
    <section className="inst-detail-hero">
      {coverUrl ? (
        <div className="inst-detail-hero__cover">
          <img src={coverUrl} alt={`${institution.name} campus`} />
          <div className="inst-detail-hero__scrim" aria-hidden="true" />
        </div>
      ) : null}

      <div className="page-wrap inst-detail-hero__inner">
        <div className="inst-detail-hero__card">
          <div className="inst-detail-hero__top">
            {logoUrl ? (
              <div className="inst-detail-hero__logo">
                <img src={logoUrl} alt={`${institution.name} logo`} />
              </div>
            ) : null}

            <div className="inst-detail-hero__meta">
              <div className="inst-detail-hero__badges">
                <AdmissionStatusBadge status={institution.admission_status} />
                <span className="inst-detail-hero__pill">
                  {INSTITUTION_TYPE_LABELS[institution.institution_type] || institution.institution_type}
                </span>
                <span className="inst-detail-hero__pill">
                  {INSTITUTION_CATEGORY_LABELS[institution.category] || institution.category}
                </span>
                {institution.establishment_year ? (
                  <span className="inst-detail-hero__pill">Est. {institution.establishment_year}</span>
                ) : null}
              </div>

              <h1>{institution.name}</h1>

              {locationText ? <p className="inst-detail-hero__location">{locationText}</p> : null}
            </div>
          </div>

          {institution.short_description ? (
            <p className="inst-detail-hero__lead">{institution.short_description}</p>
          ) : null}

          <div className="inst-detail-hero__actions">
            <a href="#institution-enquiry" className="button button--primary">
              Enquire Now <ArrowRightIcon />
            </a>
            {institution.official_website ? (
              <Link
                href={institution.official_website}
                target="_blank"
                rel="noopener noreferrer"
                className="button button--outline"
              >
                Official Website <ArrowUpRightIcon />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
