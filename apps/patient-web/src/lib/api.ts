"use client";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "/backend";

export type ApiAuthUser = {
  id: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  role: "admin" | "user" | "doctor" | "support_member";
  status: "active" | "pending";
};

export type ApiTokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: ApiAuthUser;
};

export type ApiCareRequest = {
  id: string;
  patient_name: string;
  care_type: string;
  offered_budget: number | string;
  preferred_time: string;
  duration_hours: number;
  condition_note: string | null;
  location_text: string;
  status:
    | "submitted"
    | "approved"
    | "assigned"
    | "accepted"
    | "on_the_way"
    | "arrived"
    | "in_service"
    | "completed"
    | "rejected"
    | "cancelled";
  patient_visible_status: string;
  final_price: number | string | null;
  admin_note: string | null;
  review_status: string;
  review_note: string | null;
  assignment_id: string | null;
  assignment: {
    id: string;
    doctor_status: string;
    helper_status: string;
    assignment_status: string;
    admin_note: string | null;
    doctor: { id: string; full_name: string; phone: string; role: string };
    helper: { id: string; full_name: string; phone: string; role: string };
  } | null;
};

export type ApiHomepageHeroMediaItem = {
  type: "image" | "video";
  src: string;
  poster: string | null;
};

export type ApiHomepageImageSlot = {
  id: string;
  src: string;
};

export type ApiHomepageMedia = {
  hero_media: ApiHomepageHeroMediaItem[];
  service_images: ApiHomepageImageSlot[];
  trust_images: ApiHomepageImageSlot[];
  updated_at: string;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  token?: string | null;
  body?: unknown;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the API server. Start the backend and try again.");
  }

  if (!response.ok) {
    let message = "Request failed";
    try {
      const payload = (await response.json()) as { detail?: string };
      message = payload.detail ?? message;
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}
