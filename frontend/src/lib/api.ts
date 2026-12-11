export type ApiHealth = {
  status: "ok" | "unavailable";
  service: string;
  version?: string;
};

export type Alumni = {
  id: number;
  student_id: number;
  first_name: string;
  last_name: string;
  city: string | null;
  state: string | null;
  degree: string | null;
  department: string | null;
  graduation_year: number | null;
  social_media: {
    twitter: string | null;
    facebook: string | null;
    linkedin: string | null;
  } | null;
};

export type AlumniDirectory = {
  data: Alumni[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  filters: {
    departments: string[];
    degrees: string[];
    graduation_years: number[];
  };
};

export type AlumniDirectoryResult =
  | { available: true; directory: AlumniDirectory }
  | { available: false; message: string };

export type AuthUser = {
  id: number;
  student_id: number;
  first_name: string;
  last_name: string;
  role_id: number;
};

export type AdminUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role_id: number;
};

export type AdminDashboard = {
  alumni_count: number;
  admin_count: number;
  donation_count: number;
  recent_alumni: Array<{
    id: number;
    student_id: number;
    first_name: string;
    last_name: string;
    email: string | null;
    department: string | null;
    graduation_year: number | null;
  }>;
};

export type AdminAlumnus = {
  id: number;
  student_id: number;
  first_name: string;
  last_name: string;
  street: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  email: string | null;
  telephone: string | null;
  degree: string | null;
  department: string | null;
  graduation_year: number | null;
  has_credentials: boolean;
};

export type AdminAlumniList = {
  data: AdminAlumnus[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  options: {
    degrees: string[];
    departments: string[];
  };
};

export type ReferenceDataItem = {
  id: number;
  name: string;
  usage_count: number;
};

export type ReferenceDataType = "degrees" | "departments";

export type StaffAccount = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role_id: number;
  role_name: string;
};

export type StaffRole = {
  id: number;
  name: string;
};

export type AlumniImportRow = {
  row: number;
  data: Record<string, string | number | null>;
  errors: Record<string, string[]>;
};

export type AlumniImportPreview = {
  rows: AlumniImportRow[];
  valid_rows: number;
  invalid_rows: number;
};

export type Donation = {
  id: number;
  payment_type: string;
  donation_amount: string;
  date_donated: string;
  student_id: number;
  first_name: string;
  last_name: string;
  department: string | null;
};

