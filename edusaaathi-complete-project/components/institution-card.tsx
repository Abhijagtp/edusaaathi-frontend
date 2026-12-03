import Link from "next/link";
import type { Institution } from "@/lib/university-types";
import { INSTITUTION_TYPE_LABELS } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { AdmissionStatusBadge } from "@/components/admission-status-badge";
import { ArrowRightIcon } from "@/components/icons";

export function InstitutionCard({ institution }: { institution: Institution }) {
  const coverUrl = resolveMediaUrl(institution.cover_image);
  const logoUrl = resolveMediaUrl(institution.logo);
  const locationText = [institution.city, institution.state].filter(Boolean).join(", ") || institution.country;

  return (
    <article className="inst-card">
      <div className="inst-card__cover">
        {coverUrl ? (
          <img src={coverUrl} alt={`${institution.name} campus`} className="inst-card__cover-img" />
        ) : (
          <div className="inst-card__cover-fallback" aria-hidden="true">
            <span>{institution.name.slice(0, 2).toUpperCase()}</span>
          </div>
        )}
        <div className="inst-card__status-wrap">
          <AdmissionStatusBadge status={institution.admission_status} />
        </div>
        {logoUrl ? (
          <div className="inst-card__logo">
            <img src={logoUrl} alt={`${institution.name} logo`} />
          </div>
        ) : null}
      </div>

      <div className="inst-card__body">
        <div className="inst-card__meta">
          <span className="inst-card__type">
            {INSTITUTION_TYPE_LABELS[institution.institution_type] || institution.institution_type}
          </span>
          {locationText ? <span className="inst-card__loc">{locationText}</span> : null}
        </div>

        <h3 className="inst-card__title">
          <Link href={`/universities/${institution.slug}`}>{institution.name}</Link>
        </h3>

        <p className="inst-card__desc">
          {institution.short_description ||
            `Explore programmes, eligibility, and admission details at ${institution.name}.`}
        </p>

        {institution.featured_courses && institution.featured_courses.length > 0 ? (
          <div className="inst-card__courses" aria-label="Featured courses">
            {institution.featured_courses.slice(0, 4).map((courseName) => (
              <span key={courseName} className="inst-card__course-chip">
                {courseName}
              </span>
            ))}
          </div>
        ) : institution.current_academic_year ? (
          <div className="inst-card__courses">
            <span className="inst-card__course-chip">
              Academic Year {institution.current_academic_year}
            </span>
          </div>
        ) : null}

        <div className="inst-card__foot">
          <Link href={`/universities/${institution.slug}`} className="text-link">
            Explore Details <ArrowRightIcon />
          </Link>
        </div>
      </div>
    </article>
  );
}
