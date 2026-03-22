import { AuthUser } from "@/lib/auth";

export function isAdminUser(user?: AuthUser | null): boolean {
  return user?.role === "admin";
}
