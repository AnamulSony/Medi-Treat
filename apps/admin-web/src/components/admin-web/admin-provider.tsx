"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

import {
  apiRequest,
  type ApiAuthUser,
  type ApiCareRequest,
  type ApiHomepageMedia,
  type ApiHomepageHeroMediaItem,
  type ApiHomepageImageSlot,
  type ApiProvider,
  type ApiTokenResponse,
} from "@/lib/api";

export type AdminRole = "admin" | "user" | "doctor" | "support_member";
export type RequestStatus =
  | "submitted"
  | "approved"
  | "assigned"
  | "on_the_way"
  | "arrived"
  | "in_service"
  | "completed"
  | "rejected"
  | "cancelled";

export type AdminUser = {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  status: "active" | "pending";
};

export type AdminRequest = {
  id: string;
  patientName: string;
  careType: string;
  location: string;
  budget: string;
  visitWindow: string;
  status: RequestStatus;
  finalPrice: string;
  assignedDoctorId: string;
  assignedSupportId: string;
  adminNote: string;
  assignmentId: string;
  conditionNote: string;
};

export type AdminHomepageHeroMediaItem = ApiHomepageHeroMediaItem;
export type AdminHomepageImageSlot = ApiHomepageImageSlot;

export type AdminHomepageMedia = {
  heroMedia: AdminHomepageHeroMediaItem[];
  serviceImages: AdminHomepageImageSlot[];
  trustImages: AdminHomepageImageSlot[];
  updatedAt: string;
};

type AdminContextValue = {
  authUser: AdminUser | null;
  users: AdminUser[];
  providers: AdminProviderOption[];
  requests: AdminRequest[];
  homepageMedia: AdminHomepageMedia | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  signIn: (payload: { email: string; password: string }) => Promise<string | null>;
  signOut: () => void;
  createAdmin: (payload: { fullName: string; email: string; password: string }) => Promise<string | null>;
  saveUser: (
    userId: string,
    payload: Partial<Pick<AdminUser, "fullName" | "email" | "role" | "status">>,
  ) => Promise<string | null>;
  updateUserRole: (userId: string, role: AdminRole) => Promise<string | null>;
  updateRequest: (
    requestId: string,
    payload: Partial<
      Pick<
        AdminRequest,
        | "patientName"
        | "careType"
        | "location"
        | "budget"
        | "visitWindow"
        | "status"
        | "finalPrice"
        | "assignedDoctorId"
        | "assignedSupportId"
        | "adminNote"
      >
    >,
  ) => void;
  saveRequest: (
    requestId: string,
    payload?: Partial<
      Pick<
        AdminRequest,
        | "patientName"
        | "careType"
        | "location"
        | "budget"
        | "visitWindow"
        | "status"
        | "finalPrice"
        | "assignedDoctorId"
        | "assignedSupportId"
        | "adminNote"
      >
    >,
  ) => Promise<string | null>;
  assignRequest: (
    requestId: string,
    payload?: Partial<Pick<AdminRequest, "assignedDoctorId" | "assignedSupportId" | "adminNote">>,
  ) => Promise<string | null>;
  saveHomepageMedia: (payload: {
    heroMedia: AdminHomepageHeroMediaItem[];
    serviceImages: AdminHomepageImageSlot[];
    trustImages: AdminHomepageImageSlot[];
  }) => Promise<string | null>;
  deleteRequest: (requestId: string) => Promise<string | null>;
  deleteUser: (userId: string) => Promise<string | null>;
  refreshData: () => Promise<void>;
};

export type AdminProviderOption = {
  id: string;
  fullName: string;
  role: "doctor" | "helper";
  verificationStatus: string;
  availabilityStatus: string;
};

const AUTH_STORAGE_KEY = "medi-treat-admin-token";

const AdminContext = createContext<AdminContextValue | null>(null);

function formatCurrency(value: number | string | null) {
  if (value === null || value === "") {
    return "";
  }

  const numeric = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(numeric)) {
    return String(value);
  }

  return `BDT ${numeric.toLocaleString()}`;
}

