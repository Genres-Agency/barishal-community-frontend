import { baseApi } from "@/redux/api/baseApi";

export type NewsSeverity = "INFO" | "WARNING" | "EMERGENCY";

export interface TopNewsItem {
  id: number;
  title: string;
  url: string;
  publisher: string;
  publishedAt: string;
  coverage: number;
  otherPublishers: string[];
  severity: NewsSeverity;
  pinned: boolean;
}

export interface TopNewsResponse {
  mode: "autopilot" | "manual" | "autopilot-fallback";
  count: number;
  updatedAt: string | null;
  items: TopNewsItem[];
}

export type NewsStatus = "CANDIDATE" | "FEATURED" | "HIDDEN";

export interface AdminNewsStory {
  id: number;
  title: string;
  url: string;
  publisher: string;
  publishedAt: string;
  coverage: number;
  isCivic: boolean;
  isSensitive: boolean;
  severity: NewsSeverity;
  status: NewsStatus;
  pinned: boolean;
  score: number;
}

export interface NewsSettings {
  autopilot: boolean;
  count: number;
}

const unwrap = <T,>(res: any): T => (res && typeof res === "object" && "data" in res && !("items" in res) && !("autopilot" in res) ? res.data : res);

export const newsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTopNews: builder.query<TopNewsResponse, void>({
      query: () => ({ url: "/news/top" }),
      transformResponse: (r) => unwrap<TopNewsResponse>(r),
      providesTags: ["Services"],
    }),
    getNewsStories: builder.query<AdminNewsStory[], void>({
      query: () => ({ url: "/news/admin/stories" }),
      transformResponse: (r) => unwrap<AdminNewsStory[]>(r),
      providesTags: ["Admin"],
    }),
    updateNewsStory: builder.mutation<unknown, { id: number; status?: NewsStatus; pinned?: boolean }>({
      query: ({ id, ...body }) => ({ url: `/news/admin/stories/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Admin", "Services"],
    }),
    getNewsSettings: builder.query<NewsSettings, void>({
      query: () => ({ url: "/news/admin/settings" }),
      transformResponse: (r) => unwrap<NewsSettings>(r),
      providesTags: ["Admin"],
    }),
    updateNewsSettings: builder.mutation<NewsSettings, Partial<NewsSettings>>({
      query: (body) => ({ url: "/news/admin/settings", method: "PATCH", body }),
      invalidatesTags: ["Admin", "Services"],
    }),
  }),
});

export const {
  useGetTopNewsQuery,
  useGetNewsStoriesQuery,
  useUpdateNewsStoryMutation,
  useGetNewsSettingsQuery,
  useUpdateNewsSettingsMutation,
} = newsApi;
