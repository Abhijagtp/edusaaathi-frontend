"use client";

import { useState } from "react";
import type { InstitutionCourse } from "@/lib/university-types";
import { DEGREE_LEVEL_LABELS } from "@/lib/university-types";
import { AdmissionStatusBadge } from "@/components/admission-status-badge";
import { AdmissionEnquiryForm } from "@/components/admission-enquiry-form";
import { ArrowRightIcon } from "@/components/icons";

type Props = {
  institutionId: number;
  institutionName: string;
  courses: InstitutionCourse[];
  activeCampaignId?: number | null;
};

export function InstitutionCoursesAndEnquiryClient({
  institutionId,
  institutionName,
  courses,
  activeCampaignId = null,
}: Props) {
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);

  function handleCourseEnquire(courseId: number) {
    setSelectedCourseId(courseId);
    const el = document.getElementById("institution-enquiry");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <section className="inst-detail-section" aria-labelledby="inst-courses-title">
        <div className="page-wrap">
          <div className="section-heading">
            <p className="eyebrow">
              <span className="eyebrow__dot" /> COURSES &amp; PROGRAMMES
            </p>
            <h2 id="inst-courses-title">
              Available <em>Programmes</em>
            </h2>
          </div>

          {courses.length > 0 ? (
            <div className="inst-courses-grid">
              {courses.map((course) => (
                <article key={course.id} className="inst-course-card">
                  <div className="inst-course-card__top">
                    <span className="inst-course-card__level">
                      {DEGREE_LEVEL_LABELS[course.degree_level] || course.degree_level}
                    </span>
                    <AdmissionStatusBadge status={course.admission_status} />
                  </div>

                  <h3>{course.name}</h3>

                  {course.description ? (
                    <p className="inst-course-card__desc">{course.description}</p>
                  ) : null}

                  <dl className="inst-course-card__facts">
                    {course.duration ? (
                      <div>
                        <dt>Duration</dt>
                        <dd>{course.duration}</dd>
                      </div>
                    ) : null}
                    {course.fee_structure ? (
                      <div>
                        <dt>Fees</dt>
                        <dd>{course.fee_structure}</dd>
                      </div>
                    ) : null}
                    {course.eligibility ? (
                      <div>
                        <dt>Eligibility</dt>
                        <dd>{course.eligibility}</dd>
                      </div>
                    ) : null}
                  </dl>

                  <div className="inst-course-card__foot">
                    <button
                      type="button"
                      className="button button--outline"
                      onClick={() => handleCourseEnquire(course.id)}
                    >
                      Enquire for this Course <ArrowRightIcon />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="quiet-note">
              Programme details are being updated. Submit an enquiry below to request the latest course brochure.
            </p>
          )}
        </div>
      </section>

      <section id="institution-enquiry" className="inst-detail-section inst-enquiry-section" aria-labelledby="inst-enquiry-title">
        <div className="page-wrap">
          <div className="inst-enquiry-panel">
            <div className="inst-enquiry-panel__intro">
              <p className="eyebrow">
                <span className="eyebrow__dot" /> CONTACT &amp; ENQUIRY
              </p>
              <h2 id="inst-enquiry-title">
                Request Admission Counselling for <em>{institutionName}</em>
              </h2>
              <p>
                Share your details and preferred programme. Our education counsellors will guide you on eligibility, fees, and application steps.
              </p>
            </div>

            <AdmissionEnquiryForm
              institutionId={institutionId}
              institutionName={institutionName}
              courses={courses}
              activeCampaignId={activeCampaignId}
              preselectedCourseId={selectedCourseId}
            />
          </div>
        </div>
      </section>
    </>
  );
}
