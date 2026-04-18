"use client";

import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";

import { apiRequest, type ApiAuthUser, type ApiCareRequest, type ApiTokenResponse } from "@/lib/api";

export type CareStatus =
  | "submitted"
  | "approved"
  | "assigned"
  | "on_the_way"
  | "arrived"
  | "in_service"
  | "completed";

export type VisitCategory = "Upcoming" | "Completed" | "Canceled";

export type DoctorProfile = {
  id: string;
  name: string;
  role: string;
  specialty: string;
  rating: number;
  reviews: number;
  tint: string;
  fee: string;
  about: string;
  location: string;
  nextSlot: string;
};

export type ScheduledVisit = {
  id: string;
  title: string;
  doctorId: string;
  doctorName: string;
  helperName: string;
  careType: string;
  dateLabel: string;
  timeLabel: string;
  status: VisitCategory;
};

export type ActiveRequest = {
  id: string;
  careType: string;
  condition: string;
  location: string;
  visitWindow: string;
  duration: string;
  budget: string;
  note: string;
  status: CareStatus;
  etaMinutes: number;
  doctorId: string;
  doctorName: string;
  helperName: string;
};

type RequestPayload = {
  careType: string;
  condition: string;
  location: string;
  visitWindow: string;
  duration: string;
  budget: string;
  note: string;
};

export type AuthMode = "sign_in" | "sign_up";

export type AuthUser = {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
};

type PatientPortalContextValue = {
  doctors: DoctorProfile[];
  selectedDoctorId: string;
  activeRequest: ActiveRequest | null;
  visits: ScheduledVisit[];
  symptomTags: string[];
  authUser: AuthUser | null;
  authModalOpen: boolean;
  authMode: AuthMode;
  isAuthenticated: boolean;
  chooseDoctor: (doctorId: string) => void;
  submitCareRequest: (payload: RequestPayload) => Promise<string | null>;
  refreshCareRequests: () => Promise<void>;
  rescheduleVisit: (visitId: string) => void;
  cancelVisit: (visitId: string) => void;
  openAuthModal: (mode?: AuthMode) => void;
  closeAuthModal: () => void;
  setAuthMode: (mode: AuthMode) => void;
  signIn: (payload: { phone: string; password: string }) => Promise<string | null>;
  signUp: (payload: { fullName: string; phone: string; email?: string; password: string }) => Promise<string | null>;
  signOut: () => void;
  isInitializing: boolean;
};

const STORAGE_KEY = "medi-treat-patient-web";
const AUTH_STORAGE_KEY = "medi-treat-patient-web-token";
const REQUEST_REFRESH_INTERVAL_MS = 15000;

const doctorsSeed: DoctorProfile[] = [
  {
    id: "chris",
    name: "Dr. Chris Frazier",
    role: "Lead doctor",
    specialty: "Orthopedic recovery",
    rating: 5,
    reviews: 142,
    tint: "bg-rose-100",
    fee: "$52",
    about:
      "Focused on post-surgery follow-up, mobility checks, and wound progress after orthopedic procedures.",
    location: "Lotus Medical Center, Banani, Dhaka",
    nextSlot: "Today, 10:30 AM",
  },
  {
    id: "viola",
    name: "Dr. Viola Dunn",
    role: "Recovery specialist",
    specialty: "Post-operative therapy",
    rating: 4.9,
    reviews: 124,
    tint: "bg-amber-100",
    fee: "$58",
    about:
      "Supports patients after abdominal and soft-tissue surgery with calm home follow-ups and therapy guidance.",
    location: "City Post-Surgery Unit, Gulshan, Dhaka",
    nextSlot: "Today, 1:15 PM",
  },
  {
    id: "charlie",
    name: "Dr. Charlie Black",
    role: "Cardiac follow-up doctor",
    specialty: "Cardiac recovery",
    rating: 4.8,
    reviews: 97,
    tint: "bg-indigo-100",
    fee: "$61",
    about:
      "Monitors recovery after cardiac procedures with structured check-ins and home guidance for caregivers.",
    location: "Heart Care Pavilion, Dhanmondi, Dhaka",
    nextSlot: "Tomorrow, 9:00 AM",
  },
];

