"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { InstitutionCourse } from "@/lib/university-types";
import { ArrowRightIcon } from "@/components/icons";

type Props = {
  institutionId: number;
  institutionName: string;
  courses: InstitutionCourse[];
  activeCampaignId?: number | null;
  preselectedCourseId?: number | null;
};

export function AdmissionEnquiryForm({
  institutionId,
  institutionName,
  courses,
  activeCampaignId = null,
  preselectedCourseId = null,
}: Props) {
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    preselectedCourseId ? String(preselectedCourseId) : ""
  );
  const [customCourse, setCustomCourse] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (preselectedCourseId) {
      setSelectedCourseId(String(preselectedCourseId));
    }
  }, [preselectedCourseId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (studentName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    const cleanedPhone = phone.replace(/[\s\-()]/g, "");
    if (!/^(\+91|91|0)?[6-9]\d{9}$/.test(cleanedPhone)) {
      setErrorMsg("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSubmitting(true);

    const chosenCourse = courses.find((c) => String(c.id) === selectedCourseId);
    const payload = {
      institution: institutionId,
      institution_name: institutionName,
      course: chosenCourse && chosenCourse.id > 0 ? chosenCourse.id : null,
      interested_course_name: chosenCourse ? chosenCourse.name : customCourse.trim(),
      campaign: activeCampaignId || null,
      student_name: studentName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      message: message.trim(),
      enquiry_source: "University Detail Page",
    };

    try {
      const res = await fetch("/api/admission-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        const fieldErr =
          data?.errors?.phone?.[0] ||
          data?.errors?.student_name?.[0] ||
          data?.errors?.email?.[0] ||
          data?.message ||
          "Could not submit your enquiry. Please check your details.";
        setErrorMsg(fieldErr);
        return;
      }

      setSuccessMsg(
        data.message ||
          `Thank you! Your enquiry for ${institutionName} has been submitted. Our counsellor will reach out shortly.`
      );
      setStudentName("");
      setPhone("");
      setEmail("");
      setMessage("");
      setCustomCourse("");
    } catch {
      setErrorMsg("Network error while submitting your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="inst-enquiry-form" noValidate>
      <div className="inst-enquiry-form__grid">
        <label className="inst-form-field">
          <span>Full Name *</span>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            required
            placeholder="Enter your full name"
          />
        </label>

        <label className="inst-form-field">
          <span>Phone Number *</span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            placeholder="10-digit mobile number"
          />
        </label>

        <label className="inst-form-field">
          <span>Email Address</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label className="inst-form-field">
          <span>Interested Course</span>
          {courses.length > 0 ? (
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              <option value="">General / Undecided</option>
              {courses.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name} ({c.degree_level})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={customCourse}
              onChange={(e) => setCustomCourse(e.target.value)}
              placeholder="e.g. MBA, B.Tech, BBA"
            />
          )}
        </label>
      </div>

      <label className="inst-form-field" style={{ marginTop: 14 }}>
        <span>Message / Questions (Optional)</span>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`Ask about ${institutionName} admissions, eligibility, or fees...`}
        />
      </label>

      {errorMsg ? (
        <p className="inst-form-alert inst-form-alert--error" role="alert">
          {errorMsg}
        </p>
      ) : null}

      {successMsg ? (
        <p className="inst-form-alert inst-form-alert--success" role="status">
          {successMsg}
        </p>
      ) : null}

      <div style={{ marginTop: 18 }}>
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Admission Enquiry"} <ArrowRightIcon />
        </button>
      </div>
    </form>
  );
}
