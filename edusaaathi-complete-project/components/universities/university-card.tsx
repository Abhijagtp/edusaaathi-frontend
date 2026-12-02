import Link from "next/link";
import type { Institution } from "@/lib/university-types";
import { INSTITUTION_TYPE_LABELS } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { formatCourseList } from "@/lib/admission-campaigns";
import { AdmissionStatusBadge } from "@/components/admission-status-badge";
import { ArrowRightIcon, MapPinIcon } from "@/components/icons";

type UniversityCardProps = {
  institution: Institution;
};

function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

/**
 * Editorial partner card: cover photograph, logo, name, location, type,
 * description, admission status, featured courses and an "Explore University"
 * call to action. The whole card is clickable through the stretched title link.
 */
export function UniversityCard({ institution }: UniversityCardProps) {
  const href = `/universities/${institution.slug}`;
  const coverUrl = resolveMediaUrl(institution.cover_image);
  const logoUrl = resolveMediaUrl(institution.logo);
  const locationText = [institution.city, institution.state].filter(Boolean).join(", ");
  const typeLabel = INSTITUTION_TYPE_LABELS[institution.institution_type] || institution.institution_type;
  const courses = formatCourseList((institution.featured_courses || []).slice(0, 4));

  return (
    <article className="university-card">
      <div className="university-card__cover">
        <div className="university-card__cover-media">
          {coverUrl ? (
            <img
              className="university-card__cover-img"
              src={coverUrl}
              alt={`${institution.name} campus`}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="university-card__cover-fallback" aria-hidden="true" />
          )}
        </div>
        <span className="university-card__status">
          <AdmissionStatusBadge status={institution.admission_status} />
        </span>
        <span className="university-card__logo">
          {logoUrl ? (
            <img src={logoUrl} alt="" loading="lazy" decoding="async" />
          ) : (
            <span className="university-card__logo-fallback" aria-hidden="true">
              {initialsOf(institution.name)}
            </span>
          )}
        </span>
      </div>

      <div className="university-card__body">
        <p className="university-card__meta">
          <span className="university-card__type">{typeLabel}</span>
          {locationText ? (
            <span className="university-card__loc">
              <MapPinIcon />
              {locationText}
            </span>
          ) : null}
        </p>

        <h3 className="university-card__title">
          <Link href={href} className="university-card__link">
            {institution.name}
          </Link>
        </h3>

        {institution.short_description ? (
          <p className="university-card__desc">{institution.short_description}</p>
        ) : null}

        {courses ? (
          <p className="university-card__courses" aria-label="Featured courses">
            {courses}
          </p>
        ) : null}

        <div className="university-card__foot">
          <span className="university-card__cta" aria-hidden="true">
            Explore University <ArrowRightIcon />
          </span>
        </div>
      </div>
    </article>
  );
}
