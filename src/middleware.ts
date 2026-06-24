export { default } from "next-auth/middleware";

// Protect the whole admin workspace at the edge. Page-level guards add
// finer-grained role checks (e.g. AI features require ADMIN).
export const config = {
  matcher: ["/admin/:path*"],
};
