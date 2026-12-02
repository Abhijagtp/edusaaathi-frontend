"use client";

import type { AdmissionCampaign } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";
import { AdminButton, Badge, EmptyState, IconButton } from "./admin-ui";
import styles from "./admin.module.css";

type Props = {
  campaigns: AdmissionCampaign[];
  loading?: boolean;
  onEdit: (campaign: AdmissionCampaign) => void;
  onTogglePublish: (campaign: AdmissionCampaign) => void;
  onToggleHomepage: (campaign: AdmissionCampaign) => void;
  onDelete: (campaign: AdmissionCampaign) => void;
};

export function CampaignTable({
  campaigns,
  loading,
  onEdit,
  onTogglePublish,
  onToggleHomepage,
  onDelete,
}: Props) {
  if (loading) return <div className={styles.emptyState}>Loading campaigns...</div>;

  if (!campaigns.length) {
    return (
      <EmptyState
        icon="sparkle"
        title="No admission campaigns yet"
        description="Create an admission campaign to promote open admissions and feature partner institutions on the homepage."
      />
    );
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Campaign & Institution</th>
            <th>Academic Year</th>
            <th>Schedule</th>
            <th>Admissions</th>
            <th>Homepage</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {campaigns.map((camp) => {
            const inst =
              typeof camp.institution === "object"
                ? camp.institution
                : camp.institution_details;
            return (
              <tr key={camp.id}>
                <td>
                  <div style={{ fontWeight: 700, color: "#0f172a" }}>{camp.title}</div>
                  <small style={{ color: "#64748b" }}>{inst?.name || `Institution #${camp.institution}`}</small>
                </td>
                <td>{camp.academic_year}</td>
                <td>
                  <div style={{ fontSize: 12 }}>
                    {camp.campaign_start_date || "Immediate"} → {camp.campaign_end_date || "No end date"}
                  </div>
                  {camp.application_deadline ? (
                    <small style={{ color: "#64748b" }}>Deadline: {camp.application_deadline}</small>
                  ) : null}
                </td>
                <td>
                  <Badge dot>{ADMISSION_STATUS_LABELS[camp.admission_status] || camp.admission_status}</Badge>
                </td>
                <td>
                  <AdminButton
                    variant={camp.show_on_homepage ? "primary" : "secondary"}
                    onClick={() => onToggleHomepage(camp)}
                  >
                    {camp.show_on_homepage ? `On Homepage (#${camp.display_priority})` : "Hidden"}
                  </AdminButton>
                </td>
                <td>
                  <Badge dot>
                    {camp.publication_status === "PUBLISHED"
                      ? "Published"
                      : camp.publication_status === "EXPIRED"
                      ? "Inactive"
                      : "Draft"}
                  </Badge>
                </td>
                <td>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                    <IconButton label="Edit campaign" icon="edit" onClick={() => onEdit(camp)} />
                    <IconButton
                      label={camp.publication_status === "PUBLISHED" ? "Unpublish" : "Publish"}
                      icon={camp.publication_status === "PUBLISHED" ? "eye" : "check-circle"}
                      onClick={() => onTogglePublish(camp)}
                    />
                    <IconButton label="Delete campaign" icon="trash" onClick={() => onDelete(camp)} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
