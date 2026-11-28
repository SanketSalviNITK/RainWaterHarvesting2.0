import { z } from "zod";

/**
 * Indian 15-character GSTIN format:
 * 2-digit state code + 10-char PAN + 1 entity code + Z + 1 checksum char.
 */
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

/**
 * Indian Udyam MSME Registration format: UDYAM-XX-00-0000000
 */
export const UDYAM_REGEX = /^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$/;

export const GST_STATE_CODES: Readonly<Record<string, string>> = {
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "24": "Gujarat",
  "27": "Maharashtra",
  "29": "Karnataka",
  "30": "Goa",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "36": "Telangana",
  "37": "Andhra Pradesh",
};

export function validateIndianGstin(gstin: string): {
  valid: boolean;
  stateName?: string;
  error?: string;
} {
  const clean = gstin.trim().toUpperCase();
  if (!GSTIN_REGEX.test(clean)) {
    return {
      valid: false,
      error: "GSTIN must be 15 characters (e.g. 27AABCV1234F1Z5).",
    };
  }
  const code = clean.slice(0, 2);
  const stateNum = Number(code);
  if (stateNum < 1 || stateNum > 38) {
    return { valid: false, error: `Invalid GST state prefix '${code}'.` };
  }
  return { valid: true, stateName: GST_STATE_CODES[code] };
}

export function validateUdyamNumber(udyam: string): { valid: boolean; error?: string } {
  const clean = udyam.trim().toUpperCase();
  if (!UDYAM_REGEX.test(clean)) {
    return {
      valid: false,
      error: "Udyam ID must match UDYAM-XX-00-0000000 (e.g. UDYAM-MH-26-0041821).",
    };
  }
  return { valid: true };
}

export const BusinessServiceTypeSchema = z.enum([
  "installer",
  "plumber",
  "tank_maker",
  "filter_maker",
  "civil_contractor",
  "consultant",
  "maintenance",
]);
export type BusinessServiceType = z.infer<typeof BusinessServiceTypeSchema>;

export const VerificationStatusSchema = z.enum(["pending", "verified", "rejected", "suspended"]);
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

export const CatalogueCategorySchema = z.enum([
  "tank",
  "filter",
  "first_flush",
  "gutter",
  "pipe",
  "recharge_ring",
  "pump",
  "sensor",
]);
export type CatalogueCategory = z.infer<typeof CatalogueCategorySchema>;

export const CatalogueItemSchema = z.object({
  id: z.string().min(1),
  category: CatalogueCategorySchema,
  name: z.string().min(2),
  specSummary: z.string().min(2),
  unitPriceInr: z.number().nonnegative(),
  unit: z.string().min(1),
  inStock: z.boolean().default(true),
});
export type CatalogueItem = z.infer<typeof CatalogueItemSchema>;

export const ServiceAreaSchema = z.object({
  label: z.string().min(2),
  states: z.array(z.string().min(2)).min(1),
  districts: z.array(z.string().min(2)).default([]),
  centerLat: z.number().min(6).max(38),
  centerLon: z.number().min(68).max(98),
  radiusKm: z.number().positive().max(1500),
});
export type ServiceArea = z.infer<typeof ServiceAreaSchema>;

export const BusinessProfileSchema = z.object({
  id: z.string().min(1),
  legalName: z.string().min(2),
  tradeName: z.string().min(2),
  gstNumber: z.string().regex(GSTIN_REGEX).optional(),
  udyamNumber: z.string().regex(UDYAM_REGEX).optional(),
  verificationStatus: VerificationStatusSchema.default("pending"),
  services: z.array(BusinessServiceTypeSchema).min(1),
  minJobInr: z.number().nonnegative().default(15000),
  serviceArea: ServiceAreaSchema,
  catalogue: z.array(CatalogueItemSchema).default([]),
  completedJobsCount: z.number().int().nonnegative().default(0),
  averageRating: z.number().min(0).max(5).default(0),
  yearsExperience: z.number().int().nonnegative().default(1),
  responseTimeHours: z.number().positive().default(24),
  kscstTrained: z.boolean().default(false),
  isIllustrativeDemo: z.boolean().default(true),
});
export type BusinessProfile = z.infer<typeof BusinessProfileSchema>;

export const QuoteRequestStatusSchema = z.enum([
  "open",
  "quoted",
  "awarded",
  "cancelled",
  "expired",
]);
export type QuoteRequestStatus = z.infer<typeof QuoteRequestStatusSchema>;

export const QuoteRequestSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string(),
  talukaName: z.string().min(1),
  districtName: z.string().min(1),
  stateName: z.string().min(1),
  roofAreaM2: z.number().positive(),
  recommendedTankLitres: z.number().positive(),
  ringWellSpecLabel: z.string(),
  engineCapexMidInr: z.number().nonnegative(),
  targetBusinessIds: z.array(z.string().min(1)).min(1).max(5),
  notes: z.string().max(1000).default(""),
  status: QuoteRequestStatusSchema.default("open"),
});
export type QuoteRequest = z.infer<typeof QuoteRequestSchema>;

export const QuoteLineItemSchema = z.object({
  label: z.string().min(1),
  amountInr: z.number().nonnegative(),
});
export type QuoteLineItem = z.infer<typeof QuoteLineItemSchema>;

export const QuoteStatusSchema = z.enum([
  "draft",
  "submitted",
  "accepted",
  "declined",
  "withdrawn",
]);
export type QuoteStatus = z.infer<typeof QuoteStatusSchema>;

export const InstallerQuoteSchema = z.object({
  id: z.string().min(1),
  quoteRequestId: z.string().min(1),
  businessId: z.string().min(1),
  businessTradeName: z.string().min(1),
  lineItems: z.array(QuoteLineItemSchema).min(1),
  totalInr: z.number().nonnegative(),
  estDays: z.number().int().positive(),
  warrantyMonths: z.number().int().nonnegative(),
  filterBrand: z.string().min(1),
  validUntil: z.string(),
  status: QuoteStatusSchema.default("submitted"),
});
export type InstallerQuote = z.infer<typeof InstallerQuoteSchema>;

export const JobStatusSchema = z.enum([
  "requested",
  "surveyed",
  "quoted",
  "installing",
  "done",
  "cancelled",
]);
export type JobStatus = z.infer<typeof JobStatusSchema>;

export const JobEventSchema = z.object({
  at: z.string(),
  actor: z.enum(["homeowner", "installer", "system"]),
  type: z.enum(["status_change", "site_visit_booked", "note", "review_posted"]),
  message: z.string().min(1),
});
export type JobEvent = z.infer<typeof JobEventSchema>;

export const MarketplaceJobSchema = z.object({
  id: z.string().min(1),
  quoteId: z.string().min(1),
  businessId: z.string().min(1),
  businessTradeName: z.string().min(1),
  talukaLabel: z.string().min(1),
  agreedTotalInr: z.number().nonnegative(),
  status: JobStatusSchema.default("requested"),
  siteVisitDate: z.string().optional(),
  completedAt: z.string().optional(),
  events: z.array(JobEventSchema).default([]),
});
export type MarketplaceJob = z.infer<typeof MarketplaceJobSchema>;

export const VerifiedReviewSchema = z.object({
  id: z.string().min(1),
  jobId: z.string().min(1),
  businessId: z.string().min(1),
  reviewerName: z.string().min(2),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(800),
  createdAt: z.string(),
});
export type VerifiedReview = z.infer<typeof VerifiedReviewSchema>;
