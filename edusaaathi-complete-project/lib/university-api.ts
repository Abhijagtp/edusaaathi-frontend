import type { AdmissionCampaign, Institution } from "@/lib/university-types";
import {
  DEMO_ADMISSION_CAMPAIGNS,
  DEMO_INSTITUTIONS,
  getDemoInstitutionBySlug,
} from "@/lib/demo-university-data";

/**
 * Public university / admissions data access for the site.
 *
 * Every reader below first calls the existing Django endpoints. When the
 * backend cannot be reached (local development, offline preview) the clearly
 * separated demo dataset in `lib/demo-university-data.ts` is used instead so
 * the homepage can still be reviewed. In production an unreachable backend
 * simply yields empty lists. `NEXT_PUBLIC_UNIVERSITY_DATA_SOURCE` overrides
 * the automatic choice: `demo` always uses the demo dataset, `backend` never does.
 */

export type UniversityDataSource = "backend" | "demo";
export type UniversityDataMode = "auto" | "backend" | "demo";

const FETCH_TIMEOUT_MS = 3000;

function getBackendBaseUrl(): string {
  return (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
}

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  if (trimmed.startsWith("/media/")) {
    const base = (process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
    return `${base}${trimmed}`;
  }
  return trimmed;
}

/* ------------------------------------------------------------------ */
/* Low-level backend fetchers                                          */
/* ------------------------------------------------------------------ */

/** `reachable` separates "the backend answered" from "the backend is unavailable". */
type BackendResult<T> = { reachable: boolean; data: T };

async function fetchBackendJson(url: string): Promise<Response | null> {
  try {
    return await fetch(url, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
  } catch {
    return null;
  }
}

function pickList(data: unknown, key: string): unknown[] {
  if (Array.isArray(data)) return data;
  const record = data as Record<string, unknown> | null | undefined;
  if (Array.isArray(record?.[key])) return record[key] as unknown[];
  if (Array.isArray(record?.results)) return record.results as unknown[];
  return [];
}

async function fetchFeaturedCampaignsFromBackend(): Promise<BackendResult<AdmissionCampaign[]>> {
  const res = await fetchBackendJson(`${getBackendBaseUrl()}/api/admission-campaigns/featured/?_t=${Date.now()}`);
  if (!res || !res.ok) return { reachable: false, data: [] };
  try {
    const data = await res.json();
    const campaigns = pickList(data, "campaigns") as AdmissionCampaign[];
    // Defensive: never surface drafts, expired or homepage-hidden campaigns even if the endpoint returns them.
    return {
      reachable: true,
      data: campaigns.filter(
        (c) =>
          c &&
          c.publication_status !== "DRAFT" &&
          c.publication_status !== "EXPIRED" &&
          c.is_currently_valid !== false &&
          c.show_on_homepage !== false
      ),
    };
  } catch {
    return { reachable: false, data: [] };
  }
}

async function fetchInstitutionsFromBackend(params?: Record<string, string>): Promise<BackendResult<Institution[]>> {
  const qs = new URLSearchParams(params || {});
  qs.set("_t", String(Date.now()));
  const res = await fetchBackendJson(`${getBackendBaseUrl()}/api/institutions/?${qs.toString()}`);
  if (!res || !res.ok) return { reachable: false, data: [] };
  try {
    const data = await res.json();
    return { reachable: true, data: pickList(data, "institutions") as Institution[] };
  } catch {
    return { reachable: false, data: [] };
  }
}

async function fetchInstitutionBySlugFromBackend(
  slug: string
): Promise<BackendResult<{ institution: Institution | null; relatedInstitutions: Institution[] }>> {
  const res = await fetchBackendJson(`${getBackendBaseUrl()}/api/institutions/${encodeURIComponent(slug)}/?_t=${Date.now()}`);
  if (!res || !res.ok) return { reachable: false, data: { institution: null, relatedInstitutions: [] } };
  try {
    const data = await res.json();
    return {
      reachable: true,
      data: {
        institution: data?.institution || null,
        relatedInstitutions: Array.isArray(data?.related_institutions) ? data.related_institutions : [],
      },
    };
  } catch {
    return { reachable: false, data: { institution: null, relatedInstitutions: [] } };
  }
}

/* ------------------------------------------------------------------ */
/* Backend → demo resolution                                           */
/* ------------------------------------------------------------------ */

function getUniversityDataMode(): UniversityDataMode {
  const value = (process.env.NEXT_PUBLIC_UNIVERSITY_DATA_SOURCE || "").trim().toLowerCase();
  return value === "demo" || value === "backend" ? value : "auto";
}

async function resolveUniversityData<T>(
  fetchFromBackend: () => Promise<BackendResult<T>>,
  demoData: () => T
): Promise<{ data: T; source: UniversityDataSource }> {
  if (getUniversityDataMode() === "demo") return { data: demoData(), source: "demo" };
  const result = await fetchFromBackend();
  if (result.reachable) return { data: result.data, source: "backend" };
  if (process.env.NODE_ENV !== "production") return { data: demoData(), source: "demo" };
  return { data: result.data, source: "backend" };
}

/* ------------------------------------------------------------------ */
/* Public readers                                                      */
/* ------------------------------------------------------------------ */

/** Campaigns for the homepage announcement ticker / mobile floating advertisement. */
export async function getFeaturedCampaignsWithSource(): Promise<{
  campaigns: AdmissionCampaign[];
  source: UniversityDataSource;
}> {
  const { data, source } = await resolveUniversityData(fetchFeaturedCampaignsFromBackend, () => DEMO_ADMISSION_CAMPAIGNS);
  return { campaigns: data, source };
}

export async function getFeaturedCampaigns(): Promise<AdmissionCampaign[]> {
  return (await getFeaturedCampaignsWithSource()).campaigns;
}

/** All public institutions (published ones only, as decided by the backend). */
export async function getPublicInstitutions(params?: Record<string, string>): Promise<Institution[]> {
  return (await getPublicInstitutionsWithSource(params)).institutions;
}

export async function getPublicInstitutionsWithSource(params?: Record<string, string>): Promise<{
  institutions: Institution[];
  source: UniversityDataSource;
}> {
  const { data, source } = await resolveUniversityData(
    () => fetchInstitutionsFromBackend(params),
    () => DEMO_INSTITUTIONS
  );
  return { institutions: data, source };
}

/**
 * Institutions for the homepage Universities section: featured partners first,
 * then the rest by display order, capped at `limit` (3–6 cards look best).
 */
export function selectFeaturedInstitutions(institutions: Institution[], limit = 6): Institution[] {
  return [...institutions]
    .sort((a, b) => {
      const featuredDiff = Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
      if (featuredDiff !== 0) return featuredDiff;
      return (a.display_priority ?? 0) - (b.display_priority ?? 0);
    })
    .slice(0, Math.max(0, limit));
}

export async function getFeaturedInstitutionsWithSource(limit = 6): Promise<{
  institutions: Institution[];
  source: UniversityDataSource;
}> {
  const { institutions, source } = await getPublicInstitutionsWithSource();
  return { institutions: selectFeaturedInstitutions(institutions, limit), source };
}

export async function getPublicInstitutionBySlug(slug: string): Promise<{
  institution: Institution | null;
  relatedInstitutions: Institution[];
}> {
  const { data } = await resolveUniversityData(
    () => fetchInstitutionBySlugFromBackend(slug),
    () => getDemoInstitutionBySlug(slug)
  );
  return data;
}
