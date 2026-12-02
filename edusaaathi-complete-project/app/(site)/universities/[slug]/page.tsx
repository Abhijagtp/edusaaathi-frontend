import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicInstitutionBySlug } from "@/lib/university-api";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";
import { InstitutionDetailHeader } from "@/components/institution-detail-header";
import { InstitutionCoursesAndEnquiryClient } from "@/components/institution-courses-and-enquiry-client";
import { InstitutionGrid } from "@/components/institution-grid";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { institution } = await getPublicInstitutionBySlug(slug);
  if (!institution) {
    return { title: "Institution Not Found | Edusaaathi" };
  }
  return {
    title: `${institution.name} — Courses, Fees & Admissions | Edusaaathi`,
    description:
      institution.short_description ||
      `Explore courses, eligibility, fees, and admission details for ${institution.name} on Edusaaathi.`,
    alternates: { canonical: `/universities/${institution.slug}` },
  };
}

export default async function InstitutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { institution, relatedInstitutions } = await getPublicInstitutionBySlug(slug);

  if (!institution) {
    notFound();
  }

  const courses = institution.courses || [];
  const activeCampaignId = institution.active_campaigns?.[0]?.id || null;
  const verifiedAccreditations =
    institution.accreditations_verified && institution.accreditations?.length
      ? institution.accreditations
      : [];

  return (
    <main id="main-content">
      <InstitutionDetailHeader institution={institution} />

      <section className="inst-detail-section" aria-labelledby="inst-about-title">
        <div className="page-wrap inst-about-grid">
          <div className="inst-about-main">
            <p className="eyebrow">
              <span className="eyebrow__dot" /> ABOUT INSTITUTION
            </p>
            <h2 id="inst-about-title">
              Overview &amp; <em>Highlights</em>
            </h2>

            {institution.full_description ? (
              <p className="inst-about-text">{institution.full_description}</p>
            ) : institution.short_description ? (
              <p className="inst-about-text">{institution.short_description}</p>
            ) : null}

            {institution.history ? (
              <div className="inst-about-block">
                <h3>History &amp; Legacy</h3>
                <p>{institution.history}</p>
              </div>
            ) : null}

            {institution.highlights && institution.highlights.length > 0 ? (
              <div className="inst-about-block">
                <h3>Key Highlights</h3>
                <ul className="inst-highlights-list">
                  {institution.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {verifiedAccreditations.length > 0 ? (
              <div className="inst-about-block">
                <h3>Verified Accreditations &amp; Recognitions</h3>
                <div className="inst-accred-list">
                  {verifiedAccreditations.map((acc) => (
                    <span key={acc} className="inst-accred-badge">
                      {acc}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="inst-admission-card" aria-labelledby="inst-adm-title">
            <p className="eyebrow">
              <span className="eyebrow__dot" /> ADMISSION INFORMATION
            </p>
            <h3 id="inst-adm-title">Key Dates &amp; Criteria</h3>

            <dl className="inst-admission-facts">
              <div>
                <dt>Admission Status</dt>
                <dd>{ADMISSION_STATUS_LABELS[institution.admission_status] || institution.admission_status}</dd>
              </div>
              {institution.current_academic_year ? (
                <div>
                  <dt>Academic Year</dt>
                  <dd>{institution.current_academic_year}</dd>
                </div>
              ) : null}
              {institution.application_open_date ? (
                <div>
                  <dt>Applications Open</dt>
                  <dd>{new Date(institution.application_open_date).toLocaleDateString("en-IN")}</dd>
                </div>
              ) : null}
              {institution.application_deadline ? (
                <div>
                  <dt>Application Deadline</dt>
                  <dd>{new Date(institution.application_deadline).toLocaleDateString("en-IN")}</dd>
                </div>
              ) : null}
              {institution.contact_email ? (
                <div>
                  <dt>Admissions Email</dt>
                  <dd>{institution.contact_email}</dd>
                </div>
              ) : null}
              {institution.contact_phone ? (
                <div>
                  <dt>Helpline</dt>
                  <dd>{institution.contact_phone}</dd>
                </div>
              ) : null}
            </dl>

            {institution.admission_process ? (
              <div className="inst-admission-note">
                <strong>Admission Process</strong>
                <p>{institution.admission_process}</p>
              </div>
            ) : null}

            {institution.eligibility_criteria ? (
              <div className="inst-admission-note">
                <strong>Eligibility Criteria</strong>
                <p>{institution.eligibility_criteria}</p>
              </div>
            ) : null}

            {institution.important_instructions ? (
              <div className="inst-admission-note">
                <strong>Important Instructions</strong>
                <p>{institution.important_instructions}</p>
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      <InstitutionCoursesAndEnquiryClient
        institutionId={institution.id}
        institutionName={institution.name}
        courses={courses}
        activeCampaignId={activeCampaignId}
      />

      {relatedInstitutions.length > 0 ? (
        <section className="inst-detail-section" aria-labelledby="related-inst-title">
          <div className="page-wrap">
            <div className="section-heading">
              <p className="eyebrow">
                <span className="eyebrow__dot" /> MORE OPTIONS
              </p>
              <h2 id="related-inst-title">
                Related <em>Institutions</em>
              </h2>
            </div>
            <InstitutionGrid institutions={relatedInstitutions} />
          </div>
        </section>
      ) : null}
    </main>
  );
}
