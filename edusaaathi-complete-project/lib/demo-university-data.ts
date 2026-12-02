/**
 * TEMPORARY FRONTEND DEMO DATA — NOT REAL INSTITUTIONS.
 *
 * This module exists only so the homepage ticker, the mobile floating
 * advertisement and the Universities section can be previewed before the
 * Django backend is reachable (local development, design review, Netlify
 * demos). It is consumed exclusively through `lib/university-api.ts`, which
 * prefers the live backend and falls back to this file. The names are
 * deliberately generic placeholders and every programme, date and admission
 * status below is illustrative — nothing here is a genuine claim about a real
 * institution. Delete this file once the backend is the only data source.
 *
 * Opt in explicitly with `NEXT_PUBLIC_UNIVERSITY_DATA_SOURCE=demo` (or force
 * the backend with `=backend`). See README → "University & admissions content".
 */
import type { AdmissionCampaign, Institution, InstitutionSummary } from "@/lib/university-types";

const DAY_MS = 86_400_000;

/** Demo dates are relative to "now" so the preview never shows a stale deadline. */
function isoDateInDays(days: number): string {
  return new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10);
}

/** Academic year that contains the current month (e.g. "2026–27"). */
function currentAcademicYear(): string {
  const now = new Date();
  const startYear = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1;
  return `${startYear}–${String(startYear + 1).slice(-2)}`;
}

const ACADEMIC_YEAR = currentAcademicYear();

function summary(institution: Institution): InstitutionSummary {
  return {
    id: institution.id,
    name: institution.name,
    slug: institution.slug,
    institution_type: institution.institution_type,
    category: institution.category,
    logo: institution.logo,
    cover_image: institution.cover_image,
    city: institution.city,
    state: institution.state,
    country: institution.country,
    admission_status: institution.admission_status,
    is_featured: institution.is_featured,
  };
}

export const DEMO_INSTITUTIONS: Institution[] = [
  {
    id: 9001,
    name: "ABC University",
    slug: "abc-university",
    institution_type: "UNIVERSITY",
    category: "PRIVATE",
    logo: "/images/demo/logo-abc.svg",
    cover_image: "/images/campus-heritage.webp",
    short_description:
      "Preview profile for a multi-faculty university offering management, computing and commerce programmes.",
    country: "India",
    establishment_year: null,
    state: "Maharashtra",
    city: "Pune",
    admission_status: "OPEN",
    current_academic_year: ACADEMIC_YEAR,
    application_deadline: isoDateInDays(45),
    is_featured: true,
    display_priority: 10,
    featured_courses: ["MBA", "BBA", "BCA", "MCA"],
  },
  {
    id: 9002,
    name: "XYZ University",
    slug: "xyz-university",
    institution_type: "UNIVERSITY",
    category: "DEEMED",
    logo: "/images/demo/logo-xyz.svg",
    cover_image: "/images/campus-engineering.webp",
    short_description:
      "Preview profile for a technology-focused university with engineering, computing and management schools.",
    country: "India",
    establishment_year: null,
    state: "Karnataka",
    city: "Bengaluru",
    admission_status: "OPEN",
    current_academic_year: ACADEMIC_YEAR,
    application_deadline: null,
    is_featured: true,
    display_priority: 20,
    featured_courses: ["B.Tech", "M.Tech", "MCA", "MBA"],
  },
  {
    id: 9003,
    name: "PQR College",
    slug: "pqr-college",
    institution_type: "COLLEGE",
    category: "PRIVATE",
    logo: "/images/demo/logo-pqr.svg",
    cover_image: "/images/campus-quad.webp",
    short_description:
      "Preview profile for an undergraduate and postgraduate college centred on computer applications and business studies.",
    country: "India",
    establishment_year: null,
    state: "Rajasthan",
    city: "Jaipur",
    admission_status: "CLOSING_SOON",
    current_academic_year: ACADEMIC_YEAR,
    application_deadline: isoDateInDays(18),
    is_featured: true,
    display_priority: 30,
    featured_courses: ["BCA", "MCA", "BBA", "B.Com"],
  },
  {
    id: 9004,
    name: "LMN Institute of Management",
    slug: "lmn-institute-of-management",
    institution_type: "INSTITUTE",
    category: "PRIVATE",
    logo: "/images/demo/logo-lmn.svg",
    cover_image: "/images/campus-library.webp",
    short_description:
      "Preview profile for a management institute offering MBA, BBA and postgraduate diploma programmes.",
    country: "India",
    establishment_year: null,
    state: "Maharashtra",
    city: "Mumbai",
    admission_status: "OPEN",
    current_academic_year: ACADEMIC_YEAR,
    application_deadline: isoDateInDays(60),
    is_featured: true,
    display_priority: 40,
    featured_courses: ["MBA", "BBA", "PGDM"],
  },
  {
    id: 9005,
    name: "DEF College of Computing",
    slug: "def-college-of-computing",
    institution_type: "COLLEGE",
    category: "AUTONOMOUS",
    logo: "/images/demo/logo-def.svg",
    cover_image: "/images/campus-dusk.webp",
    short_description: "Preview profile for an autonomous college focused on computing and information technology programmes.",
    country: "India",
    establishment_year: null,
    state: "Telangana",
    city: "Hyderabad",
    admission_status: "OPEN",
    current_academic_year: ACADEMIC_YEAR,
    application_deadline: null,
    is_featured: false,
    display_priority: 50,
    featured_courses: ["BCA", "MCA", "B.Sc"],
  },
  {
    id: 9006,
    name: "GHI Global University",
    slug: "ghi-global-university",
    institution_type: "UNIVERSITY",
    category: "PRIVATE",
    logo: "/images/demo/logo-ghi.svg",
    cover_image: "/images/campus-courtyard.webp",
    short_description: "Preview profile for a private university with business, commerce and technology faculties.",
    country: "India",
    establishment_year: null,
    state: "Delhi",
    city: "New Delhi",
    admission_status: "OPEN",
    current_academic_year: ACADEMIC_YEAR,
    application_deadline: isoDateInDays(30),
    is_featured: false,
    display_priority: 60,
    featured_courses: ["BBA", "MBA", "B.Com", "BCA"],
  },
];

