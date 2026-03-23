export type UserRole = "admin" | "receptionist" | "doctor";

export interface SessionUser {
  id: string;
  email: string | undefined;
  clinicId: string;
  role: UserRole;
  fullName: string | null;
}
