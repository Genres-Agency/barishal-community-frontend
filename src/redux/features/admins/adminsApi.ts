import { baseApi } from "@/redux/api/baseApi";

export type AccountRole = "SUPER_ADMIN" | "ADMIN" | "USER";

export interface Account {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  role: AccountRole;
  createdAt: string;
}

const unwrap = <T,>(r: any): T => (r && typeof r === "object" && !Array.isArray(r) && "data" in r ? r.data : r);

export const adminsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAccounts: builder.query<Account[], void>({
      query: () => ({ url: "/users/admins" }),
      transformResponse: (r) => unwrap<Account[]>(r),
      providesTags: ["Admin"],
    }),
    /** Super admin only. Creates an ADMIN account. */
    createAdmin: builder.mutation<Account, { email: string; firstName: string; lastName: string; password: string }>({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
      invalidatesTags: ["Admin"],
    }),
    /** Super admin only. ADMIN grants access, USER revokes it. */
    setAccountRole: builder.mutation<Account, { id: number; role: "ADMIN" | "USER" }>({
      query: ({ id, role }) => ({ url: `/users/${id}/role`, method: "PATCH", body: { role } }),
      invalidatesTags: ["Admin"],
    }),
    /** Super admin only. */
    deleteAccount: builder.mutation<unknown, number>({
      query: (id) => ({ url: `/users/${id}`, method: "DELETE" }),
      invalidatesTags: ["Admin"],
    }),
  }),
});

export const { useGetAccountsQuery, useCreateAdminMutation, useSetAccountRoleMutation, useDeleteAccountMutation } = adminsApi;
