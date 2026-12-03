"use client";

import { useEffect, useState, type FormEvent } from "react";
import { slugify } from "@/lib/format";
import type {
  AdmissionStatus,
  Institution,
  InstitutionCategory,
  InstitutionType,
  PublicationStatus,
} from "@/lib/university-types";
import { resolveMediaUrl } from "@/lib/university-api";
import { AdminButton, FieldGrid, Modal, TextAreaField, TextField, Toggle } from "./admin-ui";
import { useAdminData } from "./admin-data-provider";
import styles from "./admin.module.css";

type Props = {
  institution?: Institution;
  onClose: () => void;
  onSaved: (saved: Institution) => void;
};

export function InstitutionForm({ institution, onClose, onSaved }: Props) {
  const { courses: catalogCourses } = useAdminData();
  const [selectedCatalogCourseIds, setSelectedCatalogCourseIds] = useState<number[]>(() =>
    Array.isArray(institution?.catalog_courses)
      ? institution.catalog_courses.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0)
      : []
  );

  useEffect(() => {
    setSelectedCatalogCourseIds(
      Array.isArray(institution?.catalog_courses)
        ? institution.catalog_courses.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0)
        : []
    );
  }, [institution]);
  const [name, setName] = useState(institution?.name || "");
  const [slug, setSlug] = useState(institution?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(institution?.slug));
  const [institutionType, setInstitutionType] = useState<InstitutionType>(institution?.institution_type || "UNIVERSITY");
  const [category, setCategory] = useState<InstitutionCategory>(institution?.category || "PRIVATE");
  const [logo, setLogo] = useState(institution?.logo || "");
  const [coverImage, setCoverImage] = useState(institution?.cover_image || "");
  const [shortDescription, setShortDescription] = useState(institution?.short_description || "");
  const [fullDescription, setFullDescription] = useState(institution?.full_description || "");
  const [history, setHistory] = useState(institution?.history || "");
  const [highlightsText, setHighlightsText] = useState((institution?.highlights || []).join("\n"));
  const [country, setCountry] = useState(institution?.country || "India");
  const [stateName, setStateName] = useState(institution?.state || "");
  const [city, setCity] = useState(institution?.city || "");
  const [address, setAddress] = useState(institution?.address || "");
  const [officialWebsite, setOfficialWebsite] = useState(institution?.official_website || "");
  const [contactEmail, setContactEmail] = useState(institution?.contact_email || "");
  const [contactPhone, setContactPhone] = useState(institution?.contact_phone || "");
  const [establishmentYear, setEstablishmentYear] = useState(
    institution?.establishment_year ? String(institution.establishment_year) : ""
  );
  const [accreditationsText, setAccreditationsText] = useState((institution?.accreditations || []).join("\n"));
  const [accreditationsVerified, setAccreditationsVerified] = useState(Boolean(institution?.accreditations_verified));
  const [admissionStatus, setAdmissionStatus] = useState<AdmissionStatus>(institution?.admission_status || "OPEN");
  const [currentAcademicYear, setCurrentAcademicYear] = useState(institution?.current_academic_year || "2026–27");
  const [applicationOpenDate, setApplicationOpenDate] = useState(institution?.application_open_date || "");
  const [applicationDeadline, setApplicationDeadline] = useState(institution?.application_deadline || "");
  const [admissionProcess, setAdmissionProcess] = useState(institution?.admission_process || "");
  const [eligibilityCriteria, setEligibilityCriteria] = useState(institution?.eligibility_criteria || "");
  const [importantInstructions, setImportantInstructions] = useState(institution?.important_instructions || "");
  const [isFeatured, setIsFeatured] = useState(Boolean(institution?.is_featured));
  const [displayPriority, setDisplayPriority] = useState(String(institution?.display_priority ?? 0));
  const [publicationStatus, setPublicationStatus] = useState<PublicationStatus>(
    institution?.publication_status || "DRAFT"
  );
  const [isPartner, setIsPartner] = useState(institution?.is_partner !== false);

  const [uploadingField, setUploadingField] = useState<"logo" | "cover" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(file: File | undefined, target: "logo" | "cover") {
    if (!file) return;
    setUploadingField(target);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "institutions");
      const res = await fetch("/api/admin/uploads", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed.");
        return;
      }
      if (target === "logo") setLogo(data.url);
      else setCoverImage(data.url);
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const resolvedSlug = slugify(slug || name);
    if (!name.trim() || !resolvedSlug) {
      setError("Institution name and valid slug are required.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      name: name.trim(),
      slug: resolvedSlug,
      institution_type: institutionType,
      category,
      logo: logo.trim(),
      cover_image: coverImage.trim(),
      short_description: shortDescription.trim(),
      full_description: fullDescription.trim(),
      history: history.trim(),
      highlights: highlightsText.split("\n").map((s) => s.trim()).filter(Boolean),
      country: country.trim() || "India",
      state: stateName.trim(),
      city: city.trim(),
      address: address.trim(),
      official_website: officialWebsite.trim(),
      contact_email: contactEmail.trim(),
      contact_phone: contactPhone.trim(),
      establishment_year: establishmentYear ? Number(establishmentYear) : null,
      accreditations: accreditationsText.split("\n").map((s) => s.trim()).filter(Boolean),
      accreditations_verified: accreditationsVerified,
      admission_status: admissionStatus,
      current_academic_year: currentAcademicYear.trim(),
      application_open_date: applicationOpenDate || null,
      application_deadline: applicationDeadline || null,
      admission_process: admissionProcess.trim(),
      eligibility_criteria: eligibilityCriteria.trim(),
      important_instructions: importantInstructions.trim(),
      is_featured: isFeatured,
      display_priority: Number(displayPriority) || 0,
      publication_status: publicationStatus,
      is_partner: isPartner,
      catalog_courses: selectedCatalogCourseIds,
    };

    try {
      const endpoint = institution
        ? `/api/admin/institutions/${institution.id}`
        : "/api/admin/institutions";
      const method = institution ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const detailErr =
          data?.details?.slug?.[0] ||
          data?.details?.name?.[0] ||
          data?.error ||
          "Could not save institution.";
        setError(detailErr);
        return;
      }
      onSaved(data);
    } catch {
      setError("Network error while saving institution.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={institution ? `Edit ${institution.name}` : "Add University / College"}
      description="Manage institution profile, verified accreditations, admission timelines, and publication status."
      onClose={onClose}
      size="lg"
      footer={
        <>
          <AdminButton onClick={onClose}>Cancel</AdminButton>
          <AdminButton variant="primary" type="submit" form="institution-editor" icon="save" disabled={saving}>
            {saving ? "Saving..." : institution ? "Save Changes" : "Create Institution"}
          </AdminButton>
        </>
      }
    >
      <form id="institution-editor" onSubmit={handleSubmit} className={styles.formStack}>
        <FieldGrid>
          <TextField
            label="Institution Name"
            name="name"
            value={name}
            onChange={(e) => {
              const val = e.target.value;
              setName(val);
              if (!slugEdited) setSlug(slugify(val));
            }}
            required
            placeholder="e.g. Amity University Noida"
          />
          <TextField
            label="URL Slug"
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(slugify(e.target.value));
            }}
            required
            placeholder="amity-university-noida"
          />
          <label className={styles.field}>
            <span>Institution Type</span>
            <select
              value={institutionType}
              onChange={(e) => setInstitutionType(e.target.value as InstitutionType)}
            >
              <option value="UNIVERSITY">University</option>
              <option value="COLLEGE">College</option>
              <option value="INSTITUTE">Institute</option>
            </select>
          </label>
          <label className={styles.field}>
            <span>Institution Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as InstitutionCategory)}
            >
              <option value="PRIVATE">Private</option>
              <option value="PUBLIC">Public / Government</option>
              <option value="DEEMED">Deemed University</option>
              <option value="AUTONOMOUS">Autonomous</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
        </FieldGrid>

        <FieldGrid>
          <div>
            <TextField
              label="Logo URL or Path"
              name="logo"
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="/media/uploads/... or https://..."
            />
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 10 }}>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => handleUpload(e.target.files?.[0], "logo")}
              />
              {uploadingField === "logo" ? <small>Uploading...</small> : null}
              {logo && resolveMediaUrl(logo) ? (
                <img src={resolveMediaUrl(logo)!} alt="Logo preview" style={{ height: 28, objectFit: "contain" }} />
              ) : null}
            </div>
          </div>

          <div>
            <TextField
              label="Cover Image URL or Path"
              name="cover_image"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="/media/uploads/... or https://..."
            />
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 10 }}>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => handleUpload(e.target.files?.[0], "cover")}
              />
              {uploadingField === "cover" ? <small>Uploading...</small> : null}
            </div>
          </div>
        </FieldGrid>

        <TextAreaField
          label="Short Description"
          name="short_description"
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          rows={2}
          placeholder="Concise summary displayed on directory cards."
        />

        <div className={styles.field}>
          <span>Offered Courses (Select from Course Management)</span>
          {catalogCourses.length > 0 ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
                gap: 8,
                padding: 12,
                border: "1px solid #cbd5e1",
                borderRadius: 10,
                background: "#f8fafc",
                maxHeight: 190,
                overflowY: "auto",
              }}
            >
              {catalogCourses.map((course) => {
                const numericId = Number(course.id);
                const checked = selectedCatalogCourseIds.includes(numericId);
                return (
                  <label
                    key={course.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "6px 8px",
                      borderRadius: 8,
                      background: checked ? "#eef2ff" : "#fff",
                      border: checked ? "1px solid #818cf8" : "1px solid #e2e8f0",
                      fontSize: 12.5,
                      fontWeight: checked ? 700 : 500,
                      color: "#0f172a",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedCatalogCourseIds((prev) =>
                          checked ? prev.filter((id) => id !== numericId) : [...prev, numericId]
                        )
                      }
                      style={{ width: 15, height: 15, accentColor: "#4f46e5" }}
                    />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {course.name}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : (
            <small>No courses found in Course Management yet.</small>
          )}
        </div>
        <TextAreaField
          label="Full Description / Overview"
          name="full_description"
          value={fullDescription}
          onChange={(e) => setFullDescription(e.target.value)}
          rows={4}
        />
        <TextAreaField
          label="History (Optional)"
          name="history"
          value={history}
          onChange={(e) => setHistory(e.target.value)}
          rows={2}
        />
        <TextAreaField
          label="Key Highlights (one per line)"
          name="highlights"
          value={highlightsText}
          onChange={(e) => setHighlightsText(e.target.value)}
          rows={3}
        />

        <FieldGrid>
          <TextField label="City" name="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Noida" />
          <TextField label="State" name="state" value={stateName} onChange={(e) => setStateName(e.target.value)} placeholder="Uttar Pradesh" />
          <TextField label="Country" name="country" value={country} onChange={(e) => setCountry(e.target.value)} />
          <TextField label="Establishment Year" name="establishment_year" type="number" value={establishmentYear} onChange={(e) => setEstablishmentYear(e.target.value)} placeholder="2005" />
        </FieldGrid>

        <TextField label="Full Address" name="address" value={address} onChange={(e) => setAddress(e.target.value)} />

        <FieldGrid>
          <TextField label="Official Website" name="official_website" type="url" value={officialWebsite} onChange={(e) => setOfficialWebsite(e.target.value)} placeholder="https://example.edu.in" />
          <TextField label="Contact Email" name="contact_email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          <TextField label="Contact Phone" name="contact_phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
        </FieldGrid>

        <TextAreaField
          label="Accreditations & Recognitions (one per line)"
          name="accreditations"
          value={accreditationsText}
          onChange={(e) => setAccreditationsText(e.target.value)}
          rows={2}
          placeholder="NAAC A+&#10;UGC Approved"
        />
        <Toggle
          label="Accreditations Verified"
          description="Accreditations are only displayed on the public institution profile when verified."
          checked={accreditationsVerified}
          onChange={setAccreditationsVerified}
          name="accreditations_verified"
        />

        <FieldGrid>
          <label className={styles.field}>
            <span>Admission Status</span>
            <select
              value={admissionStatus}
              onChange={(e) => setAdmissionStatus(e.target.value as AdmissionStatus)}
            >
              <option value="OPEN">Admissions Open</option>
              <option value="CLOSING_SOON">Closing Soon</option>
              <option value="CLOSED">Admissions Closed</option>
            </select>
          </label>
          <TextField label="Current Academic Year" name="current_academic_year" value={currentAcademicYear} onChange={(e) => setCurrentAcademicYear(e.target.value)} placeholder="2026–27" />
          <TextField label="Application Open Date" name="application_open_date" type="date" value={applicationOpenDate} onChange={(e) => setApplicationOpenDate(e.target.value)} />
          <TextField label="Application Deadline" name="application_deadline" type="date" value={applicationDeadline} onChange={(e) => setApplicationDeadline(e.target.value)} />
        </FieldGrid>

        <TextAreaField label="Admission Process" name="admission_process" value={admissionProcess} onChange={(e) => setAdmissionProcess(e.target.value)} rows={3} />
        <TextAreaField label="Eligibility Criteria" name="eligibility_criteria" value={eligibilityCriteria} onChange={(e) => setEligibilityCriteria(e.target.value)} rows={2} />
        <TextAreaField label="Important Instructions" name="important_instructions" value={importantInstructions} onChange={(e) => setImportantInstructions(e.target.value)} rows={2} />

        <FieldGrid>
          <label className={styles.field}>
            <span>Publication Status</span>
            <select
              value={publicationStatus}
              onChange={(e) => setPublicationStatus(e.target.value as PublicationStatus)}
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </label>
          <TextField label="Display Priority" name="display_priority" type="number" value={displayPriority} onChange={(e) => setDisplayPriority(e.target.value)} />
        </FieldGrid>

        <Toggle
          label="Featured Institution"
          description="Highlight this institution in the Featured Institutions section."
          checked={isFeatured}
          onChange={setIsFeatured}
          name="is_featured"
        />
        <Toggle
          label="Officially Associated with EduSaathi"
          description="Only officially associated partner institutions appear in the public directory."
          checked={isPartner}
          onChange={setIsPartner}
          name="is_partner"
        />

        {error ? <p className={styles.formError} role="alert">{error}</p> : null}
      </form>
    </Modal>
  );
}
