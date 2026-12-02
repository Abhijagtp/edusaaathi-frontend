"use client";

export function InstitutionSearch({
  value,
  onChange,
  placeholder = "Search by university, college, city, or course...",
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="inst-search">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search universities and colleges"
        className="inst-search__input"
      />
      {value ? (
        <button
          type="button"
          className="inst-search__clear"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          ×
        </button>
      ) : null}
    </div>
  );
}
