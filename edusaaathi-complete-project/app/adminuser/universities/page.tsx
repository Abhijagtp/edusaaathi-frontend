"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Institution } from "@/lib/university-types";
import { AdminButton, PageHeading, SearchField, StatCard } from "@/components/adminuser/admin-ui";
import { InstitutionTable } from "@/components/adminuser/institution-table";
import { InstitutionForm } from "@/components/adminuser/institution-form";
import styles from "@/components/adminuser/admin.module.css";

export default function AdminUniversitiesPage() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Institution | undefined>();

  const loadInstitutions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/institutions", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setInstitutions(data.institutions || data.results || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInstitutions();
  }, [loadInstitutions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return institutions.filter((inst) => {
      if (statusFilter !== "ALL" && inst.publication_status !== statusFilter) return false;
      if (typeFilter !== "ALL" && inst.institution_type !== typeFilter) return false;
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.city.toLowerCase().includes(q) ||
        inst.state.toLowerCase().includes(q) ||
        inst.slug.toLowerCase().includes(q)
      );
    });
  }, [institutions, search, statusFilter, typeFilter]);

  async function handlePublishAction(inst: Institution, action: "publish" | "unpublish" | "archive") {
    const nextStatus = action === "publish" ? "PUBLISHED" : action === "archive" ? "ARCHIVED" : "DRAFT";
    const res = await fetch(`/api/admin/institutions/${inst.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publication_status: nextStatus }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Institution;
      setInstitutions((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    }
  }

  async function handleDelete(inst: Institution) {
    if (!window.confirm(`Delete "${inst.name}" and all its courses & campaigns?`)) return;
    const res = await fetch(`/api/admin/institutions/${inst.id}`, { method: "DELETE" });
    if (res.ok) {
      setInstitutions((prev) => prev.filter((item) => item.id !== inst.id));
    }
  }

  const publishedCount = institutions.filter((i) => i.publication_status === "PUBLISHED").length;
  const openCount = institutions.filter((i) => i.admission_status === "OPEN").length;
  const featuredCount = institutions.filter((i) => i.is_featured).length;

  return (
    <div className={styles.pageContent}>
      <PageHeading
        eyebrow="INSTITUTION DIRECTORY"
        title="Universities & Colleges"
        description="Manage partner universities, colleges, verified accreditations, admission timelines, and course offerings."
        actions={
          <AdminButton
            variant="primary"
            icon="plus"
            onClick={() => {
              setEditing(undefined);
              setModalOpen(true);
            }}
          >
            Add Institution
          </AdminButton>
        }
      />

      <div className={styles.fourStatsGrid}>
        <StatCard label="Total Institutions" value={institutions.length} helper="Registered partners" icon="building" tone="indigo" />
        <StatCard label="Published" value={publishedCount} helper="Live in directory" icon="check-circle" tone="green" />
        <StatCard label="Admissions Open" value={openCount} helper="Accepting applications" icon="sparkle" tone="amber" />
        <StatCard label="Featured Partners" value={featuredCount} helper="Highlighted on site" icon="globe" tone="blue" />
      </div>

      <section className={styles.tablePanel}>
        <div className={styles.tablePanelTop}>
          <div>
            <strong>Partner Institutions</strong>
            <span>Showing {filtered.length} of {institutions.length} institutions</span>
          </div>
          <div className={styles.tableTopActions}>
            <span className={styles.tableTopDot} />
            <span>Synced with Django backend</span>
          </div>
        </div>

        <div className={styles.filterBar}>
          <SearchField value={search} onChange={setSearch} placeholder="Search by name, city, state, or slug..." />
          <div className={styles.filterControl}>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by institution type"
            >
              <option value="ALL">All Types</option>
              <option value="UNIVERSITY">University</option>
              <option value="COLLEGE">College</option>
              <option value="INSTITUTE">Institute</option>
            </select>
          </div>
          <div className={styles.filterControl}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by publication status"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        <InstitutionTable
          institutions={filtered}
          loading={loading}
          onEdit={(inst) => {
            setEditing(inst);
            setModalOpen(true);
          }}
          onPublishAction={handlePublishAction}
          onDelete={handleDelete}
        />
      </section>

      {modalOpen ? (
        <InstitutionForm
          institution={editing}
          onClose={() => setModalOpen(false)}
          onSaved={(saved) => {
            setInstitutions((prev) => {
              const exists = prev.some((i) => i.id === saved.id);
              return exists ? prev.map((i) => (i.id === saved.id ? saved : i)) : [saved, ...prev];
            });
            setModalOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
