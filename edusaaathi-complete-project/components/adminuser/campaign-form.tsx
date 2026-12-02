"use client";

import { useState, type FormEvent } from "react";
import type {
  AdmissionCampaign,
  AdmissionStatus,
  CampaignPublicationStatus,
  Institution,
} from "@/lib/university-types";
import { AdminButton, FieldGrid, Modal, TextAreaField, TextField, Toggle } from "./admin-ui";
import { BannerPreview } from "./banner-preview";
import styles from "./admin.module.css";

type Props = {
  campaign?: AdmissionCampaign;
  institutions: Institution[];
  onClose: () => void;
  onSaved: (saved: AdmissionCampaign) => void;
};

export function CampaignForm({ campaign, institutions, onClose, onSaved }: Props) {
  const initialInstitutionId = campaign
    ? typeof campaign.institution === "object"
      ? campaign.institution.id
      : campaign.institution
    : institutions[0]?.id || 0;

  const [title, setTitle] = useState(campaign?.title || "");
  const [institutionId, setInstitutionId] = useState<number>(initialInstitutionId);
  const [academicYear, setAcademicYear] = useState(campaign?.academic_year || "2026–27");
  const [description, setDescription] = useState(campaign?.description || "");
  const [bannerImage, setBannerImage] = useState(campaign?.banner_image || "");
  const [mobileBannerImage, setMobileBannerImage] = useState(campaign?.mobile_banner_image || "");
  const [featuredCoursesText, setFeaturedCoursesText] = useState(
    (campaign?.featured_courses || []).join(", ")
  );
  const [applicationOpenDate, setApplicationOpenDate] = useState(campaign?.application_open_date || "");
  const [applicationDeadline, setApplicationDeadline] = useState(campaign?.application_deadline || "");
  const [campaignStartDate, setCampaignStartDate] = useState(campaign?.campaign_start_date || "");
  const [campaignEndDate, setCampaignEndDate] = useState(campaign?.campaign_end_date || "");
  const [ctaLabel, setCtaLabel] = useState(campaign?.cta_label || "Explore University");
  const [ctaDestination, setCtaDestination] = useState(campaign?.cta_destination || "");
  const [showOnHomepage, setShowOnHomepage] = useState(Boolean(campaign?.show_on_homepage));
  const [isFeatured, setIsFeatured] = useState(Boolean(campaign?.is_featured));
  const [displayPriority, setDisplayPriority] = useState(String(campaign?.display_priority ?? 0));
  const [publicationStatus, setPublicationStatus] = useState<CampaignPublicationStatus>(
    campaign?.publication_status || "DRAFT"
  );
  const [admissionStatus, setAdmissionStatus] = useState<AdmissionStatus>(
    campaign?.admission_status || "OPEN"
  );
  const [uploading, setUploading] = useState<"desktop" | "mobile" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const selectedInstitution = institutions.find((i) => i.id === Number(institutionId));
  const parsedCourses = featuredCoursesText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  async function handleUpload(file: File | undefined, target: "desktop" | "mobile") {
    if (!file) return;
    setUploading(target);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "campaigns");
      const res = await fetch("/api/admin/uploads", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || "Banner upload failed.");
        return;
      }
      if (target === "desktop") setBannerImage(data.url);
      else setMobileBannerImage(data.url);
    } catch {
      setError("Network error while uploading banner.");
    } finally {
      setUploading(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !institutionId) {
      setError("Campaign title and associated institution are required.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      title: title.trim(),
      institution: Number(institutionId),
      academic_year: academicYear.trim() || "2026–27",
      description: description.trim(),
      banner_image: bannerImage.trim(),
      mobile_banner_image: mobileBannerImage.trim(),
      featured_courses: parsedCourses,
      application_open_date: applicationOpenDate || null,
      application_deadline: applicationDeadline || null,
      campaign_start_date: campaignStartDate || null,
      campaign_end_date: campaignEndDate || null,
      cta_label: ctaLabel.trim() || "Explore University",
      cta_destination: ctaDestination.trim(),
      show_on_homepage: showOnHomepage,
      is_featured: isFeatured,
      display_priority: Number(displayPriority) || 0,
      publication_status: publicationStatus,
      admission_status: admissionStatus,
    };

    try {
      const url = campaign
        ? `/api/admin/admission-campaigns/${campaign.id}`
        : "/api/admin/admission-campaigns";
      const method = campaign ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.details?.campaign_end_date?.[0] || data?.error || "Failed to save campaign.");
        return;
      }
      onSaved(data);
    } catch {
      setError("Network error while saving campaign.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={campaign ? `Edit Campaign: ${campaign.title}` : "Create Admission Campaign"}
      description="Configure promotional banners, schedule dates, homepage placement, and preview desktop/mobile layouts."
      onClose={onClose}
      size="lg"
      footer={
        <>
          <AdminButton onClick={onClose}>Cancel</AdminButton>
          <AdminButton variant="primary" type="submit" form="campaign-editor" icon="save" disabled={saving}>
            {saving ? "Saving..." : campaign ? "Save Campaign" : "Create Campaign"}
          </AdminButton>
        </>
      }
    >
      <form id="campaign-editor" onSubmit={handleSubmit} className={styles.formStack}>
        <BannerPreview
          title={title}
          institution={selectedInstitution}
          academicYear={academicYear}
          description={description}
          featuredCourses={parsedCourses}
          applicationDeadline={applicationDeadline}
          ctaLabel={ctaLabel}
          bannerImage={bannerImage}
          mobileBannerImage={mobileBannerImage}
          admissionStatus={admissionStatus}
        />

        <FieldGrid>
          <TextField
            label="Campaign Title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Admissions Open for 2026–27"
          />
          <label className={styles.field}>
            <span>Associated University / College</span>
            <select
              className={styles.select}
              value={institutionId}
              onChange={(e) => setInstitutionId(Number(e.target.value))}
              required
            >
              <option value={0} disabled>Select institution...</option>
              {institutions.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name} ({inst.publication_status})
                </option>
              ))}
            </select>
          </label>
          <TextField
            label="Academic Year"
            name="academic_year"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            placeholder="2026–27"
          />
          <TextField
            label="Featured Courses (comma-separated)"
            name="featured_courses"
            value={featuredCoursesText}
            onChange={(e) => setFeaturedCoursesText(e.target.value)}
            placeholder="MBA, BBA, BCA, MCA"
          />
        </FieldGrid>

        <TextAreaField
          label="Promotional Description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Explore programmes and admission opportunities."
        />

        <FieldGrid>
          <div>
            <TextField
              label="Desktop Banner Image URL"
              name="banner_image"
              value={bannerImage}
              onChange={(e) => setBannerImage(e.target.value)}
              placeholder="/media/uploads/... or https://..."
            />
            <div style={{ marginTop: 6 }}>
              <input type="file" accept="image/*" onChange={(e) => handleUpload(e.target.files?.[0], "desktop")} />
              {uploading === "desktop" ? <small> Uploading...</small> : null}
            </div>
          </div>
          <div>
            <TextField
              label="Mobile Banner Image URL (optional)"
              name="mobile_banner_image"
              value={mobileBannerImage}
              onChange={(e) => setMobileBannerImage(e.target.value)}
              placeholder="/media/uploads/... or https://..."
            />
            <div style={{ marginTop: 6 }}>
              <input type="file" accept="image/*" onChange={(e) => handleUpload(e.target.files?.[0], "mobile")} />
              {uploading === "mobile" ? <small> Uploading...</small> : null}
            </div>
          </div>
        </FieldGrid>

        <FieldGrid>
          <TextField label="Application Open Date" name="application_open_date" type="date" value={applicationOpenDate} onChange={(e) => setApplicationOpenDate(e.target.value)} />
          <TextField label="Application Deadline" name="application_deadline" type="date" value={applicationDeadline} onChange={(e) => setApplicationDeadline(e.target.value)} />
          <TextField label="Campaign Start Date" name="campaign_start_date" type="date" value={campaignStartDate} onChange={(e) => setCampaignStartDate(e.target.value)} />
          <TextField label="Campaign End Date" name="campaign_end_date" type="date" value={campaignEndDate} onChange={(e) => setCampaignEndDate(e.target.value)} />
        </FieldGrid>

        <FieldGrid>
          <TextField label="CTA Label" name="cta_label" value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} placeholder="Explore University" />
          <TextField
            label="CTA Destination (optional)"
            name="cta_destination"
            value={ctaDestination}
            onChange={(e) => setCtaDestination(e.target.value)}
            placeholder="Defaults to /universities/[slug]"
          />
          <label className={styles.field}>
            <span>Admission Status (Manual)</span>
            <select
              className={styles.select}
              value={admissionStatus}
              onChange={(e) => setAdmissionStatus(e.target.value as AdmissionStatus)}
            >
              <option value="OPEN">Admissions Open</option>
              <option value="CLOSING_SOON">Closing Soon</option>
              <option value="CLOSED">Admissions Closed</option>
            </select>
          </label>
          <label className={styles.field}>
            <span>Publication Status</span>
            <select
              className={styles.select}
              value={publicationStatus}
              onChange={(e) => setPublicationStatus(e.target.value as CampaignPublicationStatus)}
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </label>
        </FieldGrid>

        <FieldGrid>
          <TextField label="Display Order / Priority" name="display_priority" type="number" value={displayPriority} onChange={(e) => setDisplayPriority(e.target.value)} />
        </FieldGrid>

        <Toggle
          label="Show on Homepage Banner"
          description="Include this campaign in the homepage admission banner carousel below the hero section."
          checked={showOnHomepage}
          onChange={setShowOnHomepage}
          name="show_on_homepage"
        />
        <Toggle
          label="Featured Campaign"
          description="Prioritize this campaign in homepage and campaign listings."
          checked={isFeatured}
          onChange={setIsFeatured}
          name="is_featured"
        />

        {error ? <p className={styles.formError} role="alert">{error}</p> : null}
      </form>
    </Modal>
  );
}
