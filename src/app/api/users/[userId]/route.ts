// src/app/api/users/[userId]/route.ts
import { NextResponse } from "next/server";
import { updateUserProfileInputSchema, userIdParamsSchema } from "@/types/user";
import { getUser } from "@/services/user/get-user";
import { updateUserProfile } from "@/services/user/update-user-profile";
import { parseBody, parseParams } from "@/util/parse";
import { withErrorHandler, type RouteContext } from "@/util/withErrorHandler";
import { authenticate } from "@/app/middleware/auth";
import { requireSelf } from "@/app/middleware/authorize";

// TODO(auth): admin → any user; others → own userId, or a cleaner assigned
// to one of their sessions (owner); 403 otherwise
export const GET = withErrorHandler(async (_req: Request, ctx: RouteContext) => {
  // 1. Read and validate userId from the URL
  const { userId } = await parseParams(ctx, userIdParamsSchema, "Invalid userId");

  // 2. Call the service
  const user = await getUser(userId);

  // 3. Return the user profile (safe user, no passwordHash)
  return NextResponse.json(user, { status: 200 });
});

// Signed in, and only your own profile
export const PATCH = withErrorHandler(
  authenticate(async (req, ctx, user) => {
    // 1. Read and validate userId from the URL
    const { userId } = await parseParams(ctx, userIdParamsSchema, "Invalid userId");

    // 2. Only the user themselves (403 otherwise)
    requireSelf(user, userId);

    // 3. Read and validate the request body (unknown fields like "role" are dropped)
    const input = await parseBody(req, updateUserProfileInputSchema);

    // 4. Call the service
    const updatedUser = await updateUserProfile(userId, input);

    // 5. Return the updated user (safe user, no passwordHash)
    return NextResponse.json(updatedUser, { status: 200 });
  }),
);