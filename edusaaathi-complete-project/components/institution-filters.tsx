"use client";

export type InstitutionFilterState = {
  institutionType: string;
  state: string;
  course: string;
  admissionStatus: string;
  category: string;
};

type Props = {
  filters: InstitutionFilterState;
  onChange: (next: InstitutionFilterState) => void;
  availableStates: string[];
  availableCourses: string[];
  onReset: () => void;
};

export function InstitutionFilters({
  filters,
  onChange,
  availableStates,
  availableCourses,
  onReset,
}: Props) {
  const hasActiveFilters =
    filters.institutionType !== "ALL" ||
    filters.state !== "ALL" ||
    filters.course !== "ALL" ||
    filters.admissionStatus !== "ALL" ||
    filters.category !== "ALL";

  return (
    <div className="inst-filters" role="region" aria-label="Filter institutions">
      <div className="inst-filters__quick">
        <button
          type="button"
          className={`inst-filter-pill ${filters.admissionStatus === "OPEN" ? "inst-filter-pill--active" : ""}`}
          onClick={() =>
            onChange({
              ...filters,
              admissionStatus: filters.admissionStatus === "OPEN" ? "ALL" : "OPEN",
            })
          }
        >
          Admissions Open Only
        </button>
        {hasActiveFilters ? (
          <button type="button" className="inst-filter-reset" onClick={onReset}>
            Reset all filters
          </button>
        ) : null}
      </div>

      <div className="inst-filters__grid">
        <label className="inst-filter-field">
          <span>Institution Type</span>
          <select
            value={filters.institutionType}
            onChange={(e) => onChange({ ...filters, institutionType: e.target.value })}
          >
            <option value="ALL">All Types</option>
            <option value="UNIVERSITY">University</option>
            <option value="COLLEGE">College</option>
            <option value="INSTITUTE">Institute</option>
          </select>
        </label>

        <label className="inst-filter-field">
          <span>Location / State</span>
          <select
            value={filters.state}
            onChange={(e) => onChange({ ...filters, state: e.target.value })}
          >
            <option value="ALL">All States</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </label>

        <label className="inst-filter-field">
          <span>Course</span>
          <select
            value={filters.course}
            onChange={(e) => onChange({ ...filters, course: e.target.value })}
          >
            <option value="ALL">All Courses</option>
            {availableCourses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="inst-filter-field">
          <span>Admission Status</span>
          <select
            value={filters.admissionStatus}
            onChange={(e) => onChange({ ...filters, admissionStatus: e.target.value })}
          >
            <option value="ALL">Any Status</option>
            <option value="OPEN">Admissions Open</option>
            <option value="CLOSING_SOON">Closing Soon</option>
            <option value="CLOSED">Admissions Closed</option>
          </select>
        </label>

        <label className="inst-filter-field">
          <span>Category</span>
          <select
            value={filters.category}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
          >
            <option value="ALL">All Categories</option>
            <option value="PRIVATE">Private</option>
            <option value="PUBLIC">Public / Government</option>
            <option value="DEEMED">Deemed University</option>
            <option value="AUTONOMOUS">Autonomous</option>
            <option value="OTHER">Other</option>
          </select>
        </label>
      </div>
    </div>
  );
}
