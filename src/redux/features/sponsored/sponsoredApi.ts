import { baseApi } from "@/redux/api/baseApi";

export const AD_PLACEMENTS = ["HOME", "DOCTORS", "DIAGNOSTICS", "SERVICES", "MERCHANTS", "KUAKATA"] as const;
export type AdPlacement = (typeof AD_PLACEMENTS)[number];
export type AdStatus = "DRAFT" | "ACTIVE" | "PAUSED";
export type AdInquiryStatus = "NEW" | "CONTACTED" | "CLOSED";

/** What the public sees in a sponsored slot. */
export interface SponsoredItem {
  id: number;
  placement: AdPlacement;
  scope: string | null;
  title: string;
  titleEn: string | null;
  subtitle: string | null;
  subtitleEn: string | null;
  phone: string;
  link: string | null;
  imageUrl: string | null;
}

export interface AdminCampaign extends SponsoredItem {
  status: AdStatus;
  advertiserName: string;
  advertiserPhone: string;
  amountPaid: number;
  paymentRef: string | null;
  notes: string | null;
  startsAt: string;
  endsAt: string;
  impressions: number;
  callTaps: number;
  linkClicks: number;
  createdAt: string;
  live: boolean;
  expired: boolean;
}

export type CampaignInput = Omit<
  AdminCampaign,
  "id" | "impressions" | "callTaps" | "linkClicks" | "createdAt" | "live" | "expired"
>;

export interface AdInquiry {
  id: number;
  name: string;
  phone: string;
  businessName: string;
  placement: AdPlacement | null;
  message: string | null;
  status: AdInquiryStatus;
  createdAt: string;
}

export interface AdSettings {
  bkashNumber: string;
  whatsappNumber: string;
  prices: Record<AdPlacement, number>;
  /** Taka for one highlighted job post (until its deadline) */
  jobHighlightPrice: number;
}

/** Labels shared by the advertise page, the slot and the dashboard. */
export const PLACEMENT_LABELS: Record<AdPlacement, { bn: string; en: string; whereBn: string; whereEn: string }> = {
  HOME: { bn: "হোম পেজ", en: "Home page", whereBn: "হোমের খবরের পাশে একটি কার্ড", whereEn: "One card beside the home-page news" },
  DOCTORS: { bn: "ডাক্তার তালিকা", en: "Doctor listings", whereBn: "বিভাগ অনুযায়ী ডাক্তারের তালিকার ওপরে", whereEn: "Top of a specialty's doctor list" },
  DIAGNOSTICS: { bn: "পরীক্ষার খরচ", en: "Diagnostic prices", whereBn: "পরীক্ষার মূল্য তালিকার ওপরে", whereEn: "Above the test price table" },
  SERVICES: { bn: "মিস্ত্রি ও কারিগর", en: "Tradespeople", whereBn: "ইলেকট্রিশিয়ান, প্লাম্বার ইত্যাদি তালিকার ওপরে", whereEn: "Top of electrician, plumber and other lists" },
  MERCHANTS: { bn: "দোকান ও মোকাম", en: "Shops & markets", whereBn: "দোকানের ক্যাটাগরি তালিকার ওপরে", whereEn: "Top of a shop category" },
  KUAKATA: { bn: "কুয়াকাটা যাত্রা", en: "Kuakata trip", whereBn: "কুয়াকাটা যাত্রা পরিকল্পনার নিচে, থাকার জায়গা হিসেবে", whereEn: "Under the Kuakata trip planner, as a place to stay" },
};

const unwrap = <T,>(r: any): T => (r && typeof r === "object" && !Array.isArray(r) && "data" in r ? r.data : r);

export const sponsoredApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSponsored: builder.query<SponsoredItem[], { placement: AdPlacement; scope?: string }>({
      query: ({ placement, scope }) => ({ url: "/sponsored", params: scope ? { placement, scope } : { placement } }),
      transformResponse: (r) => unwrap<SponsoredItem[]>(r) ?? [],
      providesTags: ["Sponsored"],
      keepUnusedDataFor: 300,
    }),
    getAdInfo: builder.query<AdSettings, void>({
      query: () => ({ url: "/sponsored/info" }),
      transformResponse: (r) => unwrap<AdSettings>(r),
      providesTags: ["Sponsored"],
    }),
    createAdInquiry: builder.mutation<
      { ok: true },
      { name: string; phone: string; businessName: string; placement?: AdPlacement; message?: string }
    >({
      query: (body) => ({ url: "/sponsored/inquiries", method: "POST", body }),
      invalidatesTags: ["Admin"],
    }),

    getCampaigns: builder.query<AdminCampaign[], void>({
      query: () => ({ url: "/sponsored/admin/campaigns" }),
      transformResponse: (r) => unwrap<AdminCampaign[]>(r),
      providesTags: ["Admin"],
    }),
    createCampaign: builder.mutation<AdminCampaign, Partial<CampaignInput>>({
      query: (body) => ({ url: "/sponsored/admin/campaigns", method: "POST", body }),
      invalidatesTags: ["Admin", "Sponsored"],
    }),
    updateCampaign: builder.mutation<AdminCampaign, Partial<CampaignInput> & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/sponsored/admin/campaigns/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Admin", "Sponsored"],
    }),
    deleteCampaign: builder.mutation<{ ok: true }, number>({
      query: (id) => ({ url: `/sponsored/admin/campaigns/${id}`, method: "DELETE" }),
      invalidatesTags: ["Admin", "Sponsored"],
    }),
    getAdInquiries: builder.query<AdInquiry[], void>({
      query: () => ({ url: "/sponsored/admin/inquiries" }),
      transformResponse: (r) => unwrap<AdInquiry[]>(r),
      providesTags: ["Admin"],
    }),
    updateAdInquiry: builder.mutation<AdInquiry, { id: number; status: AdInquiryStatus }>({
      query: ({ id, status }) => ({ url: `/sponsored/admin/inquiries/${id}`, method: "PATCH", body: { status } }),
      invalidatesTags: ["Admin"],
    }),
    updateAdSettings: builder.mutation<AdSettings, Partial<AdSettings>>({
      query: (body) => ({ url: "/sponsored/admin/settings", method: "PATCH", body }),
      invalidatesTags: ["Sponsored"],
    }),
  }),
});

export const {
  useGetSponsoredQuery,
  useGetAdInfoQuery,
  useCreateAdInquiryMutation,
  useGetCampaignsQuery,
  useCreateCampaignMutation,
  useUpdateCampaignMutation,
  useDeleteCampaignMutation,
  useGetAdInquiriesQuery,
  useUpdateAdInquiryMutation,
  useUpdateAdSettingsMutation,
} = sponsoredApi;

/** Fire-and-forget tap counter; keepalive lets it finish while the dialer opens. */
export function trackSponsored(id: number, event: "call" | "link") {
  try {
    void fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/sponsored/${id}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* never block the call */
  }
}
