"use client";

import { useState } from "react";
import type { AdmissionEnquiry, EnquiryStatus } from "@/lib/university-types";
import { ENQUIRY_STATUS_LABELS } from "@/lib/university-types";
import { AdminButton, EmptyState, IconButton, Modal, TextAreaField } from "./admin-ui";
import styles from "./admin.module.css";

type Props = {
  enquiries: AdmissionEnquiry[];
  loading?: boolean;
  onUpdated: (updated: AdmissionEnquiry) => void;
};

export function EnquiryManagementTable({ enquiries, loading, onUpdated }: Props) {
  const [selected, setSelected] = useState<AdmissionEnquiry | null>(null);
  const [statusVal, setStatusVal] = useState<EnquiryStatus>("NEW");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  function openDetail(eq: AdmissionEnquiry) {
    setSelected(eq);
    setStatusVal(eq.status);
    setNotes(eq.internal_notes || "");
  }

  async function saveChanges() {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/admission-enquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: statusVal, internal_notes: notes }),
      });
      if (res.ok) {
        const updated = (await res.json()) as AdmissionEnquiry;
        onUpdated(updated);
        setSelected(null);
      }
    } finally {
      setSaving(false);
    }
  }

  async function quickStatusChange(eq: AdmissionEnquiry, nextStatus: EnquiryStatus) {
    const res = await fetch(`/api/admin/admission-enquiries/${eq.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const updated = (await res.json()) as AdmissionEnquiry;
      onUpdated(updated);
    }
  }

  if (loading) return <div className={styles.tableLoading}>Loading admission enquiries…</div>;

  if (!enquiries.length) {
    return (
      <EmptyState
        icon="inbox"
        title="No admission enquiries match your filters"
        description="Student enquiries submitted from university profile pages will appear here."
      />
    );
  }

  return (
    <>
      <div className={styles.tableViewport}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Institution &amp; Course</th>
              <th>Campaign</th>
              <th>Date &amp; Source</th>
              <th>Status</th>
              <th className={styles.actionsColumn}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((eq) => (
              <tr key={eq.id}>
                <td>
                  <div className={styles.studentName}>{eq.student_name}</div>
                  <small className={styles.mutedCell}>
                    {eq.phone} {eq.email ? `• ${eq.email}` : ""}
                  </small>
                </td>
                <td>
                  <div className={styles.courseCell}>{eq.institution_name}</div>
                  <small className={styles.mutedCell}>
                    {eq.interested_course_name || eq.course_name || "General Enquiry"}
                  </small>
                </td>
                <td className={styles.mutedCell}>{eq.campaign_title || "—"}</td>
                <td>
                  <div className={styles.dateCell}>{new Date(eq.created_at).toLocaleDateString("en-IN")}</div>
                  <small className={styles.mutedCell}>{eq.enquiry_source}</small>
                </td>
                <td>
                  <div className={styles.filterControl}>
                    <select
                      value={eq.status}
                      aria-label={`Status for ${eq.student_name}`}
                      onChange={(e) => quickStatusChange(eq, e.target.value as EnquiryStatus)}
                    >
                      {(Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[]).map((key) => (
                        <option key={key} value={key}>
                          {ENQUIRY_STATUS_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td>
                  <div className={styles.rowActions}>
                    <IconButton label="View & add notes" icon="note" onClick={() => openDetail(eq)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected ? (
        <Modal
          title={`Enquiry from ${selected.student_name}`}
          description={`${selected.institution_name} • ${selected.interested_course_name || selected.course_name || "General"}`}
          onClose={() => setSelected(null)}
          footer={
            <>
              <AdminButton onClick={() => setSelected(null)}>Cancel</AdminButton>
              <AdminButton variant="primary" icon="save" onClick={saveChanges} disabled={saving}>
                {saving ? "Saving…" : "Save Notes & Status"}
              </AdminButton>
            </>
          }
        >
          <div className={styles.formStack}>
            <div className={styles.detailInfoGrid}>
              <div className={styles.detailInfoItem}>
                <span>Phone</span>
                <strong>{selected.phone}</strong>
              </div>
              <div className={styles.detailInfoItem}>
                <span>Email</span>
                <strong>{selected.email || "—"}</strong>
              </div>
              <div className={styles.detailInfoItem}>
                <span>Source</span>
                <strong>{selected.enquiry_source}</strong>
              </div>
              <div className={styles.detailInfoItem}>
                <span>Campaign</span>
                <strong>{selected.campaign_title || "—"}</strong>
              </div>
            </div>
            {selected.message ? (
              <div className={styles.noteCard}>
                <div>
                  <p>{selected.message}</p>
                  <small>Student Message</small>
                </div>
              </div>
            ) : null}
            <label className={styles.field}>
              <span>Enquiry Status</span>
              <select value={statusVal} onChange={(e) => setStatusVal(e.target.value as EnquiryStatus)}>
                {(Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {ENQUIRY_STATUS_LABELS[key]}
                  </option>
                ))}
              </select>
            </label>
            <TextAreaField
              label="Internal Counsellor Notes"
              name="internal_notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Add follow-up notes, call summary, or counselling details..."
            />
          </div>
        </Modal>
      ) : null}
    </>
  );
}
