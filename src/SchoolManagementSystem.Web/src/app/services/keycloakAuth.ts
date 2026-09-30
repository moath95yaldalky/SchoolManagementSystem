import {
  User,
  UserManager,
  WebStorageStateStore,
} from "oidc-client-ts";

import {
  KEYCLOAK_AUTHORITY,
  KEYCLOAK_CLIENT_ID,
} from "@/configs/auth";

const redirectStorageKey = "keycloakRedirectTo";

const getRedirectUri = () => `${window.location.origin}/auth/callback`;

const keycloakUserManager = new UserManager({
  authority: KEYCLOAK_AUTHORITY,
  client_id: KEYCLOAK_CLIENT_ID,
  redirect_uri: getRedirectUri(),
  post_logout_redirect_uri: `${window.location.origin}/login`,
  response_type: "code",
  scope: "openid profile email",
  automaticSilentRenew: false,
  loadUserInfo: true,
  userStore: new WebStorageStateStore({ store: window.localStorage }),
});

export type KeycloakSessionStatus = "active" | "signed-out" | "unknown";

export const isKeycloakCallback = () =>
  window.location.pathname === "/auth/callback" &&
  window.location.search.includes("code=");

export const beginKeycloakSignIn = async (redirectTo?: string) => {
  window.localStorage.setItem(
    redirectStorageKey,
    redirectTo && redirectTo !== "/login" ? redirectTo : "/",
  );

  await keycloakUserManager.signinRedirect();
};

export const completeKeycloakSignIn = async (): Promise<User> => {
  return keycloakUserManager.signinRedirectCallback();
};

export const getKeycloakUser = async () => {
  return keycloakUserManager.getUser();
};

export const checkKeycloakSession = async (
  accessToken: string,
): Promise<KeycloakSessionStatus> => {
  if (!accessToken) {
    return "signed-out";
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(
      `${KEYCLOAK_AUTHORITY}/protocol/openid-connect/userinfo`,
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        signal: controller.signal,
      },
    );

    if (response.ok) {
      return "active";
    }

    if (response.status === 401 || response.status === 403) {
      return "signed-out";
    }

    return "unknown";
  } catch (err) {
    console.error("Unable to check Keycloak session:", err);
    return "unknown";
  } finally {
    window.clearTimeout(timeoutId);
  }
};

export const clearKeycloakUser = async () => {
  await keycloakUserManager.removeUser();
};

export const consumeKeycloakRedirectTo = () => {
  const redirectTo = window.localStorage.getItem(redirectStorageKey) || "/";
  window.localStorage.removeItem(redirectStorageKey);
  return redirectTo;
};

export const keycloakLogout = async () => {
  const user = await keycloakUserManager.getUser();
  await keycloakUserManager.removeUser();

  if (!user?.id_token) {
    window.location.assign("/login");
    return;
  }

  await keycloakUserManager.signoutRedirect({
    id_token_hint: user.id_token,
  });
};
