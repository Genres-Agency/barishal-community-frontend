import { baseApi } from "@/redux/api/baseApi";

/**
 * Generic admin editing calls for the directory sections (healthcare, transit, services).
 * `path` is the API path after /api, e.g. "transit/admin/operators/3".
 * Every write refreshes the public lists too, so a change shows on the site at once.
 */
const DIRECTORY_TAGS = ["Healthcare", "Transit", "Services"] as const;

export const adminRecordsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    adminRecords: builder.query<any[], string>({
      query: (path) => ({ url: `/${path}` }),
      providesTags: [...DIRECTORY_TAGS],
    }),
    adminRecordSave: builder.mutation<unknown, { path: string; method: "POST" | "PATCH"; body: Record<string, unknown> }>({
      query: ({ path, method, body }) => ({ url: `/${path}`, method, body }),
      invalidatesTags: [...DIRECTORY_TAGS],
    }),
    adminRecordDelete: builder.mutation<unknown, string>({
      query: (path) => ({ url: `/${path}`, method: "DELETE" }),
      invalidatesTags: [...DIRECTORY_TAGS],
    }),
  }),
});

export const { useAdminRecordsQuery, useAdminRecordSaveMutation, useAdminRecordDeleteMutation } = adminRecordsApi;
