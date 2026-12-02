"use client";

import { useMemo, useState } from "react";
import type { Institution } from "@/lib/university-types";
import { InstitutionSearch } from "@/components/institution-search";
import { InstitutionFilters, type InstitutionFilterState } from "@/components/institution-filters";
import { InstitutionGrid } from "@/components/institution-grid";

const initialFilters: InstitutionFilterState = {
  institutionType: "ALL",
  state: "ALL",
  course: "ALL",
  admissionStatus: "ALL",
  category: "ALL",
};

export function UniversitiesDirectoryClient({ initialInstitutions }: { initialInstitutions: Institution[] }) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<InstitutionFilterState>(initialFilters);

  const availableStates = useMemo(() => {
    const set = new Set<string>();
    initialInstitutions.forEach((inst) => {
      if (inst.state?.trim()) set.add(inst.state.trim());
    });
    return Array.from(set).sort();
  }, [initialInstitutions]);

  const availableCourses = useMemo(() => {
    const set = new Set<string>();
    initialInstitutions.forEach((inst) => {
      (inst.featured_courses || []).forEach((c) => {
        if (c?.trim()) set.add(c.trim());
      });
    });
    return Array.from(set).sort();
  }, [initialInstitutions]);

  const featuredInstitutions = useMemo(
    () => initialInstitutions.filter((inst) => inst.is_featured),
    [initialInstitutions]
  );

  const filteredInstitutions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialInstitutions.filter((inst) => {
      if (filters.institutionType !== "ALL" && inst.institution_type !== filters.institutionType) return false;
      if (filters.category !== "ALL" && inst.category !== filters.category) return false;
      if (filters.state !== "ALL" && inst.state.toLowerCase() !== filters.state.toLowerCase()) return false;
      if (filters.admissionStatus !== "ALL" && inst.admission_status !== filters.admissionStatus) return false;
      if (filters.course !== "ALL") {
        const hasCourse = (inst.featured_courses || []).some(
          (c) => c.toLowerCase().includes(filters.course.toLowerCase())
        );
        if (!hasCourse) return false;
      }
      if (!q) return true;
      return (
        inst.name.toLowerCase().includes(q) ||
        inst.city.toLowerCase().includes(q) ||
        inst.state.toLowerCase().includes(q) ||
        inst.short_description.toLowerCase().includes(q) ||
        (inst.featured_courses || []).some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [initialInstitutions, search, filters]);

  const isFiltering =
    Boolean(search.trim()) ||
    Object.values(filters).some((val) => val !== "ALL");

  return (
    <>
      {!isFiltering && featuredInstitutions.length > 0 ? (
        <section className="inst-featured-section" aria-labelledby="featured-inst-title">
          <div className="page-wrap">
            <div className="section-heading">
              <p className="eyebrow">
                <span className="eyebrow__dot" /> FEATURED PARTNERS
              </p>
              <h2 id="featured-inst-title">
                Featured <em>Institutions</em>
              </h2>
            </div>
            <InstitutionGrid institutions={featuredInstitutions} />
          </div>
        </section>
      ) : null}

      <section className="inst-all-section section-pad" aria-labelledby="all-inst-title">
        <div className="page-wrap">
          <div className="inst-directory-toolbar">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__dot" /> ASSOCIATED INSTITUTIONS
              </p>
              <h2 id="all-inst-title">
                All Universities &amp; <em>Colleges</em>
              </h2>
            </div>
            <InstitutionSearch value={search} onChange={setSearch} />
          </div>

          <InstitutionFilters
            filters={filters}
            onChange={setFilters}
            availableStates={availableStates}
            availableCourses={availableCourses}
            onReset={() => {
              setSearch("");
              setFilters(initialFilters);
            }}
          />

          <p className="inst-result-count">
            Showing <strong>{filteredInstitutions.length}</strong>{" "}
            {filteredInstitutions.length === 1 ? "institution" : "institutions"}
          </p>

          <InstitutionGrid institutions={filteredInstitutions} />
        </div>
      </section>
    </>
  );
}