export type DonationList = {
  data: Donation[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  summary: {
    donation_count: number;
    total_amount: string;
  };
  options: {
    payment_types: string[];
    years: number[];
  };
};

export type GivingReport = {
  year: number;
  summary: {
    donation_count: number;
    total_amount: string;
    donor_count: number;
    average_gift: string;
  };
  monthly: Array<{ month: number; label: string; total: string }>;
  by_payment_type: Array<{ label: string; count: number; total: string }>;
  by_department: Array<{ label: string; count: number; total: string }>;
  by_class: Array<{ label: string; count: number; total: string }>;
  top_donors: Array<{
    student_id: number;
    name: string;
    gift_count: number;
    total: string;
  }>;
  options: { years: number[] };
};

export type CommunityProfile = {
  id: number;
  student_id: number;
  first_name: string;
  last_name: string;
  headline: string | null;
  bio: string | null;
  degree: string | null;
  department: string | null;
  graduation_year: number | null;
  email: string | null;
  city: string | null;
  state: string | null;
  social_media: {
    twitter: string | null;
    facebook: string | null;
    linkedin: string | null;
  } | null;
  is_self: boolean;
  allow_connection_requests: boolean;
  connection_status:
    | "self"
    | "none"
    | "pending_sent"
    | "pending_received"
    | "connected";
};

export type CommunityPrivacy = {
  discoverable: boolean;
  show_email: boolean;
  show_location: boolean;
  show_social_links: boolean;
  allow_connection_requests: boolean;
  headline: string | null;
  bio: string | null;
};

export type Connection = {
  id: number;
  status: "pending" | "accepted";
  message: string | null;
  direction: "incoming" | "outgoing";
  requested_at: string;
  person: {
    id: number;
    student_id: number;
    first_name: string;
    last_name: string;
    department: string | null;
    graduation_year: number | null;
  };
};

export type ConnectionList = {
  incoming: Connection[];
  outgoing: Connection[];
  connections: Connection[];
};

export type AlumniAccountProfile = {
  id: number;
  student_id: number;
  first_name: string;
  last_name: string;
  street: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  email: string | null;
  telephone: string | null;
  degree: string | null;
  department: string | null;
  graduation_year: number | null;
  social_media: {
    twitter: string | null;
    facebook: string | null;
    linkedin: string | null;
  };
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function getApiHealth(): Promise<ApiHealth> {
  try {
    const response = await fetch(`${apiUrl}/api/v1/health`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(2000),
    });

    if (!response.ok) {
      throw new Error(`API health check failed with ${response.status}`);
    }

    return (await response.json()) as ApiHealth;
  } catch {
    return {
      status: "unavailable",
      service: "Alumni Bridges API",
    };
  }
}

export async function getAlumniDirectory(
  searchParams: URLSearchParams,
): Promise<AlumniDirectoryResult> {
  try {
    const response = await fetch(`${apiUrl}/api/v1/alumni?${searchParams}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const body = await response.json();

    if (!response.ok) {
      return {
        available: false,
        message:
          body.code === "LEGACY_SCHEMA_MISSING"
            ? "Run `php artisan legacy:setup-demo` from the backend directory to create the local demo schema."
            : "The alumni directory is temporarily unavailable.",
      };
    }

    return {
      available: true,
      directory: body as AlumniDirectory,
    };
  } catch {
    return {
      available: false,
      message:
        "The Laravel API is not reachable. Start it with `php artisan serve` from the backend directory.",
    };
  }
}

function csrfToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);

  return match ? decodeURIComponent(match[1]) : null;
}

export async function signIn(
  identifier: string,
  password: string,
): Promise<AuthUser> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (!csrfResponse.ok) {
    throw new Error("Could not establish a secure session.");
  }

  const token = csrfToken();
  if (!token) {
    throw new Error("The API did not provide a CSRF token.");
  }

  const response = await fetch(`${apiUrl}/api/v1/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: JSON.stringify({ identifier, password }),
  });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(
      response.status === 422
        ? "Enter a valid student ID or email address and password."
        : body.message ?? "Sign in failed.",
    );
  }

  return body.data as AuthUser;
}

export async function getSession(): Promise<AuthUser | null> {
  const response = await fetch(`${apiUrl}/api/v1/auth/session`, {
    cache: "no-store",
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Could not load your session.");

  const body = await response.json();
  return body.data as AuthUser;
}

export async function signOut(): Promise<void> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure the sign-out request.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const response = await fetch(`${apiUrl}/api/v1/auth/session`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "X-XSRF-TOKEN": token,
    },
  });

  if (!response.ok) throw new Error("Could not sign out.");
}

