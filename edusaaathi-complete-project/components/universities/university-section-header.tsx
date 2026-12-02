import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

type UniversitySectionHeaderProps = {
  /** Adds a discreet note when placeholder partner data is being shown. */
  demo?: boolean;
};

export function UniversitySectionHeader({ demo = false }: UniversitySectionHeaderProps) {
  return (
    <div className="section-heading section-heading--split universities-section__heading" data-reveal>
      <div>
        <p className="eyebrow">
          <span className="eyebrow__dot" /> OUR UNIVERSITY PARTNERS
        </p>
        <h2 id="universities-title">
          Explore Universities
          <br />
          <em>&amp; Colleges</em>
        </h2>
      </div>
      <div className="section-heading__aside">
        <p>
          Discover universities and colleges associated with EduSaathi and explore the educational
          opportunities they offer.
        </p>
        {demo ? (
          <span className="small-note">Sample partner profiles are shown while live partner data is unavailable.</span>
        ) : null}
        <Link href="/universities" className="text-link universities-section__all">
          View All Universities <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}
