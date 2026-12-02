"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdmissionCampaign, Institution } from "@/lib/university-types";
import { AdminButton, PageHeading, Panel, SearchField, StatCard } from "@/components/adminuser/admin-ui";
import { CampaignTable } from "@/components/adminuser/campaign-table";
import { CampaignForm } from "@/components/adminuser/campaign-form";
import styles from "@/components/adminuser/admin.module.css";

export default function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState<AdmissionCampaign[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdmissionCampaign | undefined>();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [campRes, instRes] = await Promise.all([
        fetch("/api/admin/admission-campaigns", { cache: "no-store" }),
        fetch("/api/admin/institutions", { cache: "no-store" }),
      ]);
      if (campRes.ok) {
        const data = await campRes.json();
        setCampaigns(data.campaigns || data.results || []);
      }
      if (instRes.ok) {
        const data = await instRes.json();
        setInstitutions(data.institutions || data.results || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (statusFilter !== "ALL" && c.publication_status !== statusFilter) return false;
      if (!q) return true;
      const instName =
        typeof c.institution === "object"
          ? c.institution.name
          : c.institution_details?.name || "";
      return (
        c.title.toLowerCase().includes(q) ||
        instName.toLowerCase().includes(q) ||
        c.academic_year.toLowerCase().includes(q)
      );
    });
  }, [campaigns, search, statusFilter]);

  async function handleTogglePublish(camp: AdmissionCampaign) {
    const nextStatus = camp.publication_status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    const res = await fetch(`/api/admin/admission-campaigns/${camp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publication_status: nextStatus }),
    });
    if (res.ok) {
      const updated = (await res.json()) as AdmissionCampaign;
      setCampaigns((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    }
  }

  async function handleToggleHomepage(camp: AdmissionCampaign) {
    const res = await fetch(`/api/admin/admission-campaigns/${camp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ show_on_homepage: !camp.show_on_homepage }),
    });
    if (res.ok) {
      const updated = (await res.json()) as AdmissionCampaign;
      setCampaigns((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    }
  }

  async function handleDelete(camp: AdmissionCampaign) {
    if (!window.confirm(`Delete campaign "${camp.title}"?`)) return;
    const res = await fetch(`/api/admin/admission-campaigns/${camp.id}`, { method: "DELETE" });
    if (res.ok) {
      setCampaigns((prev) => prev.filter((c) => c.id !== camp.id));
    }
  }

  const activeCount = campaigns.filter((c) => c.publication_status === "PUBLISHED").length;
  const homepageCount = campaigns.filter((c) => c.show_on_homepage && c.publication_status === "PUBLISHED").length;
  const expiredCount = campaigns.filter((c) => c.publication_status === "EXPIRED").length;

  return (
    <div className={styles.pageStack}>
      <PageHeading
        eyebrow="PROMOTIONS & BANNERS"
        title="Admission Campaigns"
        description="Create admission promotions, schedule start/end dates, preview desktop & mobile banners, and control homepage visibility."
        actions={
          <AdminButton
            variant="primary"
            icon="plus"
            onClick={() => {
              setEditing(undefined);
              setModalOpen(true);
            }}
          >
            Create Campaign
          </AdminButton>
        }
      />

      <div className={styles.statGrid}>
        <StatCard label="Total Campaigns" value={campaigns.length} icon="sparkle" tone="indigo" />
        <StatCard label="Published" value={activeCount} icon="check-circle" tone="green" />
        <StatCard label="On Homepage" value={homepageCount} icon="globe" tone="amber" />
        <StatCard label="Expired" value={expiredCount} icon="clock" tone="rose" />
      </div>

      <Panel>
        <div className={styles.filterBar} style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <SearchField value={search} onChange={setSearch} placeholder="Search campaigns or institutions..." />
          <select
            className={styles.select}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter campaigns by status"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>

        <CampaignTable
          campaigns={filtered}
          loading={loading}
          onEdit={(camp) => {
            setEditing(camp);
            setModalOpen(true);
          }}
          onTogglePublish={handleTogglePublish}
          onToggleHomepage={handleToggleHomepage}
          onDelete={handleDelete}
        />
      </Panel>

      {modalOpen ? (
        <CampaignForm
          campaign={editing}
          institutions={institutions}
          onClose={() => setModalOpen(false)}
          onSaved={(saved) => {
            setCampaigns((prev) => {
              const exists = prev.some((c) => c.id === saved.id);
              return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [saved, ...prev];
            });
            setModalOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
