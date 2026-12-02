"use client";

import { useState, type FormEvent } from "react";
import { slugify } from "@/lib/format";
import type {
  AdmissionStatus,
  DegreeLevel,
  Institution,
  InstitutionCourse,
} from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS, DEGREE_LEVEL_LABELS } from "@/lib/university-types";
import {
  AdminButton,
  Badge,
  EmptyState,
  FieldGrid,
  IconButton,
  Modal,
  Panel,
  TextAreaField,
  TextField,
  Toggle,
} from "./admin-ui";
import styles from "./admin.module.css";

type Props = {
  institution: Institution;
  courses: InstitutionCourse[];
  onCoursesChange: (courses: InstitutionCourse[]) => void;
};

export function CourseManagement({ institution, courses, onCoursesChange }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InstitutionCourse | undefined>();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [degreeLevel, setDegreeLevel] = useState<DegreeLevel>("UG");
  const [category, setCategory] = useState("GENERAL");
  const [duration, setDuration] = useState("");
  const [eligibility, setEligibility] = useState("");
  const [feeStructure, setFeeStructure] = useState("");
  const [description, setDescription] = useState("");
  const [admissionStatus, setAdmissionStatus] = useState<AdmissionStatus>("OPEN");
  const [isFeatured, setIsFeatured] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function openCreate() {
    setEditing(undefined);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setDegreeLevel("UG");
    setCategory("GENERAL");
    setDuration("");
    setEligibility("");
    setFeeStructure("");
    setDescription("");
    setAdmissionStatus("OPEN");
    setIsFeatured(false);
    setError("");
    setModalOpen(true);
  }

  function openEdit(course: InstitutionCourse) {
    setEditing(course);
    setName(course.name);
    setSlug(course.slug);
    setSlugEdited(true);
    setDegreeLevel(course.degree_level);
    setCategory(course.category || "GENERAL");
    setDuration(course.duration || "");
    setEligibility(course.eligibility || "");
    setFeeStructure(course.fee_structure || "");
    setDescription(course.description || "");
    setAdmissionStatus(course.admission_status);
    setIsFeatured(course.is_featured);
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const resolvedSlug = slugify(slug || name);
    if (!name.trim() || !resolvedSlug) {
      setError("Course name and slug are required.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      institution: institution.id,
      name: name.trim(),
      slug: resolvedSlug,
      degree_level: degreeLevel,
      category,
      duration: duration.trim(),
      eligibility: eligibility.trim(),
      fee_structure: feeStructure.trim(),
      description: description.trim(),
      admission_status: admissionStatus,
      is_featured: isFeatured,
    };

    try {
      const url = editing
        ? `/api/admin/institution-courses/${editing.id}`
        : "/api/admin/institution-courses";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.details?.slug?.[0] || data?.error || "Could not save course.");
        return;
      }
      if (editing) {
        onCoursesChange(courses.map((c) => (c.id === editing.id ? data : c)));
      } else {
        onCoursesChange([data, ...courses]);
      }
      setModalOpen(false);
    } catch {
      setError("Network error while saving course.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(course: InstitutionCourse) {
    if (!window.confirm(`Delete "${course.name}" from ${institution.name}?`)) return;
    const res = await fetch(`/api/admin/institution-courses/${course.id}`, { method: "DELETE" });
    if (res.ok) {
      onCoursesChange(courses.filter((c) => c.id !== course.id));
    }
  }

  return (
    <Panel
      title={`Courses & Programmes (${courses.length})`}
      subtitle={`Manage degree programmes, fees, eligibility, and admission status for ${institution.name}.`}
      action={
        <AdminButton variant="primary" icon="plus" onClick={openCreate}>
          Add Course
        </AdminButton>
      }
    >
      {!courses.length ? (
        <EmptyState
          icon="file-text"
          title="No courses added yet"
          description="Add UG, PG, Diploma, or Doctoral programmes offered by this institution."
        />
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Course</th>
                <th>Level & Category</th>
                <th>Duration</th>
                <th>Fees</th>
                <th>Admission</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id}>
                  <td>
                    <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                      <span>{course.name}</span>
                      {course.is_featured ? <Badge>Featured</Badge> : null}
                    </div>
                    <small style={{ color: "#64748b" }}>/{course.slug}</small>
                  </td>
                  <td>
                    <div>{DEGREE_LEVEL_LABELS[course.degree_level] || course.degree_level}</div>
                    <small style={{ color: "#64748b" }}>{course.category}</small>
                  </td>
                  <td>{course.duration || "—"}</td>
                  <td>{course.fee_structure || "Contact institution"}</td>
                  <td>
                    <Badge dot>{ADMISSION_STATUS_LABELS[course.admission_status] || course.admission_status}</Badge>
                  </td>
                  <td>
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                      <IconButton label="Edit course" icon="edit" onClick={() => openEdit(course)} />
                      <IconButton label="Delete course" icon="trash" onClick={() => handleDelete(course)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen ? (
        <Modal
          title={editing ? `Edit ${editing.name}` : `Add Course to ${institution.name}`}
          onClose={() => setModalOpen(false)}
          size="lg"
          footer={
            <>
              <AdminButton onClick={() => setModalOpen(false)}>Cancel</AdminButton>
              <AdminButton variant="primary" type="submit" form="institution-course-form" icon="save" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save Course" : "Add Course"}
              </AdminButton>
            </>
          }
        >
          <form id="institution-course-form" onSubmit={handleSubmit} className={styles.formStack}>
            <FieldGrid>
              <TextField
                label="Course Name"
                name="name"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugEdited) setSlug(slugify(val));
                }}
                required
                placeholder="e.g. MBA (Master of Business Administration)"
              />
              <TextField
                label="Course Slug"
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                required
                placeholder="mba"
              />
              <label className={styles.field}>
                <span>Degree Level</span>
                <select
                  className={styles.select}
                  value={degreeLevel}
                  onChange={(e) => setDegreeLevel(e.target.value as DegreeLevel)}
                >
                  <option value="UG">Undergraduate (UG)</option>
                  <option value="PG">Postgraduate (PG)</option>
                  <option value="DIPLOMA">Diploma</option>
                  <option value="DOCTORAL">Doctoral (PhD)</option>
                  <option value="CERTIFICATE">Certificate</option>
                </select>
              </label>
              <label className={styles.field}>
                <span>Course Category</span>
                <select
                  className={styles.select}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="ENGINEERING">Engineering & Tech</option>
                  <option value="MANAGEMENT">Management & MBA</option>
                  <option value="COMMERCE">Commerce & Banking</option>
                  <option value="MEDICAL">Medical & Healthcare</option>
                  <option value="ARTS_SCIENCE">Arts & Science</option>
                  <option value="LAW">Law</option>
                  <option value="DESIGN">Design & Architecture</option>
                  <option value="ONLINE">Online Certifications</option>
                  <option value="GENERAL">General Programmes</option>
                </select>
              </label>
              <TextField
                label="Duration"
                name="duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 2 Years (4 Semesters)"
              />
              <TextField
                label="Fee Structure"
                name="fee_structure"
                value={feeStructure}
                onChange={(e) => setFeeStructure(e.target.value)}
                placeholder="e.g. ₹1,45,000 / year"
              />
            </FieldGrid>

            <TextAreaField
              label="Eligibility Criteria"
              name="eligibility"
              value={eligibility}
              onChange={(e) => setEligibility(e.target.value)}
              rows={2}
              placeholder="e.g. Graduation with 50% aggregate marks"
            />
            <TextAreaField
              label="Course Description"
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
            <FieldGrid>
              <label className={styles.field}>
                <span>Admission Status</span>
                <select
                  className={styles.select}
                  value={admissionStatus}
                  onChange={(e) => setAdmissionStatus(e.target.value as AdmissionStatus)}
                >
                  <option value="OPEN">Admissions Open</option>
                  <option value="CLOSING_SOON">Closing Soon</option>
                  <option value="CLOSED">Admissions Closed</option>
                </select>
              </label>
            </FieldGrid>
            <Toggle
              label="Featured Course"
              description="Show this course prominently on institution directory cards and detail header."
              checked={isFeatured}
              onChange={setIsFeatured}
              name="is_featured"
            />
            {error ? <p className={styles.formError} role="alert">{error}</p> : null}
          </form>
        </Modal>
      ) : null}
    </Panel>
  );
}
