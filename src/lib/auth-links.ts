export function loginHref(returnTo: string) {
  return `/auth/login?${new URLSearchParams({ next: returnTo })}`;
}
