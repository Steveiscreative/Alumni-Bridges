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
  };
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
