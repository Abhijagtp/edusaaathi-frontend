import type { AdmissionCampaign, InstitutionSummary } from "@/lib/university-types";
import { ADMISSION_STATUS_LABELS } from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { formatDate } from "@/lib/format";

/**
 * Shared presentation helpers for admission campaigns. Used by the desktop
 * ticker, the mobile floating advertisement and the campaign slides so all of
 * them resolve institutions, links, images and copy the same way.
 */

/** Brand fallback when a campaign has no photography of its own. */
export const DEFAULT_CAMPAIGN_BACKGROUND = "/images/elegant-education-globe.webp";

export function isCampaignVisible(campaign: AdmissionCampaign | undefined | null): campaign is AdmissionCampaign {
  if (!campaign) return false;
  return (
    campaign.publication_status !== "DRAFT" &&
    campaign.publication_status !== "EXPIRED" &&
    campaign.is_currently_valid !== false &&
    campaign.show_on_homepage !== false
  );
}

export function getCampaignInstitution(campaign: AdmissionCampaign): InstitutionSummary | undefined {
  if (campaign.institution && typeof campaign.institution === "object") return campaign.institution;
  return campaign.institution_details;
}

export function getCampaignName(campaign: AdmissionCampaign): string {
  return getCampaignInstitution(campaign)?.name || campaign.title || "Partner Institution";
}

export function getCampaignCtaHref(campaign: AdmissionCampaign): string {
  const inst = getCampaignInstitution(campaign);
  return (
    campaign.resolved_cta_destination ||
    campaign.cta_destination ||
    (inst?.slug ? `/universities/${inst.slug}` : "/universities")
  );
}

export function getCampaignCtaLabel(campaign: AdmissionCampaign): string {
  return campaign.cta_label?.trim() || "Explore University";
}

export function getCampaignStatusLabel(campaign: AdmissionCampaign): string {
  return ADMISSION_STATUS_LABELS[campaign.admission_status] || "Admissions Open";
}

/** "MBA · BBA · BCA" style list (empty string when there are no courses). */
export function formatCourseList(courses: string[] | null | undefined, separator = " · "): string {
  const list = (courses || []).map((c) => (c || "").trim()).filter(Boolean);
  return list.join(separator);
}

/** Short promotional line; falls back to a generated sentence so the slot is never empty. */
export function getCampaignAnnouncement(campaign: AdmissionCampaign): string {
  const description = campaign.description?.trim();
  if (description) return description;
  const courses = formatCourseList(campaign.featured_courses, ", ").replace(/, ([^,]*)$/, " & $1");
  return courses ? `Applications are now open for ${courses} programmes.` : campaign.title;
}

export function formatCampaignDeadline(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return formatDate(value);
  } catch {
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
}

export type CampaignBackground = {
  desktop: string;
  mobile: string;
};

export function getCampaignBackground(campaign: AdmissionCampaign): CampaignBackground {
  const inst = getCampaignInstitution(campaign);
  const desktop = resolveMediaUrl(campaign.banner_image) || resolveMediaUrl(inst?.cover_image) || DEFAULT_CAMPAIGN_BACKGROUND;
  const mobile = resolveMediaUrl(campaign.mobile_banner_image) || desktop;
  return { desktop, mobile };
}

/** Warm up a single image so the next rotation does not flash. Only call for the imminently needed one. */
export function preloadImage(src: string): void {
  if (typeof window === "undefined" || !src) return;
  const img = new Image();
  img.src = src;
}
