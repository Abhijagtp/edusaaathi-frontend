import type { Metadata } from "next";
import { getPublicInstitutions } from "@/lib/university-api";
import { UniversitiesDirectoryClient } from "@/components/universities-directory-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Universities & Colleges | Edusaaathi",
  description:
    "Discover institutions associated with EduSaathi and find the right place to continue your education.",
  alternates: { canonical: "/universities" },
};

export default async function UniversitiesPage() {
  const institutions = await getPublicInstitutions();

  return (
    <main id="main-content">
      <section className="page-intro">
        <div className="page-wrap">
          <p className="eyebrow">
            <span className="eyebrow__dot" /> UNIVERSITY DIRECTORY
          </p>
          <h1>
            Explore Universities &amp; <em>Colleges</em>
          </h1>
          <p className="page-intro__lead">
            Discover institutions associated with EduSaathi and find the right place to continue your education.
          </p>
        </div>
      </section>

      <UniversitiesDirectoryClient initialInstitutions={institutions} />
    </main>
  );
}
