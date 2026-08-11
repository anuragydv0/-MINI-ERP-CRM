export const ROLES = {
  ADMIN: "ADMIN",
  SALES: "SALES",
  WAREHOUSE: "WAREHOUSE",
  ACCOUNTS: "ACCOUNTS",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];