import type { UserRole } from "@/types/auth";

const PERMISSIONS: Record<string, UserRole[]> = {
  "queue:create":       ["admin", "receptionist"],
  "queue:call":         ["admin", "doctor"],
  "queue:complete":     ["admin", "doctor"],
  "queue:hold":         ["admin", "receptionist", "doctor"],
  "queue:cancel":       ["admin", "receptionist"],
  "appointments:create":["admin", "receptionist"],
  "appointments:cancel":["admin", "receptionist"],
  "billing:create":     ["admin", "receptionist"],
  "settings:manage":    ["admin"],
};

export function can(role: UserRole, permission: string): boolean {
  return PERMISSIONS[permission]?.includes(role) ?? false;
}
