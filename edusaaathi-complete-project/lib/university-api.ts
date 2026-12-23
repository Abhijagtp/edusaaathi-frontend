import type { AdmissionCampaign, Institution } from "@/lib/university-types";

function getBackendBaseUrl(): string {
  return (process.env.DJANGO_BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "https://edusaaathi-backend.onrender.com").replace(/\/+$/, "");
}

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  if (trimmed.startsWith("/media/")) {
    const base = (process.env.NEXT_PUBLIC_BACKEND_URL || process.env.DJANGO_BACKEND_URL || "https://edusaaathi-backend.onrender.com").replace(/\/+$/, "");
    return `${base}${trimmed}`;
  }
  return trimmed;
}

export async function getFeaturedCampaigns(): Promise<AdmissionCampaign[]> {
  try {
    const backendUrl = getBackendBaseUrl();
    const res = await fetch(`${backendUrl}/api/admission-campaigns/featured/?_t=${Date.now()}`, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.campaigns) ? data.campaigns : Array.isArray(data?.results) ? data.results : [];
  } catch {
    return [];
  }
}

export async function getPublicInstitutions(params?: Record<string, string>): Promise<Institution[]> {
  try {
    const backendUrl = getBackendBaseUrl();
    const qs = new URLSearchParams(params || {});
    qs.set("_t", String(Date.now()));
    const res = await fetch(`${backendUrl}/api/institutions/?${qs.toString()}`, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.institutions) ? data.institutions : Array.isArray(data?.results) ? data.results : [];
  } catch {
    return [];
  }
}

export async function getPublicInstitutionBySlug(slug: string): Promise<{
  institution: Institution | null;
  relatedInstitutions: Institution[];
}> {
  try {
    const backendUrl = getBackendBaseUrl();
    const res = await fetch(`${backendUrl}/api/institutions/${encodeURIComponent(slug)}/?_t=${Date.now()}`, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return { institution: null, relatedInstitutions: [] };
    const data = await res.json();
    return {
      institution: data?.institution || null,
      relatedInstitutions: Array.isArray(data?.related_institutions) ? data.related_institutions : [],
    };
  } catch {
    return { institution: null, relatedInstitutions: [] };
  }
}
