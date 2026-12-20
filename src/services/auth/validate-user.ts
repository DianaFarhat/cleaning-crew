// services/auth/validate-user.ts
import bcrypt from "bcryptjs";
import { UserRepository } from "@/repository/user-repository";
import { InvalidCredentialsException } from "@/util/exceptions/http/AuthenticationException";

const DUMMY_HASH = bcrypt.hashSync("dummy-password-never-matches", 10);

export async function validateUser(email: string, password: string): Promise<string> {
  const creds = await UserRepository.findCredentialsByEmail(email);

  // Always run bcrypt, even with no user, to reduce timing differences
  const passwordOk = await bcrypt.compare(password, creds?.passwordHash ?? DUMMY_HASH);

  // Same error for every failure
  if (!creds || !passwordOk || creds.archivedAt) {
    throw new InvalidCredentialsException();
  }

  return creds.userId;
}