"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Institution } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS, INSTITUTION_TYPE_LABELS } from "@/lib/university-types";
import { AdminButton, Badge, PageHeading, Panel } from "@/components/adminuser/admin-ui";
import { useAdminData } from "@/components/adminuser/admin-data-provider";
import { InstitutionForm } from "@/components/adminuser/institution-form";
import styles from "@/components/adminuser/admin.module.css";

export default function AdminUniversityDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { courses: catalogCourses } = useAdminData();

  const [institution, setInstitution] = useState<Institution | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [editOpen, setEditOpen] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/institutions/${id}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as Institution;
        setInstitution(data);
        setSelectedIds(data.catalog_courses || []);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function saveSelectedCourses() {
    if (!institution) return;
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch(`/api/admin/institutions/${institution.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ catalog_courses: selectedIds }),
      });
      if (res.ok) {
        const updated = (await res.json()) as Institution;
        setInstitution(updated);
        setSelectedIds(updated.catalog_courses || []);
        setSavedMsg("Courses updated.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className={styles.tableLoading}>Loading institution workspace…</div>;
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
    <div className={styles.pageContent}>
      <PageHeading
        eyebrow={`${INSTITUTION_TYPE_LABELS[institution.institution_type] || institution.institution_type} • /${institution.slug}`}
        title={institution.name}
        description={[institution.city, institution.state, institution.country].filter(Boolean).join(", ")}
        back={
          <Link href="/adminuser/universities" className={styles.backLink}>
            All Universities
          </Link>
        }
        actions={
          <div className={styles.rowActions}>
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
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
          <Badge dot>{institution.publication_status === "PUBLISHED" ? "Published" : "Draft"}</Badge>
          <Badge dot>{ADMISSION_STATUS_LABELS[institution.admission_status] || institution.admission_status}</Badge>
          {institution.current_academic_year ? (
            <span className={styles.mutedCell}>
              Academic Year: <strong style={{ color: "#0f172a" }}>{institution.current_academic_year}</strong>
            </span>
          ) : null}
        </div>
      </Panel>

      <Panel
        title={`Offered Courses (${selectedIds.length})`}
        subtitle="Select courses from Course Management. To create new courses, use the Course Management section."
        action={
          <div className={styles.rowActions}>
            <Link href="/adminuser/courses">
              <AdminButton variant="secondary" icon="external">
                Go to Course Management
              </AdminButton>
            </Link>
            <AdminButton variant="primary" icon="save" onClick={saveSelectedCourses} disabled={saving}>
              {saving ? "Saving…" : "Save Courses"}
            </AdminButton>
          </div>
        }
      >
        {savedMsg ? <p style={{ color: "#15803d", fontWeight: 700, marginBottom: 12 }}>{savedMsg}</p> : null}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: 10,
          }}
        >
          {catalogCourses.map((course) => {
            const numericId = Number(course.id);
            const checked = selectedIds.includes(numericId);
            return (
              <label
                key={course.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: checked ? "#eef2ff" : "#fff",
                  border: checked ? "1px solid #818cf8" : "1px solid #e2e8f0",
                  fontSize: 13,
                  fontWeight: checked ? 700 : 500,
                  color: "#0f172a",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setSelectedIds((prev) =>
                      checked ? prev.filter((cid) => cid !== numericId) : [...prev, numericId]
                    )
                  }
                  style={{ width: 16, height: 16, accentColor: "#4f46e5" }}
                />
                <span>{course.name}</span>
              </label>
            );
          })}
        </div>
      </Panel>

      {editOpen ? (
        <InstitutionForm
          institution={institution}
          onClose={() => setEditOpen(false)}
          onSaved={(saved) => {
            setInstitution(saved);
            setSelectedIds(saved.catalog_courses || []);
            setEditOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
