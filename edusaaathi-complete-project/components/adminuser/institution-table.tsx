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
    return <div className={styles.emptyState}>Loading institutions...</div>;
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
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Institution</th>
            <th>Type & Location</th>
            <th>Courses</th>
            <th>Admissions</th>
            <th>Status</th>
            <th>Priority</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {institutions.map((inst) => {
            const logoUrl = resolveMediaUrl(inst.logo);
            return (
              <tr key={inst.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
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
                        <img src={logoUrl} alt={inst.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                      ) : (
                        <AdminIcon name="building" size={18} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "#0f172a", display: "flex", alignItems: "center", gap: 6 }}>
                        <span>{inst.name}</span>
                        {inst.is_featured ? <Badge>Featured</Badge> : null}
                      </div>
                      <small style={{ color: "#64748b" }}>/{inst.slug}</small>
                    </div>
                  </div>
                </td>
                <td>
                  <div>{INSTITUTION_TYPE_LABELS[inst.institution_type] || inst.institution_type}</div>
                  <small style={{ color: "#64748b" }}>
                    {[inst.city, inst.state].filter(Boolean).join(", ") || inst.country}
                  </small>
                </td>
                <td>
                  <Link
                    href={`/adminuser/universities/${inst.id}`}
                    style={{ color: "#4f46e5", fontWeight: 600, textDecoration: "underline" }}
                  >
                    {inst.course_count ?? 0} courses
                  </Link>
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
                <td>{inst.display_priority}</td>
                <td>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, flexWrap: "wrap" }}>
                    <Link href={`/adminuser/universities/${inst.id}`}>
                      <AdminButton variant="secondary" icon="file-text">
                        Courses
                      </AdminButton>
                    </Link>
                    <IconButton label="Edit institution" icon="edit" onClick={() => onEdit(inst)} />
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
