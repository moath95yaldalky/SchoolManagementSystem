// Import Dependencies
import { useEffect, useReducer, ReactNode } from "react";

// Local Imports
import axios from "@/utils/axios";
import { AUTH_SESSION_EXPIRED_EVENT } from "@/utils/authEvents";
import {
  getTokenExpirationTime,
  isTokenValid,
  setSession,
} from "@/utils/jwt";
import { AuthProvider as AuthContext, AuthContextType } from "./context";
import { User } from "@/@types/user";

// ----------------------------------------------------------------------

interface ApiUserProfile {
  id: string;
  displayName: string;
  email: string;
  roles: string[];
  permissions: string[];
}

interface ApiAuthResponse {
  accessToken: string;
  expiresAt: string;
  user: ApiUserProfile;
}

const toUser = (profile: ApiUserProfile): User => ({
  id: profile.id,
  name: profile.displayName,
  email: profile.email,
  roles: profile.roles,
  permissions: profile.permissions ?? [],
  role: profile.roles[0],
});

interface AuthAction {
  type:
    | "INITIALIZE"
    | "LOGIN_REQUEST"
    | "LOGIN_SUCCESS"
    | "LOGIN_ERROR"
    | "LOGOUT";
  payload?: Partial<AuthContextType>;
}

// Initial state
const initialState: AuthContextType = {
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  errorMessage: null,
  user: null,
  login: async () => {},
  logout: async () => {},
};

// Reducer handlers
const reducerHandlers: Record<
  AuthAction["type"],
  (state: AuthContextType, action: AuthAction) => AuthContextType
> = {
  INITIALIZE: (state, action) => ({
    ...state,
    isAuthenticated: action.payload?.isAuthenticated ?? false,
    isInitialized: true,
    user: action.payload?.user ?? null,
  }),

  LOGIN_REQUEST: (state) => ({
    ...state,
    isLoading: true,
  }),

  LOGIN_SUCCESS: (state, action) => ({
    ...state,
    isAuthenticated: true,
    isLoading: false,
    user: action.payload?.user ?? null,
  }),

  LOGIN_ERROR: (state, action) => ({
    ...state,
    errorMessage: action.payload?.errorMessage ?? "An error occurred",
    isLoading: false,
  }),

  LOGOUT: (state) => ({
    ...state,
    isAuthenticated: false,
    user: null,
  }),
};

// Reducer function
const reducer = (
  state: AuthContextType,
  action: AuthAction,
): AuthContextType => {
  const handler = reducerHandlers[action.type];
  return handler ? handler(state, action) : state;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const handleSessionExpired = () => {
      setSession(null);
      dispatch({ type: "LOGOUT" });
    };

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);

    return () => {
      window.removeEventListener(
        AUTH_SESSION_EXPIRED_EVENT,
        handleSessionExpired,
      );
    };
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const authToken = window.localStorage.getItem("authToken");

        if (authToken && isTokenValid(authToken)) {
          setSession(authToken);

          const response = await axios.get<ApiUserProfile>("/api/auth/me");
          const user = toUser(response.data);

          dispatch({
            type: "INITIALIZE",
            payload: {
              isAuthenticated: true,
              user,
            },
          });
        } else {
          setSession(null);

          dispatch({
            type: "INITIALIZE",
            payload: {
              isAuthenticated: false,
              user: null,
            },
          });
        }
      } catch (err) {
        console.error(err);
        dispatch({
          type: "INITIALIZE",
          payload: {
            isAuthenticated: false,
            user: null,
          },
        });
      }
    };

    init();
  }, []);

  useEffect(() => {
    if (!state.isAuthenticated) {
      return;
    }

    const authToken = window.localStorage.getItem("authToken");
    if (!authToken || !isTokenValid(authToken)) {
      setSession(null);
      dispatch({ type: "LOGOUT" });
      return;
    }

    const expiresAt = getTokenExpirationTime(authToken);
    if (!expiresAt) {
      setSession(null);
      dispatch({ type: "LOGOUT" });
      return;
    }

    const timeoutMs = Math.max(expiresAt - Date.now(), 0);
    const sessionTimer = window.setTimeout(() => {
      setSession(null);
      dispatch({ type: "LOGOUT" });
    }, timeoutMs);

    return () => {
      window.clearTimeout(sessionTimer);
    };
  }, [state.isAuthenticated]);

  const login = async (credentials: { username: string; password: string }) => {
    dispatch({ type: "LOGIN_REQUEST" });

    try {
      const response = await axios.post<ApiAuthResponse>(
        "/api/auth/login",
        credentials,
      );
      const { accessToken, user } = response.data;

      if (
        typeof accessToken !== "string" ||
        typeof user !== "object" ||
        user === null
      ) {
        throw new Error("Response is not valid");
      }

      setSession(accessToken);

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: { user: toUser(user) },
      });
    } catch (err) {
      dispatch({
        type: "LOGIN_ERROR",
        payload: {
          errorMessage: err instanceof Error ? err.message : "Login failed",
        },
      });
    }
  };

  const logout = async () => {
    setSession(null);
    dispatch({ type: "LOGOUT" });
  };

  if (!children) {
    return null;
  }

  return (
    <AuthContext
      value={{
        ...state,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext>
  );
}
