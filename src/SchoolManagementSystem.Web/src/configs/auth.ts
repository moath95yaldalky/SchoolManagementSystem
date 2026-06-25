const defaultApiBaseUrl = `${window.location.protocol}//${window.location.hostname}:81`;

export const JWT_HOST_API: string =
  import.meta.env.VITE_API_BASE_URL ?? defaultApiBaseUrl;
