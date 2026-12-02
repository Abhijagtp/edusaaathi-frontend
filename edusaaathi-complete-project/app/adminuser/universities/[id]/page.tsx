"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Institution, InstitutionCourse } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS, INSTITUTION_TYPE_LABELS } from "@/lib/university-types";
import { AdminButton, Badge, PageHeading, Panel } from "@/components/adminuser/admin-ui";
import { CourseManagement } from "@/components/adminuser/course-management";
import { InstitutionForm } from "@/components/adminuser/institution-form";
import styles from "@/components/adminuser/admin.module.css";

export default function AdminUniversityDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [institution, setInstitution] = useState<Institution | null>(null);
  const [courses, setCourses] = useState<InstitutionCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [instRes, coursesRes] = await Promise.all([
        fetch(`/api/admin/institutions/${id}`, { cache: "no-store" }),
        fetch(`/api/admin/institution-courses?institution=${id}`, { cache: "no-store" }),
      ]);
      if (instRes.ok) {
        setInstitution(await instRes.json());
      }
      if (coursesRes.ok) {
        const cData = await coursesRes.json();
        setCourses(cData.courses || cData.results || []);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return <div className={styles.emptyState}>Loading institution workspace...</div>;
  }

  if (!institution) {
    return (
      <Panel title="Institution not found">
        <Link href="/adminuser/universities">
          <AdminButton icon="chevron-left">Back to Universities</AdminButton>
        </Link>
      </Panel>
    );
  }

  return (
    <div className={styles.pageStack}>
      <PageHeading
        eyebrow={`${INSTITUTION_TYPE_LABELS[institution.institution_type] || institution.institution_type} • /${institution.slug}`}
        title={institution.name}
        description={[institution.city, institution.state, institution.country].filter(Boolean).join(", ")}
        back={
          <Link href="/adminuser/universities">
            <AdminButton variant="ghost" icon="chevron-left">
              All Universities
            </AdminButton>
          </Link>
        }
        actions={
          <div style={{ display: "flex", gap: 8 }}>
            {institution.publication_status === "PUBLISHED" ? (
              <Link href={`/universities/${institution.slug}`} target="_blank">
                <AdminButton variant="secondary" icon="external">
                  View Public Page
                </AdminButton>
              </Link>
            ) : null}
            <AdminButton variant="primary" icon="edit" onClick={() => setEditOpen(true)}>
              Edit Institution
            </AdminButton>
          </div>
        }
      />

      <Panel>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          <Badge dot>{institution.publication_status === "PUBLISHED" ? "Published" : "Draft"}</Badge>
          <Badge dot>{ADMISSION_STATUS_LABELS[institution.admission_status]}</Badge>
          {institution.current_academic_year ? (
            <span style={{ fontSize: 13, color: "#475569" }}>
              Academic Year: <strong>{institution.current_academic_year}</strong>
            </span>
          ) : null}
          {institution.application_deadline ? (
            <span style={{ fontSize: 13, color: "#475569" }}>
              Deadline: <strong>{institution.application_deadline}</strong>
            </span>
          ) : null}
        </div>
      </Panel>

      <CourseManagement institution={institution} courses={courses} onCoursesChange={setCourses} />

      {editOpen ? (
        <InstitutionForm
          institution={institution}
          onClose={() => setEditOpen(false)}
          onSaved={(saved) => {
            setInstitution(saved);
            setEditOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
