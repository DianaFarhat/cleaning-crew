import { NextResponse } from "next/server";
import { authService } from "@/services/auth/authentication-service";
import { validateUser } from "@/services/auth/validate-user";
import { withErrorHandler } from "@/util/withErrorHandler";
import { parseBody } from "@/util/parse";
import { loginInputSchema } from "@/types/user";

export const POST = withErrorHandler(async (req) => {
  // 1. Read and validate the request body
  const { email, password } = await parseBody(req, loginInputSchema);

  // 2. Validate credentials
  const userId = await validateUser(email, password);

  // 3. Generate and store authentication tokens
  const res = NextResponse.json(
    { message: "Login successful" },
    { status: 200 }
  );

  authService.persistAuthenticationTokens(res, userId);

  return res;
});