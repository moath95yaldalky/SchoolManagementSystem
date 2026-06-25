// Import Dependencies
import { Navigate, useLocation, useOutlet } from "react-router";

// Local Imports
import { useAuthContext } from "@/app/contexts/auth/context";
import {
  getFirstAllowedPath,
  isAllowedPathForUser,
} from "@/app/navigation/roleNavigation";
import { GHOST_ENTRY_PATH, REDIRECT_URL_KEY } from "@/constants/app";

// ----------------------------------------------------------------------

export default function AuthGuard() {
  const outlet = useOutlet();
  const { isAuthenticated, user } = useAuthContext();

  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to={`${GHOST_ENTRY_PATH}?${REDIRECT_URL_KEY}=${location.pathname}`}
        replace
      />
    );
  }

  if (!isAllowedPathForUser(user, location.pathname)) {
    const allowedPath = getFirstAllowedPath(user);
    if (allowedPath !== location.pathname) {
      return <Navigate to={allowedPath} replace />;
    }
  }

  return <>{outlet}</>;
}
