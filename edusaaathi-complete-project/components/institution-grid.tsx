import type { Institution } from "@/lib/university-types";
import { InstitutionCard } from "@/components/institution-card";

type Props = {
  institutions: Institution[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
};

export function InstitutionGrid({
  institutions,
  loading = false,
  emptyTitle = "No institutions match your criteria",
  emptyDescription = "Try clearing a filter or searching with another university name, course, or state.",
}: Props) {
  if (loading) {
    return (
      <div className="inst-grid" aria-busy="true" aria-label="Loading institutions">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div key={idx} className="inst-card-skeleton">
            <div className="inst-card-skeleton__cover" />
            <div className="inst-card-skeleton__line inst-card-skeleton__line--short" />
            <div className="inst-card-skeleton__line" />
            <div className="inst-card-skeleton__line inst-card-skeleton__line--mid" />
          </div>
        ))}
      </div>
    );
  }

  if (!institutions.length) {
    return (
      <div className="inst-empty">
        <h3>{emptyTitle}</h3>
        <p>{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="inst-grid">
      {institutions.map((inst) => (
        <InstitutionCard key={inst.id} institution={inst} />
      ))}
    </div>
  );
}
