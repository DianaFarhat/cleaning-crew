// src/app/api/users/[userId]/status/route.ts
import { NextResponse } from "next/server";

import { changeCleanerStatusInputSchema, userIdParamsSchema } from "@/types/user";
import { changeCleanerStatus } from "@/services/user/change-cleaner-status";
import { parseBody, parseParams } from "@/util/parse";
import { withErrorHandler, type RouteContext } from "@/util/withErrorHandler";

// TODO(auth): admin only
export const PATCH = withErrorHandler(async (req: Request, ctx: RouteContext) => {
  // 1. Read and validate userId from the URL
  const { userId } = await parseParams(ctx, userIdParamsSchema, "Invalid userId");

  // 2. Read and validate the request body
  const input = await parseBody(req, changeCleanerStatusInputSchema);

  // 3. Call the service
  const cleaner = await changeCleanerStatus(userId, input.cleanerStatus);

  // 4. Return the updated cleaner (safe user, no passwordHash)
  return NextResponse.json(cleaner, { status: 200 });
});