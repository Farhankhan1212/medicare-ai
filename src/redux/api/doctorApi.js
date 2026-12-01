
import { tagTypes } from "../tag-types";
import { baseApi } from "./baseApi";

const DOC_URL = "/doctor";

export const doctorApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getDoctors: build.query({
      query: (arg) => ({
        url: DOC_URL,
        method: "GET",
        params: arg,
      }),

      transformResponse: (response) => {
        const payload = response?.data ?? response;

        return {
          doctors: Array.isArray(payload?.data)
            ? payload.data
            : Array.isArray(payload)
              ? payload
              : [],

          meta: payload?.meta ?? response?.meta ?? null,
        };
      },

      providesTags: [tagTypes.doctor],
    }),

    getAdminDoctors: build.query({
      query: (arg) => ({
        url: `${DOC_URL}/admin/list`,
        method: "GET",
        params: arg,
      }),

      transformResponse: (response) => {
        const payload = response?.data ?? response;

        return {
          doctors: Array.isArray(payload?.data)
            ? payload.data
            : Array.isArray(payload)
              ? payload
              : [],

          meta: payload?.meta ?? response?.meta ?? null,
        };
      },

      providesTags: [tagTypes.doctor],
    }),

    setDoctorApproval: build.mutation({
      query: ({ id, approved }) => ({
        url: `${DOC_URL}/${id}/approval`,
        method: "PATCH",
        data: { approved },
      }),

      invalidatesTags: [tagTypes.doctor],
    }),

    getDoctor: build.query({
      query: (id) => ({
        url: `${DOC_URL}/${id}`,
        method: "GET",
      }),

      providesTags: [tagTypes.doctor],
    }),

    updateDoctor: build.mutation({
      query: ({ data, id }) => ({
        url: `${DOC_URL}/${id}`,
        method: "PATCH",
        data,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }),

      invalidatesTags: [tagTypes.doctor],
    }),
  }),
});

export const {
  useGetDoctorsQuery,
  useGetDoctorQuery,
  useUpdateDoctorMutation,
  useGetAdminDoctorsQuery,
  useSetDoctorApprovalMutation,
} = doctorApi;
