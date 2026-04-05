export type AuthPageKind = "home" | "public-auth" | "protected";

interface AuthRedirectArgs {
  isAuthReady: boolean;
  isAuthenticated: boolean;
  page: AuthPageKind;
}

export function getAuthRedirectPath({
  isAuthReady,
  isAuthenticated,
  page,
}: AuthRedirectArgs): string | null {
  if (!isAuthReady) {
    return null;
  }

  if (page === "protected") {
    return isAuthenticated ? null : "/login";
  }

  if (page === "public-auth") {
    return isAuthenticated ? "/tasks" : null;
  }

  return isAuthenticated ? "/tasks" : "/login";
}
