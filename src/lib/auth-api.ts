export const authRoles = ["user", "operator", "admin"] as const;

export type AuthRole = (typeof authRoles)[number];

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  image?: string | null;
  phone?: string | null;
}

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

const AUTH_TOKEN_KEY = "caresync_auth_token";

const getStoredAuthToken = (): string | null =>
  typeof window === "undefined" ? null : window.localStorage.getItem(AUTH_TOKEN_KEY);

const storeAuthToken = (token: string): void => {
  if (typeof window !== "undefined") window.localStorage.setItem(AUTH_TOKEN_KEY, token);
};

const clearStoredAuthToken = (): void => {
  if (typeof window !== "undefined") window.localStorage.removeItem(AUTH_TOKEN_KEY);
};

export const consumeAuthTokenFromUrl = (): boolean => {
  if (typeof window === "undefined") return false;
  const query = new URLSearchParams(window.location.search);
  const token = query.get("token");
  if (!token) return false;
  storeAuthToken(token);
  query.delete("token");
  const cleanUrl = `${window.location.pathname}${query.toString() ? `?${query.toString()}` : ""}${window.location.hash}`;
  window.history.replaceState({}, "", cleanUrl);
  return true;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toErrorMessage = (body: unknown, status: number): string => {
  if (isRecord(body)) {
    const candidate = body.message ?? body.error;
    if (typeof candidate === "string" && candidate.length > 0) {
      return candidate;
    }

    if (isRecord(candidate) && typeof candidate.message === "string") {
      return candidate.message;
    }

    if (Array.isArray(body.errors)) {
      const firstError = body.errors.find(
        (error): error is { message: string } =>
          isRecord(error) &&
          typeof error.message === "string" &&
          error.message.length > 0,
      );
      if (firstError) return firstError.message;
    }
  }

  return `The authentication service returned an error (${status}).`;
};

const readResponse = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  let body: unknown = null;

  if (text) {
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      if (response.ok) {
        throw new Error("The authentication service returned an invalid response.");
      }
    }
  }

  if (!response.ok) {
    throw new Error(toErrorMessage(body, response.status));
  }

  return body;
};

const postAuth = async (
  path: string,
  body: Record<string, string>,
): Promise<unknown> => {
  const response = await fetch(`${apiBaseUrl}/api/auth/${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(getStoredAuthToken()
        ? { Authorization: `Bearer ${getStoredAuthToken()}` }
        : {}),
    },
    body: JSON.stringify(body),
  });

  const responseBody = await readResponse(response);
  const headerToken = response.headers.get("set-auth-token");
  const bodyToken =
    isRecord(responseBody) && typeof responseBody.token === "string"
      ? responseBody.token
      : null;
  if (bodyToken || headerToken) storeAuthToken(bodyToken || headerToken || "");
  return responseBody;
};

export const isAuthRole = (value: unknown): value is AuthRole =>
  typeof value === "string" &&
  authRoles.some((role) => role === value);

const parseAuthUser = (value: unknown): AuthUser => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.email !== "string" ||
    !isAuthRole(value.role)
  ) {
    throw new Error("The authentication service returned an invalid user.");
  }

  return {
    id: value.id,
    name: value.name,
    email: value.email,
    role: value.role,
    image: typeof value.image === "string" ? value.image : null,
    phone: typeof value.phone === "string" ? value.phone : null,
  };
};

export const getCurrentUser = async (): Promise<AuthUser | null> => {
  const token = getStoredAuthToken();
  const response = await fetch(`${apiBaseUrl}/api/auth/get-session`, {
    credentials: "include",
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  const body = await readResponse(response);

  if (body === null) return null;
  if (!isRecord(body) || body.user === null || body.user === undefined) {
    throw new Error("The authentication service returned an invalid session.");
  }

  return parseAuthUser(body.user);
};

export const signInWithEmail = async (
  email: string,
  password: string,
): Promise<void> => {
  await postAuth("sign-in/email", { email, password });
};

export const signUpWithEmail = async (
  name: string,
  email: string,
  password: string,
): Promise<void> => {
  await postAuth("sign-up/email", { name, email, password });
};

export const getGoogleSignInUrl = async (
  callbackURL: string,
): Promise<string> => {
  const token = getStoredAuthToken();
  const response = await fetch(`${apiBaseUrl}/api/auth/sign-in/social`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ provider: "google", callbackURL }),
  });
  const body = await readResponse(response);

  if (!isRecord(body) || typeof body.url !== "string") {
    throw new Error("The authentication service did not return a Google sign-in URL.");
  }

  const providerUrl = new URL(body.url);
  if (providerUrl.origin !== "https://accounts.google.com") {
    throw new Error("The authentication service returned an invalid Google sign-in URL.");
  }

  return providerUrl.toString();
};

export const signOutFromAuth = async (): Promise<void> => {
  try {
    await postAuth("sign-out", {});
  } finally {
    clearStoredAuthToken();
  }
};

export const getApiErrorMessage = (error: unknown): string =>
  error instanceof Error
    ? error.message
    : "The request could not be completed. Please try again.";
