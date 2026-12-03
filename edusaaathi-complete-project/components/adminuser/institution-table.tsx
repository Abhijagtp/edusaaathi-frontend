"use client";

import Link from "next/link";
import type { Institution } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS, INSTITUTION_TYPE_LABELS } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { AdminButton, Badge, EmptyState, IconButton } from "./admin-ui";
import { AdminIcon } from "./admin-icon";
import styles from "./admin.module.css";

type Props = {
  institutions: Institution[];
  loading?: boolean;
  onEdit: (institution: Institution) => void;
  onPublishAction: (institution: Institution, action: "publish" | "unpublish" | "archive") => void;
  onDelete: (institution: Institution) => void;
};

export function InstitutionTable({ institutions, loading, onEdit, onPublishAction, onDelete }: Props) {
  if (loading) {
    return <div className={styles.tableLoading}>Loading institutions…</div>;
  }

  if (!institutions.length) {
    return (
      <EmptyState
        icon="building"
        title="No institutions found"
        description="Add an associated university, college, or institute to start showcasing it on EduSaathi."
      />
    );
  }

  return (
    <div className={styles.tableViewport}>
      <table className={styles.dataTable}>
        <thead>
          <tr>
            <th>Institution</th>
            <th>Type &amp; Location</th>
            <th>Courses</th>
            <th>Admissions</th>
            <th>Status</th>
            <th>Priority</th>
            <th className={styles.actionsColumn}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {institutions.map((inst) => {
            const logoUrl = resolveMediaUrl(inst.logo);
            return (
              <tr key={inst.id}>
                <td>
                  <div className={styles.studentCell}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        border: "1px solid #e2e8f0",
                        background: "#fff",
                        display: "grid",
                        placeItems: "center",
                        overflow: "hidden",
                        flexShrink: 0,
                      }}
                    >
                      {logoUrl ? (
                        <img src={logoUrl} alt={inst.name} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 3 }} />
                      ) : (
                        <AdminIcon name="building" size={18} />
                      )}
                    </div>
                    <span>
                      <span className={styles.studentName}>{inst.name}</span>
                      <small>/{inst.slug}{inst.is_featured ? " • Featured" : ""}</small>
                    </span>
                  </div>
                </td>
                <td>
                  <div className={styles.courseCell}>
                    {INSTITUTION_TYPE_LABELS[inst.institution_type] || inst.institution_type}
                  </div>
                  <div className={styles.mutedCell}>
                    {[inst.city, inst.state].filter(Boolean).join(", ") || inst.country}
                  </div>
                </td>
                <td>
                  <span className={styles.courseCell}>
                    {inst.course_count ?? 0} selected
                  </span>
                </td>
                <td>
                  <Badge dot>{ADMISSION_STATUS_LABELS[inst.admission_status] || inst.admission_status}</Badge>
                </td>
                <td>
                  <Badge dot>
                    {inst.publication_status === "PUBLISHED"
                      ? "Published"
                      : inst.publication_status === "ARCHIVED"
                      ? "Inactive"
                      : "Draft"}
                  </Badge>
                </td>
                <td className={styles.dateCell}>{inst.display_priority}</td>
                <td>
                  <div className={styles.rowActions}>
                    <IconButton label="Edit institution & courses" icon="edit" onClick={() => onEdit(inst)} />
                    {inst.publication_status !== "PUBLISHED" ? (
                      <IconButton
                        label="Publish"
                        icon="check-circle"
                        onClick={() => onPublishAction(inst, "publish")}
                      />
                    ) : (
                      <IconButton
                        label="Unpublish to Draft"
                        icon="eye"
                        onClick={() => onPublishAction(inst, "unpublish")}
                      />
                    )}
                    {inst.publication_status !== "ARCHIVED" ? (
                      <IconButton
                        label="Archive"
                        icon="lock"
                        onClick={() => onPublishAction(inst, "archive")}
                      />
                    ) : null}
                    <IconButton label="Delete institution" icon="trash" onClick={() => onDelete(inst)} />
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
