const defaultApiBaseUrl = `${window.location.protocol}//${window.location.hostname}:81`;

export const JWT_HOST_API: string =
  import.meta.env.VITE_API_BASE_URL ?? defaultApiBaseUrl;

export const AUTH_PROVIDER: string =
  import.meta.env.VITE_AUTH_PROVIDER ?? "local";

export const IS_KEYCLOAK_AUTH_ENABLED =
  AUTH_PROVIDER.toLowerCase() === "keycloak";

export const KEYCLOAK_AUTHORITY: string =
  import.meta.env.VITE_KEYCLOAK_AUTHORITY ??
  "http://localhost:8084/realms/SchoolManagementSystem";

export const KEYCLOAK_CLIENT_ID: string =
  import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? "school-web";