async function postWithCsrf(
  path: string,
  body: Record<string, string>,
): Promise<Response> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) {
    throw new Error("Could not establish a secure session.");
  }

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  return fetch(`${apiUrl}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: JSON.stringify(body),
  });
}

export async function adminSignIn(
  email: string,
  password: string,
): Promise<AdminUser> {
  const response = await postWithCsrf("/api/v1/admin/auth/login", {
    email,
    password,
  });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(
      response.status === 422
        ? "Enter a valid staff email address and password."
        : body.message ?? "Staff sign in failed.",
    );
  }

  return body.data as AdminUser;
}

export async function getAdminSession(): Promise<AdminUser | null> {
  const response = await fetch(`${apiUrl}/api/v1/admin/auth/session`, {
    cache: "no-store",
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Could not load your staff session.");

  const body = await response.json();
  return body.data as AdminUser;
}

export async function getAdminDashboard(): Promise<AdminDashboard> {
  const response = await fetch(`${apiUrl}/api/v1/admin/dashboard`, {
    cache: "no-store",
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? "Your staff session has ended."
        : "Could not load the admin dashboard.",
    );
  }

  const body = await response.json();
  return body.data as AdminDashboard;
}

export async function adminSignOut(): Promise<void> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure the sign-out request.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const response = await fetch(`${apiUrl}/api/v1/admin/auth/session`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "X-XSRF-TOKEN": token,
    },
  });

  if (!response.ok) throw new Error("Could not sign out of the staff workspace.");
}

async function adminRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    cache: "no-store",
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.message ?? "The staff request failed.");
  }

  return body as T;
}

export async function getAdminAlumni(
  search = "",
  page = 1,
): Promise<AdminAlumniList> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set("q", search);

  return adminRequest<AdminAlumniList>(
    `/api/v1/admin/alumni?${params.toString()}`,
  );
}

export async function getAdminAlumnus(
  id: number,
): Promise<{ data: AdminAlumnus; options: AdminAlumniList["options"] }> {
  return adminRequest(`/api/v1/admin/alumni/${id}`);
}

async function alumniMutation(
  path: string,
  method: "POST" | "PATCH",
  body: Record<string, string | number | null>,
): Promise<AdminAlumnus> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure this request.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const response = await fetch(`${apiUrl}${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: JSON.stringify(body),
  });
  const responseBody = await response.json();

  if (!response.ok) {
    const firstError = Object.values(responseBody.errors ?? {})[0];
    throw new Error(
      Array.isArray(firstError)
        ? firstError[0]
        : (responseBody.message ?? "Could not save the alumni record."),
    );
  }

  return responseBody.data as AdminAlumnus;
}

export async function createAdminAlumnus(
  body: Record<string, string | number | null>,
): Promise<AdminAlumnus> {
  return alumniMutation("/api/v1/admin/alumni", "POST", body);
}

export async function updateAdminAlumnus(
  id: number,
  body: Record<string, string | number | null>,
): Promise<AdminAlumnus> {
  return alumniMutation(`/api/v1/admin/alumni/${id}`, "PATCH", body);
}

export async function getReferenceData(
  type: ReferenceDataType,
): Promise<ReferenceDataItem[]> {
  const response = await adminRequest<{ data: ReferenceDataItem[] }>(
    `/api/v1/admin/reference-data/${type}`,
  );
  return response.data;
}