const defaultState = {
  doctors: doctorsSeed,
  selectedDoctorId: "chris",
  symptomTags: ["Pain check", "Wound dressing", "Mobility help", "Vitals review"],
  authUser: null as AuthUser | null,
};

const PatientPortalContext = createContext<PatientPortalContextValue | null>(null);

function loadPortalState() {
  if (typeof window === "undefined") {
    return defaultState;
  }

  try {
    const rawState = window.localStorage.getItem(STORAGE_KEY);
    if (!rawState) {
      return defaultState;
    }

    const parsed = JSON.parse(rawState) as {
      doctors?: DoctorProfile[];
      selectedDoctorId?: string;
      authUser?: AuthUser | null;
    };

    return {
      doctors: parsed.doctors?.length ? parsed.doctors : defaultState.doctors,
      selectedDoctorId: parsed.selectedDoctorId ?? defaultState.selectedDoctorId,
      symptomTags: defaultState.symptomTags,
      authUser: parsed.authUser ?? defaultState.authUser,
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return defaultState;
  }
}

function mapAuthUser(user: ApiAuthUser): AuthUser {
  return {
    id: user.id,
    fullName: user.full_name,
    phone: user.phone ?? "",
    email: user.email ?? "",
  };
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

function normalizeCareStatus(status: string): CareStatus | null {
  if (status === "accepted" || status === "partially_accepted") {
    return "assigned";
  }

  if (
    status === "submitted" ||
    status === "approved" ||
    status === "assigned" ||
    status === "on_the_way" ||
    status === "arrived" ||
    status === "in_service" ||
    status === "completed"
  ) {
    return status;
  }

  return null;
}

function formatCurrency(value: number | string | null) {
  if (value === null || value === "") {
    return "Pending";
  }

  const numeric = typeof value === "number" ? value : Number(value);
  if (Number.isFinite(numeric)) {
    return `BDT ${numeric.toLocaleString()}`;
  }

  return String(value);
}

function parseVisitWindow(visitWindow: string) {
  const [dateLabel, ...timeParts] = visitWindow.split(",");
  return {
    dateLabel: dateLabel?.trim() || visitWindow,
    timeLabel: timeParts.join(",").trim() || "To be confirmed",
  };
}

function inferEtaMinutes(status: CareStatus) {
  if (status === "submitted" || status === "approved" || status === "assigned") {
    return 0;
  }
  if (status === "on_the_way") {
    return 35;
  }
  if (status === "arrived") {
    return 5;
  }
  if (status === "in_service") {
    return 0;
  }
  return 0;
}

function buildStatusNote(request: ApiCareRequest, normalizedStatus: CareStatus) {
  if (normalizedStatus === "submitted") {
    return "Your request is waiting for admin approval.";
  }
  if (normalizedStatus === "approved") {
    return request.admin_note || "Admin approved the request and the care team assignment is being prepared.";
  }
  if (normalizedStatus === "assigned") {
    return request.admin_note || "A doctor and helper have been assigned and will update the next service step.";
  }
  if (normalizedStatus === "on_the_way") {
    return "The assigned team is on the way to the patient location.";
  }
  if (normalizedStatus === "arrived") {
    return "The care team has arrived and is preparing to start the visit.";
  }
  if (normalizedStatus === "in_service") {
    return "The visit is currently in progress.";
  }
  return "The visit is completed and saved in your service history.";
}

function findDoctorSeedId(doctorName: string, selectedDoctorId: string) {
  const match = doctorsSeed.find((doctor) => doctor.name.toLowerCase() === doctorName.toLowerCase());
  return match?.id ?? selectedDoctorId;
}

function mapRequestToActiveRequest(request: ApiCareRequest, selectedDoctorId: string): ActiveRequest | null {
  const normalizedStatus = normalizeCareStatus(request.patient_visible_status || request.status);
  if (!normalizedStatus || normalizedStatus === "completed") {
    return null;
  }

  const doctorName = request.assignment?.doctor.full_name ?? "Awaiting doctor assignment";
  const helperName = request.assignment?.helper.full_name ?? "Awaiting helper assignment";

  return {
    id: request.id,
    careType: request.care_type,
    condition: request.condition_note || "No condition details were added to this request.",
    location: request.location_text,
    visitWindow: request.preferred_time,
    duration: `${request.duration_hours} hour${request.duration_hours > 1 ? "s" : ""}`,
    budget: formatCurrency(request.final_price ?? request.offered_budget),
    note: buildStatusNote(request, normalizedStatus),
    status: normalizedStatus,
    etaMinutes: inferEtaMinutes(normalizedStatus),
    doctorId: findDoctorSeedId(doctorName, selectedDoctorId),
    doctorName,
    helperName,
  };
}

function mapRequestToVisit(request: ApiCareRequest, selectedDoctorId: string): ScheduledVisit {
  const visitWindow = parseVisitWindow(request.preferred_time);
  const doctorName = request.assignment?.doctor.full_name ?? "Care team pending";
  const helperName = request.assignment?.helper.full_name ?? "Awaiting helper assignment";
  const isCanceled = request.status === "rejected" || request.status === "cancelled";

  return {
    id: request.id,
    title:
      request.status === "completed"
        ? "Completed visit"
        : isCanceled
          ? "Canceled request"
          : "Current care request",
    doctorId: findDoctorSeedId(doctorName, selectedDoctorId),
    doctorName,
    helperName,
    careType: request.care_type,
    dateLabel: visitWindow.dateLabel,
    timeLabel: visitWindow.timeLabel,
    status: request.status === "completed" ? "Completed" : isCanceled ? "Canceled" : "Upcoming",
  };
}

function parseDurationHours(duration: string) {
  const parsed = Number.parseInt(duration.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parseBudgetValue(budget: string) {
  const parsed = Number.parseFloat(budget.replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function PatientPortalProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [portalState] = useState(loadPortalState);
  const [doctors] = useState(portalState.doctors);
  const [selectedDoctorId, setSelectedDoctorId] = useState(portalState.selectedDoctorId);
  const [activeRequest, setActiveRequest] = useState<ActiveRequest | null>(null);
  const [visits, setVisits] = useState<ScheduledVisit[]>([]);
  const [authUser, setAuthUser] = useState<AuthUser | null>(portalState.authUser);
  const [token, setToken] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("sign_in");
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        doctors,
        selectedDoctorId,
        authUser,
      }),
    );
  }, [authUser, doctors, selectedDoctorId]);

  const syncCareRequests = useCallback(
    async (nextToken?: string | null) => {
      const accessToken = nextToken ?? token ?? getStoredToken();
      if (!accessToken) {
        setActiveRequest(null);
        setVisits([]);
        return;
      }

      const requests = await apiRequest<ApiCareRequest[]>("/care-requests/mine", { token: accessToken });
      const nextActiveRequest =
        requests
          .map((request) => mapRequestToActiveRequest(request, selectedDoctorId))
          .find((request): request is ActiveRequest => request !== null) ?? null;

      setActiveRequest(nextActiveRequest);
      setVisits(requests.map((request) => mapRequestToVisit(request, selectedDoctorId)));
    },
    [selectedDoctorId, token],
  );

  const refreshAuthUser = useCallback(
    async (nextToken?: string | null) => {
      const accessToken = nextToken ?? token ?? getStoredToken();
      if (!accessToken) {
        setAuthUser(null);
        return null;
      }

      const user = await apiRequest<ApiAuthUser>("/auth/me", { token: accessToken });
      const mappedUser = mapAuthUser(user);
      setAuthUser(mappedUser);
      return mappedUser;
    },
    [token],
  );

  useEffect(() => {
    const boot = async () => {
      const storedToken = getStoredToken();
      if (!storedToken) {
        setIsInitializing(false);
        return;
      }

      try {
        setToken(storedToken);
        await refreshAuthUser(storedToken);
        await syncCareRequests(storedToken);
      } catch {
        storeToken(null);
        setToken(null);
        setAuthUser(null);
        setActiveRequest(null);
        setVisits([]);
      } finally {
        setIsInitializing(false);
      }
    };

    void boot();
  }, [refreshAuthUser, syncCareRequests]);

  useEffect(() => {
    if (!token && !getStoredToken()) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void syncCareRequests();
    }, REQUEST_REFRESH_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [syncCareRequests, token]);

  const chooseDoctor = (doctorId: string) => {
    setSelectedDoctorId(doctorId);
  };

  const submitCareRequest = async (payload: RequestPayload) => {
    const accessToken = token ?? getStoredToken();
    if (!accessToken || !authUser) {
      return "Sign in before submitting a care request.";
    }

    const durationHours = parseDurationHours(payload.duration);
    if (durationHours === null) {
      return "Expected duration should include at least one hour.";
    }

    const offeredBudget = parseBudgetValue(payload.budget);
    if (offeredBudget === null) {
      return "Budget offer should be a valid number.";
    }

    try {
      await apiRequest<ApiCareRequest>("/care-requests", {
        method: "POST",
        token: accessToken,
        body: {
          patient_name: authUser.fullName,
          care_type: payload.careType,
          offered_budget: offeredBudget,
          preferred_time: payload.visitWindow,
          duration_hours: durationHours,
          condition_note: payload.condition?.trim() ? payload.condition : null,
          location_text: payload.location,
        },
      });
      await syncCareRequests(accessToken);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to submit care request";
    }
  };

  const refreshCareRequests = async () => {
    await syncCareRequests();
  };

  const rescheduleVisit = () => {
    // Schedule editing is intentionally read-only until the scheduling backend is connected.
  };

  const cancelVisit = () => {
    // Cancellation is intentionally read-only until the scheduling backend is connected.
  };

  const openAuthModal = (mode: AuthMode = "sign_in") => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
  };

  const signIn = async ({ phone, password }: { phone: string; password: string }) => {
    if (!phone.trim() || !password.trim()) {
      return "Phone number and password are required.";
    }

    try {
      const response = await apiRequest<ApiTokenResponse>("/auth/patient/sign-in", {
        method: "POST",
        body: {
          phone,
          password,
        },
      });

      storeToken(response.access_token);
      setToken(response.access_token);
      setAuthUser(mapAuthUser(response.user));
      await syncCareRequests(response.access_token);
      setAuthMode("sign_in");
      setAuthModalOpen(false);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to sign in";
    }
  };

  const signUp = async ({
    fullName,
    phone,
    email,
    password,
  }: {
    fullName: string;
    phone: string;
    email?: string;
    password: string;
  }) => {
    if (!fullName.trim() || !phone.trim() || !password.trim()) {
      return "Full name, phone number, and password are required.";
    }

    try {
      const response = await apiRequest<ApiTokenResponse>("/auth/patient/sign-up", {
        method: "POST",
        body: {
          full_name: fullName,
          phone,
          email: email?.trim() ? email : null,
          password,
        },
      });

      storeToken(response.access_token);
      setToken(response.access_token);
      setAuthUser(mapAuthUser(response.user));
      await syncCareRequests(response.access_token);
      setAuthMode("sign_in");
      setAuthModalOpen(false);
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to create account";
    }
  };

  const signOut = () => {
    storeToken(null);
    setToken(null);
    setAuthUser(null);
    setActiveRequest(null);
    setVisits([]);
    setAuthMode("sign_in");
    setAuthModalOpen(false);
  };

  return (
    <PatientPortalContext.Provider
      value={{
        doctors,
        selectedDoctorId,
        activeRequest,
        visits,
        symptomTags: defaultState.symptomTags,
        authUser,
        authModalOpen,
        authMode,
        isAuthenticated: Boolean(authUser),
        chooseDoctor,
        submitCareRequest,
        refreshCareRequests,
        rescheduleVisit,
        cancelVisit,
        openAuthModal,
        closeAuthModal,
        setAuthMode,
        signIn,
        signUp,
        signOut,
        isInitializing,
      }}
    >
      {children}
    </PatientPortalContext.Provider>
  );
}

export function usePatientPortal() {
  const context = useContext(PatientPortalContext);
  if (!context) {
    throw new Error("usePatientPortal must be used within PatientPortalProvider");
  }

  return context;
}

function subscribeToHydration() {
  return () => {};
}

export function useHydrated() {
  return useSyncExternalStore(subscribeToHydration, () => true, () => false);
}
