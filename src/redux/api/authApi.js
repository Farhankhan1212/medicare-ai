
import { setUserInfo } from "../../utils/local-storage";
import { baseApi } from "./baseApi";

const AUTH_URL = "/auth";

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    userLogin: build.mutation({
      query: (loginData) => ({
        url: `${AUTH_URL}/login`,
        method: "POST",
        data: loginData,
      }),

      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const response = (await queryFulfilled).data;

          // axiosInstance already unwraps the HTTP body (body.data), so `response`
          // is { accessToken, user } - NOT { data: { accessToken } }.
          const accessToken = response?.accessToken ?? response?.data?.accessToken;

          if (!accessToken) {
            console.error(
              "Login response did not contain an accessToken:",
              response
            );
            return;
          }

          setUserInfo({ accessToken });
        } catch (error) {
          console.error("Login request failed:", error);
        }
      },
    }),

    patientSignUp: build.mutation({
      query: (data) => ({
        url: "/patient",
        method: "POST",
        data,
      }),
    }),

    doctorSignUp: build.mutation({
      query: (data) => ({
        url: "/doctor",
        method: "POST",
        data,
      }),
    }),

    resetPassword: build.mutation({
      query: (data) => ({
        url: `${AUTH_URL}/reset-password`,
        method: "POST",
        data,
      }),
    }),

    resetConfirm: build.mutation({
      query: (data) => ({
        url: `${AUTH_URL}/reset-password/confirm`,
        method: "POST",
        data,
      }),
    }),
  }),
});

export const {
  useUserLoginMutation,
  useDoctorSignUpMutation,
  usePatientSignUpMutation,
  useResetPasswordMutation,
  useResetConfirmMutation,
} = authApi;
