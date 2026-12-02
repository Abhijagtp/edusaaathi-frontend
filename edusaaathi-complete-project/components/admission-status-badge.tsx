import type { AdmissionStatus } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";

export function AdmissionStatusBadge({ status }: { status: AdmissionStatus }) {
  const toneClass =
    status === "OPEN"
      ? "adm-badge--open"
      : status === "CLOSING_SOON"
      ? "adm-badge--closing"
      : "adm-badge--closed";

  return (
    <span className={`adm-badge ${toneClass}`}>
      <span className="adm-badge__dot" aria-hidden="true" />
      {ADMISSION_STATUS_LABELS[status] || status}
    </span>
  );
}