async function referenceDataMutation(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: { name: string },
): Promise<ReferenceDataItem | null> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure this request.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const response = await fetch(`${apiUrl}${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return null;

  const responseBody = await response.json();
  if (!response.ok) {
    const firstError = Object.values(responseBody.errors ?? {})[0];
    throw new Error(
      Array.isArray(firstError)
        ? firstError[0]
        : (responseBody.message ?? "Could not update reference data."),
    );
  }

  return responseBody.data as ReferenceDataItem;
}

export async function createReferenceData(
  type: ReferenceDataType,
  name: string,
): Promise<ReferenceDataItem> {
  return (await referenceDataMutation(
    `/api/v1/admin/reference-data/${type}`,
    "POST",
    { name },
  )) as ReferenceDataItem;
}

export async function renameReferenceData(
  type: ReferenceDataType,
  id: number,
  name: string,
): Promise<ReferenceDataItem> {
  return (await referenceDataMutation(
    `/api/v1/admin/reference-data/${type}/${id}`,
    "PATCH",
    { name },
  )) as ReferenceDataItem;
}

export async function deleteReferenceData(
  type: ReferenceDataType,
  id: number,
): Promise<void> {
  await referenceDataMutation(
    `/api/v1/admin/reference-data/${type}/${id}`,
    "DELETE",
  );
}

export async function getStaffAccounts(): Promise<{
  data: StaffAccount[];
  roles: StaffRole[];
}> {
  return adminRequest("/api/v1/admin/staff");
}

export async function getStaffAccount(
  id: number,
): Promise<{ data: StaffAccount; roles: StaffRole[] }> {
  return adminRequest(`/api/v1/admin/staff/${id}`);
}

async function staffMutation(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: Record<string, string | number>,
): Promise<StaffAccount | null> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure this request.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const response = await fetch(`${apiUrl}${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return null;

  const responseBody = await response.json();
  if (!response.ok) {
    const firstError = Object.values(responseBody.errors ?? {})[0];
    throw new Error(
      Array.isArray(firstError)
        ? firstError[0]
        : (responseBody.message ?? "Could not save the staff account."),
    );
  }

  return responseBody.data as StaffAccount;
}

export async function createStaffAccount(
  body: Record<string, string | number>,
): Promise<StaffAccount> {
  return (await staffMutation("/api/v1/admin/staff", "POST", body)) as StaffAccount;
}

export async function updateStaffAccount(
  id: number,
  body: Record<string, string | number>,
): Promise<StaffAccount> {
  return (await staffMutation(
    `/api/v1/admin/staff/${id}`,
    "PATCH",
    body,
  )) as StaffAccount;
}

export async function deleteStaffAccount(id: number): Promise<void> {
  await staffMutation(`/api/v1/admin/staff/${id}`, "DELETE");
}

export async function previewAlumniImport(
  file: File,
): Promise<AlumniImportPreview> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure this upload.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const form = new FormData();
  form.append("file", file);
  const response = await fetch(`${apiUrl}/api/v1/admin/alumni-import/preview`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: form,
  });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.message ?? "Could not preview the CSV file.");
  }

  return body as AlumniImportPreview;
}

export async function importAlumni(
  rows: Array<Record<string, string | number | null>>,
): Promise<number> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure this import.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const response = await fetch(`${apiUrl}/api/v1/admin/alumni-import`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: JSON.stringify({ rows }),
  });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.message ?? "Could not import the alumni records.");
  }

  return body.created as number;
}

export async function getDonations({
  query = "",
  year = "",
  page = 1,
}: {
  query?: string;
  year?: string;
  page?: number;
} = {}): Promise<DonationList> {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("q", query);
  if (year) params.set("year", year);

  return adminRequest(`/api/v1/admin/donations?${params.toString()}`);
}

export async function createDonation(body: {
  student_id: number;
  donation_amount: number;
  payment_type: string;
  date_donated: string;
}): Promise<Donation> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure this donation.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const response = await fetch(`${apiUrl}/api/v1/admin/donations`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: JSON.stringify(body),
  });
  const responseBody = await response.json();

  if (!response.ok) {
    const firstError = Object.values(responseBody.errors ?? {})[0];
    throw new Error(
      Array.isArray(firstError)
        ? firstError[0]
        : (responseBody.message ?? "Could not record the donation."),
    );
  }

  return responseBody.data as Donation;
}

export async function getGivingReport(year?: number): Promise<GivingReport> {
  const params = year ? `?year=${year}` : "";
  return adminRequest(`/api/v1/admin/reports/giving${params}`);
}

export function getGivingReportExportUrl(year: number): string {
  return `${apiUrl}/api/v1/admin/reports/giving/export?year=${year}`;
}

export async function getCommunityProfile(
  alumnusId: number,
): Promise<{ data: CommunityProfile; connection_id: number | null }> {
  return adminRequest(`/api/v1/community/alumni/${alumnusId}`);
}

export async function getCommunityPrivacy(): Promise<CommunityPrivacy> {
  const response = await adminRequest<{ data: CommunityPrivacy }>(
    "/api/v1/community/privacy",
  );
  return response.data;
}

