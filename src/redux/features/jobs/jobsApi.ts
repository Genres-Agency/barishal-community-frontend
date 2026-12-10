import { baseApi } from "@/redux/api/baseApi";

export type JobKind = "GOVERNMENT" | "LOCAL";
export type JobStatus = "PENDING" | "PUBLISHED" | "REJECTED";

/** What the public sees. */
export interface Job {
  id: number;
  kind: JobKind;
  title: string;
  employer: string;
  location: string | null;
  description: string | null;
  salary: string | null;
  vacancies: number | null;
  deadline: string | null;
  howToApply: string | null;
  applyUrl: string | null;
  contactPhone: string | null;
  sourceUrl: string | null;
  sourceName: string | null;
  highlighted: boolean;
  publishedAt: string | null;
  createdAt: string;
}

export interface AdminJob extends Job {
  status: JobStatus;
  paymentRef: string | null;
  submitterName: string | null;
  submitterPhone: string | null;
  flags: string[];
  reviewNote: string | null;
  expiresAt: string | null;
  feedSource: { name: string } | null;
  expired: boolean;
}

export interface JobFeed {
  id: number;
  name: string;
  url: string;
  enabled: boolean;
  expireAfterDays: number;
  lastRunAt: string | null;
  lastError: string | null;
  lastNewCount: number;
}

export type JobSubmission = {
  title: string;
  employer: string;
  location?: string;
  description: string;
  salary?: string;
  vacancies?: number;
  deadline: string;
  howToApply: string;
  contactPhone: string;
  applyUrl?: string;
  submitterName: string;
  submitterPhone: string;
  wantsHighlight?: boolean;
};

export type AdminJobInput = Partial<
  Pick<
    AdminJob,
    | "kind"
    | "status"
    | "title"
    | "employer"
    | "location"
    | "description"
    | "salary"
    | "vacancies"
    | "deadline"
    | "howToApply"
    | "applyUrl"
    | "contactPhone"
    | "highlighted"
    | "paymentRef"
    | "reviewNote"
  >
>;

export const JOB_KIND_LABELS: Record<JobKind, { bn: string; en: string }> = {
  GOVERNMENT: { bn: "সরকারি", en: "Government" },
  LOCAL: { bn: "বেসরকারি", en: "Private" },
};

const unwrap = <T,>(r: any): T => (r && typeof r === "object" && !Array.isArray(r) && "data" in r ? r.data : r);

export const jobsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getJobs: builder.query<{ jobs: Job[]; counts: Record<JobKind, number> }, { kind?: JobKind; q?: string; limit?: number } | void>({
      query: (args) => ({ url: "/jobs", params: Object.fromEntries(Object.entries(args ?? {}).filter(([, v]) => v !== undefined && v !== "")) }),
      transformResponse: (r) => unwrap(r),
      providesTags: ["Jobs"],
      keepUnusedDataFor: 300,
    }),
    submitJob: builder.mutation<{ ok: true }, JobSubmission>({
      query: (body) => ({ url: "/jobs/submit", method: "POST", body }),
      invalidatesTags: ["Admin"],
    }),

    getAdminJobs: builder.query<AdminJob[], { status?: JobStatus; kind?: JobKind }>({
      query: (params) => ({ url: "/jobs/admin/posts", params }),
      transformResponse: (r) => unwrap<AdminJob[]>(r),
      providesTags: ["Admin"],
    }),
    getJobsPendingCount: builder.query<{ pending: number }, void>({
      query: () => ({ url: "/jobs/admin/pending-count" }),
      transformResponse: (r) => unwrap(r),
      providesTags: ["Admin"],
    }),
    createJob: builder.mutation<AdminJob, AdminJobInput>({
      query: (body) => ({ url: "/jobs/admin/posts", method: "POST", body }),
      invalidatesTags: ["Admin", "Jobs"],
    }),
    updateJob: builder.mutation<AdminJob, AdminJobInput & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/jobs/admin/posts/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Admin", "Jobs"],
    }),
    deleteJob: builder.mutation<{ ok: true }, number>({
      query: (id) => ({ url: `/jobs/admin/posts/${id}`, method: "DELETE" }),
      invalidatesTags: ["Admin", "Jobs"],
    }),
    getJobFeeds: builder.query<JobFeed[], void>({
      query: () => ({ url: "/jobs/admin/feeds" }),
      transformResponse: (r) => unwrap<JobFeed[]>(r),
      providesTags: ["Admin"],
    }),
    createJobFeed: builder.mutation<JobFeed, { name: string; url: string; expireAfterDays?: number }>({
      query: (body) => ({ url: "/jobs/admin/feeds", method: "POST", body }),
      invalidatesTags: ["Admin"],
    }),
    updateJobFeed: builder.mutation<JobFeed, Partial<JobFeed> & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/jobs/admin/feeds/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Admin"],
    }),
    deleteJobFeed: builder.mutation<{ ok: true }, number>({
      query: (id) => ({ url: `/jobs/admin/feeds/${id}`, method: "DELETE" }),
      invalidatesTags: ["Admin"],
    }),
    runJobFeeds: builder.mutation<Array<{ feedId: number; name: string; fetched: number; created: number; error?: string }>, void>({
      query: () => ({ url: "/jobs/admin/feeds/run", method: "POST" }),
      invalidatesTags: ["Admin"],
    }),
  }),
});

export const {
  useGetJobsQuery,
  useSubmitJobMutation,
  useGetAdminJobsQuery,
  useGetJobsPendingCountQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,
  useGetJobFeedsQuery,
  useCreateJobFeedMutation,
  useUpdateJobFeedMutation,
  useDeleteJobFeedMutation,
  useRunJobFeedsMutation,
} = jobsApi;

/** Whole days from today (Barishal time) to the deadline; negative once it has passed. */
export function daysLeft(deadline: string | null, now = new Date()): number | null {
  if (!deadline) return null;
  const dhakaDay = (d: Date) => Math.floor((d.getTime() + 6 * 3_600_000) / 86_400_000);
  return dhakaDay(new Date(deadline)) - dhakaDay(now);
}
