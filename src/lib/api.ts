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
  imageUrl?: string;
  isActive: boolean;
  isDemo?: boolean;
}

export interface Doctor {
  id?: string;
  _id?: string;
  firstName: string;
  lastName: string;
  specialization: string;
  professionalTitle?: string;
  qualifications?: string[];
  department: Department | string;
  licenseNumber?: string;
  yearsOfExperience: number;
  consultationFee: number;
  consultationModes?: ("online" | "in_person")[];
  clinicAffiliation?: string;
  hospitalName?: string;
  experienceYears?: number;
  languages?: string[];
  bio?: string;
  avatarUrl?: string;
  imageUrl?: string;
  location?: string;
  phone?: string;
  email?: string;
  registrationStatus?: "pending" | "approved" | "rejected";
  verificationStatus?: "pending" | "verified" | "rejected";
  documents?: {
    _id: string;
    kind: "license" | "identity" | "certificate";
    originalName: string;
    uploadedAt: string;
  }[];
  isActive?: boolean;
  isDemo?: boolean;
  averageRating?: number;
  ratingCount?: number;
}

export interface Slot {
  id?: string;
  _id?: string;
  doctor: Doctor | string;
  startsAt: string;
  endsAt: string;
  status: "available" | "booked";
  consultationFee?: number;
  mode?: "online" | "in_person";
}

export interface Appointment {
  id?: string;
  _id?: string;
  patientId: string;
  doctor: Doctor | string;
  slot: Slot | string;
  startsAt: string;
  endsAt: string;
  consultationFee?: number;
  consultationMode?: "online" | "in_person";
  reason?: string;
  cancellationReason?: string;
  status: "booked" | "in_progress" | "cancelled" | "completed";
  paymentStatus?: "unpaid" | "pending" | "paid" | "failed" | "cancelled";
  patientRating?: number;
  patientReview?: string;
}

export interface PaymentTransaction {
  id?: string;
  _id?: string;
  appointmentId: Appointment | string;
  patientId: string;
  doctorId: Doctor | string;
  amount: number;
  currency: "BDT";
  tranId: string;
  status:
    | "pending"
    | "paid"
    | "failed"
    | "cancelled"
    | "verification_failed";
  providerTransactionId?: string;
  failureCode?: string;
  createdAt: string;
  paidAt?: string;
}

export interface MedicalRecord {
  id?: string;
  _id?: string;
  appointmentId: string;
  patientId: string;
  doctorId: Doctor | string;
  consultationNotes: string;
  assessment: string;
  prescriptions: { medicine: string; instructions: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface PatientHistory {
  appointments: Appointment[];
  records: MedicalRecord[];
  patient?: {
    name: string;
    email: string;
    image: string | null;
    phone: string | null;
    dateOfBirth: string | null;
    gender: string | null;
  };
}

export interface SymptomAssessment {
  summary: string;
  urgency: "emergency" | "prompt" | "routine";
  departments: string[];
  specialists: string[];
  nextSteps: string[];
  disclaimer: string;
}

export interface OperatorAnalytics {
  doctorId?: string;
  doctorName?: string;
  totalAppointments: number;
  monthlyAppointmentVolume: number;
  totalRevenue: number;
  averagePatientRating: number;
  ratedAppointments: number;
  completedAppointments?: number;
  monthlyStats?: { month: string; appointments: number; revenue: number }[];
}

export interface AdminAnalytics {
  monthlyAppointmentVolume: number;
  doctors: OperatorAnalytics[];
  transactions: { status: PaymentTransaction["status"]; count: number; amount: number }[];
  usersByRole: { role: string; count: number }[];
  topSpecialties?: { specialty: string; appointmentCount: number }[];
}

export interface PublicCareSummary {
  completedAppointments: number;
  averagePatientRating: number | null;
  ratedAppointments: number;
  testimonials: { review: string; rating: number; specialist: string }[];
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
    if (typeof window !== "undefined" && !headers.has("Authorization")) {
      const token = window.localStorage.getItem("caresync_auth_token");
      if (token) headers.set("Authorization", `Bearer ${token}`);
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

export async function apiUpload<T>(
  path: string,
  file: File,
  onProgress?: (percentage: number) => void,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `${apiBaseUrl}${path}`);
    request.withCredentials = true;
    request.setRequestHeader("Content-Type", "application/octet-stream");
    request.setRequestHeader("X-File-Name", file.name);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onerror = () => {
      reject(new Error("Could not reach the CareSync service. Check that the API is running."));
    };
    request.onabort = () => reject(new Error("The upload was cancelled."));
    request.onload = () => {
      let body: unknown = null;
      if (request.responseText) {
        try {
          body = JSON.parse(request.responseText) as unknown;
        } catch {
          if (request.status >= 200 && request.status < 300) {
            reject(new Error("The CareSync service returned an invalid response."));
            return;
          }
        }
      }
      if (request.status < 200 || request.status >= 300) {
        reject(new ApiRequestError(getResponseError(body, request.status), request.status));
        return;
      }
      if (!isRecord(body) || body.success !== true || !("data" in body)) {
        reject(new Error("The CareSync service returned an invalid response."));
        return;
      }
      resolve(body.data as T);
    };
    request.send(file);
  });
}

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
