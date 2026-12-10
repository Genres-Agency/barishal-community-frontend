import { baseApi } from "@/redux/api/baseApi";

export type NoticeSeverity = "INFO" | "WARNING" | "EMERGENCY";

export interface PendingNotice {
  id: number;
  titleBn: string;
  contentBn: string;
  sourceOrganization: string;
  severity: NoticeSeverity;
  actionUrl?: string | null;
  sourceUrl?: string | null;
  publishedAt?: string | null;
  expiresAt?: string | null;
  isPinned: boolean;
  createdAt: string;
  feedSource?: { id: number; name: string } | null;
}

export interface NoticeFeedSource {
  id: number;
  name: string;
  nameBn: string;
  kind: "GOOGLE_NEWS_RSS" | "RSS";
  url: string;
  enabled: boolean;
  autoPublish: boolean;
  expireAfterDays: number;
  lastRunAt?: string | null;
  lastSuccessAt?: string | null;
  lastError?: string | null;
  lastNewCount: number;
  _count?: { notices: number };
}

export interface SourceRunResult {
  sourceId: number;
  name: string;
  fetched: number;
  created: number;
  published: number;
  queued: number;
  skipped: number;
  error?: string;
}

export interface ReviewPatch {
  titleBn?: string;
  contentBn?: string;
  severity?: NoticeSeverity;
  isPinned?: boolean;
}

const unwrap = <T,>(res: any): T => (res && typeof res === "object" && "data" in res && !Array.isArray(res) ? res.data : res);

export const noticeIngestApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPendingNotices: builder.query<PendingNotice[], void>({
      query: () => ({ url: "/notice-ingest/pending" }),
      transformResponse: (r) => unwrap<PendingNotice[]>(r),
      providesTags: ["Admin"],
    }),
    getFeedSources: builder.query<NoticeFeedSource[], void>({
      query: () => ({ url: "/notice-ingest/sources" }),
      transformResponse: (r) => unwrap<NoticeFeedSource[]>(r),
      providesTags: ["Admin"],
    }),
    approveNotice: builder.mutation<unknown, { id: number } & ReviewPatch>({
      query: ({ id, ...body }) => ({ url: `/notice-ingest/notices/${id}/approve`, method: "PATCH", body }),
      invalidatesTags: ["Admin", "Services"],
    }),
    rejectNotice: builder.mutation<unknown, number>({
      query: (id) => ({ url: `/notice-ingest/notices/${id}/reject`, method: "PATCH" }),
      invalidatesTags: ["Admin"],
    }),
    runAllFeeds: builder.mutation<SourceRunResult[] | { skipped: string }, void>({
      query: () => ({ url: "/notice-ingest/run", method: "POST" }),
      transformResponse: (r) => unwrap<SourceRunResult[] | { skipped: string }>(r),
      invalidatesTags: ["Admin", "Services"],
    }),
    updateFeedSource: builder.mutation<unknown, { id: number; enabled?: boolean; autoPublish?: boolean; expireAfterDays?: number }>({
      query: ({ id, ...body }) => ({ url: `/notice-ingest/sources/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Admin"],
    }),
  }),
});

export const {
  useGetPendingNoticesQuery,
  useGetFeedSourcesQuery,
  useApproveNoticeMutation,
  useRejectNoticeMutation,
  useRunAllFeedsMutation,
  useUpdateFeedSourceMutation,
} = noticeIngestApi;
