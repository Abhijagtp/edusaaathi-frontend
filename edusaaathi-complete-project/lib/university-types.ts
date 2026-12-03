export type InstitutionType = "UNIVERSITY" | "COLLEGE" | "INSTITUTE";
export type InstitutionCategory = "PRIVATE" | "PUBLIC" | "DEEMED" | "AUTONOMOUS" | "OTHER";
export type AdmissionStatus = "OPEN" | "CLOSING_SOON" | "CLOSED";
export type PublicationStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type CampaignPublicationStatus = "DRAFT" | "PUBLISHED" | "EXPIRED";
export type DegreeLevel = "UG" | "PG" | "DIPLOMA" | "DOCTORAL" | "CERTIFICATE";
export type EnquiryStatus = "NEW" | "CONTACTED" | "FOLLOW_UP_REQUIRED" | "CONVERTED" | "CLOSED";

export type InstitutionCourse = {
  id: number;
  institution: number;
  institution_name?: string;
  institution_slug?: string;
  name: string;
  slug: string;
  degree_level: DegreeLevel;
  category: string;
  duration: string;
  eligibility: string;
  fee_structure: string;
  description: string;
  admission_status: AdmissionStatus;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
};

export type InstitutionSummary = {
  id: number;
  name: string;
  slug: string;
  institution_type: InstitutionType;
  category: InstitutionCategory;
  logo: string;
  cover_image: string;
  city: string;
  state: string;
  country: string;
  admission_status: AdmissionStatus;
  is_featured: boolean;
};

export type AdmissionCampaign = {
  id: number;
  title: string;
  institution: InstitutionSummary | number;
  institution_details?: InstitutionSummary;
  academic_year: string;
  description: string;
  banner_image: string;
  mobile_banner_image: string;
  featured_courses: string[];
  application_open_date: string | null;
  application_deadline: string | null;
  campaign_start_date: string | null;
  campaign_end_date: string | null;
  cta_label: string;
  cta_destination: string;
  resolved_cta_destination?: string;
  show_on_homepage: boolean;
  is_featured: boolean;
  display_priority: number;
  publication_status: CampaignPublicationStatus;
  admission_status: AdmissionStatus;
  is_currently_valid?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type Institution = {
  id: number;
  name: string;
  slug: string;
  institution_type: InstitutionType;
  category: InstitutionCategory;
  logo: string;
  cover_image: string;
  short_description: string;
  full_description?: string;
  history?: string;
  highlights?: string[];
  country: string;
  state: string;
  city: string;
  address?: string;
  official_website?: string;
  contact_email?: string;
  contact_phone?: string;
  establishment_year: number | null;
  accreditations?: string[];
  accreditations_verified?: boolean;
  admission_status: AdmissionStatus;
  current_academic_year: string;
  application_open_date?: string | null;
  application_deadline: string | null;
  admission_process?: string;
  eligibility_criteria?: string;
  important_instructions?: string;
  is_partner?: boolean;
  is_featured: boolean;
  display_priority: number;
  publication_status?: PublicationStatus;
  catalog_courses?: number[];
  featured_courses?: string[];
  course_count?: number;
  campaign_count?: number;
  courses?: InstitutionCourse[];
  active_campaigns?: AdmissionCampaign[];
  created_at?: string;
  updated_at?: string;
};

export type AdmissionEnquiry = {
  id: number;
  institution: number;
  institution_name: string;
  institution_slug: string;
  course: number | null;
  course_name: string;
  interested_course_name: string;
  campaign: number | null;
  campaign_title: string;
  student_name: string;
  phone: string;
  email: string;
  message: string;
  enquiry_source: string;
  status: EnquiryStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
};

export const INSTITUTION_TYPE_LABELS: Record<InstitutionType, string> = {
  UNIVERSITY: "University",
  COLLEGE: "College",
  INSTITUTE: "Institute",
};

export const INSTITUTION_CATEGORY_LABELS: Record<InstitutionCategory, string> = {
  PRIVATE: "Private",
  PUBLIC: "Public / Government",
  DEEMED: "Deemed University",
  AUTONOMOUS: "Autonomous",
  OTHER: "Other",
};

export const ADMISSION_STATUS_LABELS: Record<AdmissionStatus, string> = {
  OPEN: "Admissions Open",
  CLOSING_SOON: "Closing Soon",
  CLOSED: "Admissions Closed",
};

export const DEGREE_LEVEL_LABELS: Record<DegreeLevel, string> = {
  UG: "Undergraduate (UG)",
  PG: "Postgraduate (PG)",
  DIPLOMA: "Diploma",
  DOCTORAL: "Doctoral (PhD)",
  CERTIFICATE: "Certificate",
};

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  FOLLOW_UP_REQUIRED: "Follow-up Required",
  CONVERTED: "Converted",
  CLOSED: "Closed",
};
