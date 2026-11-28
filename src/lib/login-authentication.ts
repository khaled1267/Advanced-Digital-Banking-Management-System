import { hashPassword, verifyPassword } from "@/lib/password";

export interface LoginUserLike {
  status: string;
  role?: string;
  customerRiskStatus?: string;
  passwordHash: string;
}

let dummyPasswordHash: Promise<string> | undefined;

export async function authenticateLoginUser<T extends LoginUserLike>(
  user: T | null,
  password: string,
  verify = verifyPassword,
): Promise<T | null> {
  const matches = user
    ? await verify(password, user.passwordHash)
    : await verify(
        password,
        await (dummyPasswordHash ??= hashPassword("invalid-account-dummy-password")),
      );

  return user && user.status === "ACTIVE" && !(user.role === "CUSTOMER" && user.customerRiskStatus === "BLOCKED") && matches ? user : null;
}
