"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdmissionEnquiry, EnquiryStatus, Institution } from "@/lib/university-types";
import { ENQUIRY_STATUS_LABELS } from "@/lib/university-types";
import { AdminButton, PageHeading, SearchField, StatCard } from "@/components/adminuser/admin-ui";
import { EnquiryManagementTable } from "@/components/adminuser/enquiry-management-table";
import styles from "@/components/adminuser/admin.module.css";

export default function AdminAdmissionEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [institutionFilter, setInstitutionFilter] = useState("ALL");
  const [courseFilter, setCourseFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [eqRes, instRes] = await Promise.all([
        fetch("/api/admin/admission-enquiries", { cache: "no-store" }),
        fetch("/api/admin/institutions", { cache: "no-store" }),
      ]);
      if (eqRes.ok) {
        const data = await eqRes.json();
        setEnquiries(data.enquiries || data.results || []);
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
    const cq = courseFilter.trim().toLowerCase();
    return enquiries.filter((eq) => {
      if (institutionFilter !== "ALL" && String(eq.institution) !== institutionFilter) return false;
      if (statusFilter !== "ALL" && eq.status !== statusFilter) return false;
      if (cq) {
        const courseText = `${eq.interested_course_name} ${eq.course_name}`.toLowerCase();
        if (!courseText.includes(cq)) return false;
      }
      if (dateFrom && eq.created_at.slice(0, 10) < dateFrom) return false;
      if (dateTo && eq.created_at.slice(0, 10) > dateTo) return false;
      if (!q) return true;
      return (
        eq.student_name.toLowerCase().includes(q) ||
        eq.phone.toLowerCase().includes(q) ||
        eq.email.toLowerCase().includes(q) ||
        eq.institution_name.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, institutionFilter, courseFilter, statusFilter, dateFrom, dateTo]);

  function handleExportCsv() {
    const params = new URLSearchParams();
    if (institutionFilter !== "ALL") params.set("institution", institutionFilter);
    if (courseFilter.trim()) params.set("course", courseFilter.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);
    window.location.href = `/api/admin/admission-enquiries/export?${params.toString()}`;
  }

  const newCount = enquiries.filter((e) => e.status === "NEW").length;
  const followUpCount = enquiries.filter((e) => e.status === "FOLLOW_UP_REQUIRED").length;
  const convertedCount = enquiries.filter((e) => e.status === "CONVERTED").length;

  return (
    <div className={styles.pageContent}>
      <PageHeading
        eyebrow="STUDENT COUNSELLING"
        title="Admission Enquiries"
        description="Track university-specific enquiries, update counselling status, add internal notes, and export reports to CSV."
        actions={
          <AdminButton variant="secondary" icon="download" onClick={handleExportCsv}>
            Export CSV
          </AdminButton>
        }
      />

      <div className={styles.fourStatsGrid}>
        <StatCard label="Total Enquiries" value={enquiries.length} helper="All university leads" icon="inbox" tone="indigo" />
        <StatCard label="New" value={newCount} helper="Awaiting first contact" icon="bell" tone="amber" />
        <StatCard label="Follow-up Required" value={followUpCount} helper="Needs attention" icon="clock" tone="blue" />
        <StatCard label="Converted" value={convertedCount} helper="Enrolled students" icon="check-circle" tone="green" />
      </div>

      <section className={styles.tablePanel}>
        <div className={styles.tablePanelTop}>
          <div>
            <strong>Student Enquiries</strong>
            <span>Showing {filtered.length} of {enquiries.length} enquiries</span>
          </div>
        </div>

        <div className={styles.filterBar}>
          <SearchField value={search} onChange={setSearch} placeholder="Search student, phone, email..." />
          <div className={styles.filterControl}>
            <select
              value={institutionFilter}
              onChange={(e) => setInstitutionFilter(e.target.value)}
              aria-label="Filter by university"
            >
              <option value="ALL">All Universities</option>
              {institutions.map((inst) => (
                <option key={inst.id} value={String(inst.id)}>
                  {inst.name}
                </option>
              ))}
            </select>
          </div>
          <SearchField value={courseFilter} onChange={setCourseFilter} placeholder="Filter by course..." />
          <div className={styles.filterControl}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses</option>
              {(Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[]).map((key) => (
                <option key={key} value={key}>
                  {ENQUIRY_STATUS_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.dateFilters}>
            <label>
              <span>From</span>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </label>
            <label>
              <span>To</span>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </label>
          </div>
        </div>

        <EnquiryManagementTable
          enquiries={filtered}
          loading={loading}
          onUpdated={(updated) => {
            setEnquiries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
          }}
        />
      </section>
    </div>
  );
}