function mapUser(user: ApiAuthUser): AdminUser {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

function mapProvider(provider: ApiProvider): AdminProviderOption {
  return {
    id: provider.id,
    fullName: provider.full_name,
    role: provider.role,
    verificationStatus: provider.verification_status,
    availabilityStatus: provider.availability_status,
  };
}

function mapRequest(request: ApiCareRequest): AdminRequest {
  const doctorId = request.assignment?.doctor.id ?? "";
  const helperId = request.assignment?.helper.id ?? "";
  const supportedStatus: RequestStatus =
    request.status === "submitted" ||
    request.status === "approved" ||
    request.status === "assigned" ||
    request.status === "on_the_way" ||
    request.status === "arrived" ||
    request.status === "in_service" ||
    request.status === "completed" ||
    request.status === "rejected" ||
    request.status === "cancelled"
      ? request.status
      : "submitted";

  return {
    id: request.id,
    patientName: request.patient_name,
    careType: request.care_type,
    location: request.location_text,
    budget: formatCurrency(request.offered_budget),
    visitWindow: request.preferred_time,
    status: supportedStatus,
    finalPrice: formatCurrency(request.final_price),
    assignedDoctorId: doctorId,
    assignedSupportId: helperId,
    adminNote: request.admin_note ?? "",
    assignmentId: request.assignment_id ?? "",
    conditionNote: request.condition_note ?? "",
  };
}

function mapHomepageMedia(media: ApiHomepageMedia): AdminHomepageMedia {
  return {
    heroMedia: media.hero_media,
    serviceImages: media.service_images,
    trustImages: media.trust_images,
    updatedAt: media.updated_at,
  };
}

function parseCurrencyInput(value: string) {
  const numeric = Number(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

function getStoredToken() {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(AUTH_STORAGE_KEY);
}

function storeToken(token: string | null) {
  if (typeof window === "undefined") {
    return;
  }

  if (token) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, token);
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function AdminProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [authUser, setAuthUser] = useState<AdminUser | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [providers, setProviders] = useState<AdminProviderOption[]>([]);
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [homepageMedia, setHomepageMedia] = useState<AdminHomepageMedia | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const refreshData = useCallback(async (nextToken?: string | null) => {
    const accessToken = nextToken ?? token ?? getStoredToken();
    if (!accessToken) {
      setUsers([]);
      setProviders([]);
      setRequests([]);
      setHomepageMedia(null);
      return;
    }

    const [me, allUsers, allRequests, allProviders, media] = await Promise.all([
      apiRequest<ApiAuthUser>("/auth/me", { token: accessToken }),
      apiRequest<ApiAuthUser[]>("/admin/users", { token: accessToken }),
      apiRequest<ApiCareRequest[]>("/care-requests", { token: accessToken }),
      apiRequest<ApiProvider[]>("/providers", { token: accessToken }),
      apiRequest<ApiHomepageMedia>("/admin/homepage-media", { token: accessToken }),
    ]);

    setAuthUser(mapUser(me));
    setUsers(allUsers.map(mapUser));
    setRequests(allRequests.map(mapRequest));
    setProviders(allProviders.map(mapProvider));
    setHomepageMedia(mapHomepageMedia(media));
  }, [token]);

  useEffect(() => {
    const boot = async () => {
      const storedToken = getStoredToken();
      if (!storedToken) {
        setIsInitializing(false);
        return;
      }

      try {
        setToken(storedToken);
        await refreshData(storedToken);
      } catch {
        storeToken(null);
        setToken(null);
        setAuthUser(null);
      } finally {
        setIsInitializing(false);
      }
    };

    void boot();
  }, [refreshData]);

  const signIn = async ({ email, password }: { email: string; password: string }) => {
    if (!email.trim() || !password.trim()) {
      return "Email and password are required.";
    }

    try {
      const response = await apiRequest<ApiTokenResponse>("/auth/admin/sign-in", {
        method: "POST",
        body: {
          email,
          password,
        },
      });
      storeToken(response.access_token);
      setToken(response.access_token);
      setAuthUser(mapUser(response.user));
      await refreshData(response.access_token);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to sign in";
    }
  };

  const signOut = () => {
    storeToken(null);
    setToken(null);
    setAuthUser(null);
    setUsers([]);
    setProviders([]);
    setRequests([]);
    setHomepageMedia(null);
  };

  const createAdmin = async ({ fullName, email, password }: { fullName: string; email: string; password: string }) => {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      return "All admin fields are required.";
    }

    try {
      const accessToken = token ?? getStoredToken();
      await apiRequest<ApiAuthUser>("/admin/users/admin", {
        method: "POST",
        token: accessToken,
        body: {
          full_name: fullName,
          email,
          password,
        },
      });
      await refreshData(accessToken);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to create admin";
    }
  };

  const updateUserRole = async (userId: string, role: AdminRole) => {
    try {
      const accessToken = token ?? getStoredToken();
      await apiRequest<ApiAuthUser>(`/admin/users/${userId}/role`, {
        method: "PATCH",
        token: accessToken,
        body: { role },
      });
      await refreshData(accessToken);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to update user role";
    }
  };

  const saveUser = async (
    userId: string,
    payload: Partial<Pick<AdminUser, "fullName" | "email" | "role" | "status">>,
  ) => {
    try {
      const accessToken = token ?? getStoredToken();
      await apiRequest<ApiAuthUser>(`/admin/users/${userId}`, {
        method: "PATCH",
        token: accessToken,
        body: {
          full_name: payload.fullName,
          email: payload.email,
          role: payload.role,
          status: payload.status,
        },
      });
      await refreshData(accessToken);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to save user";
    }
  };

  const updateRequest = (
    requestId: string,
    payload: Partial<
      Pick<
        AdminRequest,
        "patientName" | "careType" | "location" | "budget" | "visitWindow" | "status" | "finalPrice" | "assignedDoctorId" | "assignedSupportId" | "adminNote"
      >
    >,
  ) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === requestId
          ? {
              ...request,
              ...payload,
            }
          : request,
      ),
    );
  };

  const saveRequest = async (
    requestId: string,
    payload?: Partial<
      Pick<
        AdminRequest,
        "patientName" | "careType" | "location" | "budget" | "visitWindow" | "status" | "finalPrice" | "assignedDoctorId" | "assignedSupportId" | "adminNote"
      >
    >,
  ) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request) {
      return "Request not found";
    }

    const nextRequest = payload ? { ...request, ...payload } : request;

    const offeredBudget = parseCurrencyInput(nextRequest.budget);
    if (offeredBudget === null) {
      return "Budget offer must be a valid number";
    }

    try {
      const accessToken = token ?? getStoredToken();
      await apiRequest<ApiCareRequest>(`/admin/care-requests/${requestId}`, {
        method: "PATCH",
        token: accessToken,
        body: {
          patient_name: nextRequest.patientName,
          care_type: nextRequest.careType,
          offered_budget: offeredBudget,
          preferred_time: nextRequest.visitWindow,
          location_text: nextRequest.location,
          status: nextRequest.status,
          final_price: parseCurrencyInput(nextRequest.finalPrice),
          admin_note: nextRequest.adminNote,
        },
      });
      await refreshData(accessToken);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to save request";
    }
  };

  const assignRequest = async (
    requestId: string,
    payload?: Partial<Pick<AdminRequest, "assignedDoctorId" | "assignedSupportId" | "adminNote">>,
  ) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request) {
      return "Request not found";
    }

    const nextRequest = payload ? { ...request, ...payload } : request;

    if (!nextRequest.assignedDoctorId || !nextRequest.assignedSupportId) {
      return "Select both doctor and support member before assigning";
    }

    try {
      const accessToken = token ?? getStoredToken();
      if (request.assignmentId) {
        await apiRequest(`/admin/assignments/${request.assignmentId}`, {
          method: "PATCH",
          token: accessToken,
          body: {
            doctor_id: nextRequest.assignedDoctorId,
            helper_id: nextRequest.assignedSupportId,
            admin_note: nextRequest.adminNote || null,
          },
        });
      } else {
        await apiRequest(`/admin/assignments`, {
          method: "POST",
          token: accessToken,
          body: {
            care_request_id: requestId,
            doctor_id: nextRequest.assignedDoctorId,
            helper_id: nextRequest.assignedSupportId,
            admin_note: nextRequest.adminNote || null,
          },
        });
      }
      await refreshData(accessToken);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : request.assignmentId ? "Unable to update team" : "Unable to assign team";
    }
  };

  const deleteRequest = async (requestId: string) => {
    try {
      const accessToken = token ?? getStoredToken();
      await apiRequest(`/admin/care-requests/${requestId}`, {
        method: "DELETE",
        token: accessToken,
      });
      await refreshData(accessToken);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to delete request";
    }
  };

  const saveHomepageMedia = async (payload: {
    heroMedia: AdminHomepageHeroMediaItem[];
    serviceImages: AdminHomepageImageSlot[];
    trustImages: AdminHomepageImageSlot[];
  }) => {
    try {
      const accessToken = token ?? getStoredToken();
      const response = await apiRequest<ApiHomepageMedia>("/admin/homepage-media", {
        method: "PATCH",
        token: accessToken,
        body: {
          hero_media: payload.heroMedia,
          service_images: payload.serviceImages,
          trust_images: payload.trustImages,
        },
      });
      setHomepageMedia(mapHomepageMedia(response));
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to save homepage media";
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      const accessToken = token ?? getStoredToken();
      await apiRequest(`/admin/users/${userId}`, {
        method: "DELETE",
        token: accessToken,
      });
      await refreshData(accessToken);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to delete user";
    }
  };

  return (
    <AdminContext.Provider
      value={{
        authUser,
        users,
        providers,
        requests,
        homepageMedia,
        isAuthenticated: Boolean(authUser),
        isInitializing,
        signIn,
        signOut,
        createAdmin,
        saveUser,
        updateUserRole,
        updateRequest,
        saveRequest,
        assignRequest,
        saveHomepageMedia,
        deleteRequest,
        deleteUser,
        refreshData: async () => refreshData(),
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdminApp() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdminApp must be used inside AdminProvider");
  }

  return context;
}