async function communityMutation<T>(
  path: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  body?: Record<string, unknown>,
): Promise<T> {
  const csrfResponse = await fetch(`${apiUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!csrfResponse.ok) throw new Error("Could not secure this request.");

  const token = csrfToken();
  if (!token) throw new Error("The API did not provide a CSRF token.");

  const response = await fetch(`${apiUrl}${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": token,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return undefined as T;
  const responseBody = await response.json();
  if (!response.ok) {
    const firstError = Object.values(responseBody.errors ?? {})[0];
    throw new Error(
      Array.isArray(firstError)
        ? firstError[0]
        : (responseBody.message ?? "The community request failed."),
    );
  }
  return responseBody as T;
}

export async function updateCommunityPrivacy(
  privacy: CommunityPrivacy,
): Promise<CommunityPrivacy> {
  const response = await communityMutation<{ data: CommunityPrivacy }>(
    "/api/v1/community/privacy",
    "PUT",
    privacy as unknown as Record<string, unknown>,
  );
  return response.data;
}

export async function getConnections(): Promise<ConnectionList> {
  return adminRequest("/api/v1/community/connections");
}

export async function requestConnection(
  studentId: number,
  message: string,
): Promise<void> {
  await communityMutation("/api/v1/community/connections", "POST", {
    student_id: studentId,
    message,
  });
}

export async function acceptConnection(id: number): Promise<void> {
  await communityMutation(`/api/v1/community/connections/${id}/accept`, "PATCH");
}

export async function removeConnection(id: number): Promise<void> {
  await communityMutation(`/api/v1/community/connections/${id}`, "DELETE");
}

export async function getAlumniAccount(): Promise<AlumniAccountProfile> {
  const response = await adminRequest<{ data: AlumniAccountProfile }>(
    "/api/v1/account",
  );
  return response.data;
}

export async function updateAlumniAccount(
  body: Record<string, string | null>,
): Promise<AlumniAccountProfile> {
  const response = await communityMutation<{ data: AlumniAccountProfile }>(
    "/api/v1/account",
    "PATCH",
    body as Record<string, unknown>,
  );
  return response.data;
}

export async function updateAlumniPassword(body: {
  current_password: string;
  password: string;
  password_confirmation: string;
}): Promise<void> {
  await communityMutation("/api/v1/account/password", "PUT", body);
}

export async function requestAlumniActivation(
  studentId: string,
  email: string,
): Promise<void> {
  const response = await postWithCsrf("/api/v1/auth/activation/request", {
    student_id: studentId,
    email,
  });
  if (!response.ok) {
    const body = await response.json();
    const firstError = Object.values(body.errors ?? {})[0];
    throw new Error(
      Array.isArray(firstError)
        ? firstError[0]
        : (body.message ?? "Could not request activation."),
    );
  }
}

export async function confirmAlumniActivation(
  token: string,
  password: string,
  confirmation: string,
): Promise<void> {
  const response = await postWithCsrf("/api/v1/auth/activation/confirm", {
    token,
    password,
    password_confirmation: confirmation,
  });
  if (!response.ok) {
    const body = await response.json();
    const firstError = Object.values(body.errors ?? {})[0];
    throw new Error(
      Array.isArray(firstError)
        ? firstError[0]
        : (body.message ?? "Could not activate this account."),
    );
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  const response = await postWithCsrf("/api/v1/auth/password-reset/request", {
    email,
  });
  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.message ?? "Could not request a password reset.");
  }
}

export async function confirmPasswordReset(
  token: string,
  password: string,
  confirmation: string,
): Promise<void> {
  const response = await postWithCsrf("/api/v1/auth/password-reset/confirm", {
    token,
    password,
    password_confirmation: confirmation,
  });
  if (!response.ok) {
    const body = await response.json();
    const firstError = Object.values(body.errors ?? {})[0];
    throw new Error(
      Array.isArray(firstError)
        ? firstError[0]
        : (body.message ?? "Could not reset this password."),
    );
  }
}
