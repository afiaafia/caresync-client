import { getApiErrorMessage } from "@/lib/auth-api";

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

export interface ApiPage<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface Department {
  id?: string;
  _id?: string;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
}

export interface Doctor {
  id?: string;
  _id?: string;
  firstName: string;
  lastName: string;
  specialization: string;
  department: Department | string;
  yearsOfExperience: number;
  consultationFee: number;
  bio?: string;
  location?: string;
  phone?: string;
  email?: string;
  licenseNumber?: string;
  registrationStatus?: "pending" | "approved" | "rejected";
  verificationStatus?: "pending" | "verified" | "rejected";
  isActive?: boolean;
}

export interface Slot {
  id?: string;
  _id?: string;
  doctor: Doctor | string;
  startsAt: string;
  endsAt: string;
  status: "available" | "booked";
}

export interface Appointment {
  id?: string;
  _id?: string;
  patientId: string;
  doctor: Doctor | string;
  slot: Slot | string;
  startsAt: string;
  endsAt: string;
  reason?: string;
  cancellationReason?: string;
  status: "booked" | "cancelled" | "completed";
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: "female" | "male" | "non-binary" | "prefer_not_to_say" | null;
  address: string | null;
  role: "user" | "operator" | "admin";
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const getResponseError = (body: unknown, status: number): string => {
  if (isRecord(body)) {
    const message = body.message ?? body.error;
    if (typeof message === "string" && message.trim()) return message;
    if (isRecord(message) && typeof message.message === "string") {
      return message.message;
    }
    if (Array.isArray(body.errors)) {
      const firstMessage = body.errors.find(
        (error) => isRecord(error) && typeof error.message === "string",
      );
      if (isRecord(firstMessage) && typeof firstMessage.message === "string") {
        return firstMessage.message;
      }
    }
  }
  return `The CareSync service returned an error (${status}).`;
};

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    const headers = new Headers(options.headers);
    if (options.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers,
    });
  } catch (error) {
    throw new Error(
      `${getApiErrorMessage(error)} Check that the CareSync API is running.`,
    );
  }

  const text = await response.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      if (response.ok) {
        throw new Error("The CareSync service returned an invalid response.");
      }
    }
  }
  if (!response.ok) {
    throw new ApiRequestError(getResponseError(body, response.status), response.status);
  }
  if (!isRecord(body) || body.success !== true) {
    throw new Error("The CareSync service returned an invalid response.");
  }
  if (!("data" in body)) return undefined as T;
  if ("pagination" in body) {
    return { data: body.data, pagination: body.pagination } as T;
  }
  return body.data as T;
}

export const apiGet = <T>(path: string, signal?: AbortSignal): Promise<T> =>
  apiRequest<T>(path, { signal });

export const apiPost = <T>(path: string, body: unknown): Promise<T> =>
  apiRequest<T>(path, { method: "POST", body: JSON.stringify(body) });

export const apiPatch = <T>(path: string, body: unknown): Promise<T> =>
  apiRequest<T>(path, { method: "PATCH", body: JSON.stringify(body) });

export const apiDelete = (path: string): Promise<void> =>
  apiRequest<void>(path, { method: "DELETE" });

export const recordId = (record: { id?: string; _id?: string }): string =>
  record.id ?? record._id ?? "";

export const populatedDepartmentName = (
  department: Department | string,
): string => (typeof department === "string" ? "" : department.name);

export const populatedDoctor = (
  doctor: Doctor | string,
): Doctor | null => (typeof doctor === "string" ? null : doctor);

export const formatDateTime = (date: string): string =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));

export const formatMoney = (amount: number): string =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(amount);