function demoInstitution(slug: string): Institution {
  return DEMO_INSTITUTIONS.find((item) => item.slug === slug) ?? DEMO_INSTITUTIONS[0];
}

export const DEMO_ADMISSION_CAMPAIGNS: AdmissionCampaign[] = [
  {
    id: 9101,
    title: "MBA & BBA Admissions Open",
    institution: summary(demoInstitution("abc-university")),
    academic_year: ACADEMIC_YEAR,
    description: "Explore management and computing programmes and the admission opportunities available this year.",
    banner_image: "/images/campus-heritage.webp",
    mobile_banner_image: "/images/campus-heritage-sm.webp",
    featured_courses: ["MBA", "BBA", "BCA", "MCA"],
    application_open_date: isoDateInDays(-30),
    application_deadline: isoDateInDays(45),
    campaign_start_date: isoDateInDays(-30),
    campaign_end_date: isoDateInDays(45),
    cta_label: "Explore University",
    cta_destination: "",
    show_on_homepage: true,
    is_featured: true,
    display_priority: 10,
    publication_status: "PUBLISHED",
    admission_status: "OPEN",
    is_currently_valid: true,
  },
  {
    id: 9102,
    title: "Engineering Admissions Open",
    institution: summary(demoInstitution("xyz-university")),
    academic_year: ACADEMIC_YEAR,
    description: "Undergraduate and postgraduate engineering programmes are now accepting applications.",
    banner_image: "/images/campus-engineering.webp",
    mobile_banner_image: "/images/campus-engineering-sm.webp",
    featured_courses: ["B.Tech", "M.Tech", "MCA"],
    application_open_date: isoDateInDays(-14),
    application_deadline: null,
    campaign_start_date: isoDateInDays(-14),
    campaign_end_date: null,
    cta_label: "Explore University",
    cta_destination: "",
    show_on_homepage: true,
    is_featured: true,
    display_priority: 20,
    publication_status: "PUBLISHED",
    admission_status: "OPEN",
    is_currently_valid: true,
  },
  {
    id: 9103,
    title: "BCA & MCA Admissions Open",
    institution: summary(demoInstitution("pqr-college")),
    academic_year: ACADEMIC_YEAR,
    description: "Applications for computer applications programmes are closing soon.",
    banner_image: "/images/campus-quad.webp",
    mobile_banner_image: "/images/campus-quad-sm.webp",
    featured_courses: ["BCA", "MCA", "BBA"],
    application_open_date: isoDateInDays(-40),
    application_deadline: isoDateInDays(18),
    campaign_start_date: isoDateInDays(-40),
    campaign_end_date: isoDateInDays(18),
    cta_label: "Explore University",
    cta_destination: "",
    show_on_homepage: true,
    is_featured: true,
    display_priority: 30,
    publication_status: "PUBLISHED",
    admission_status: "CLOSING_SOON",
    is_currently_valid: true,
  },
];

/** Demo equivalent of `/api/institutions/{slug}/`: one institution plus a few related ones. */
export function getDemoInstitutionBySlug(slug: string): {
  institution: Institution | null;
  relatedInstitutions: Institution[];
} {
  const institution = DEMO_INSTITUTIONS.find((item) => item.slug === slug) ?? null;
  if (!institution) return { institution: null, relatedInstitutions: [] };
  const relatedInstitutions = DEMO_INSTITUTIONS.filter((item) => item.slug !== slug).slice(0, 3);
  return { institution, relatedInstitutions };
}
