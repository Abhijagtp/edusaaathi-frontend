import type { Institution } from "@/lib/university-types";
import { UniversitySectionHeader } from "@/components/universities/university-section-header";
import { UniversityCarousel } from "@/components/universities/university-carousel";

type UniversitiesSectionProps = {
  institutions: Institution[];
  /** True while placeholder partner data is being shown (see lib/demo-university-data.ts). */
  demo?: boolean;
};

/**
 * Homepage "Universities & Colleges" discovery section, placed between the hero
 * and the Courses section. Renders nothing when no published institutions exist.
 */
export function UniversitiesSection({ institutions, demo = false }: UniversitiesSectionProps) {
  if (!institutions.length) return null;

  return (
    <section id="universities" className="universities-section section-pad" aria-labelledby="universities-title">
      <div className="page-wrap">
        <UniversitySectionHeader demo={demo} />
        <UniversityCarousel institutions={institutions} />
      </div>
    </section>
  );
}
