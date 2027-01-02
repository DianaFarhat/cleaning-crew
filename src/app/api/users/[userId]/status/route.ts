// src/app/api/users/[userId]/status/route.ts
import { NextResponse } from "next/server";

import { authenticate } from "@/app/middleware/auth";
import { requireAdmin } from "@/app/middleware/authorize";
import { changeCleanerStatusInputSchema, userIdParamsSchema } from "@/types/user";
import { changeCleanerStatus } from "@/services/user/change-cleaner-status";
import { parseBody, parseParams } from "@/util/parse";
import { withErrorHandler } from "@/util/withErrorHandler";

// Signed in, and admins only
export const PATCH = withErrorHandler(
  authenticate(async (req, ctx, user) => {
    // 1. Admins only (403 otherwise)
    requireAdmin(user);

    // 2. Read and validate userId from the URL
    const { userId } = await parseParams(ctx, userIdParamsSchema, "Invalid userId");

    // 3. Read and validate the request body
    const input = await parseBody(req, changeCleanerStatusInputSchema);

    // 4. Call the service
    const cleaner = await changeCleanerStatus(userId, input.cleanerStatus);

    // 5. Return the updated cleaner (safe user, no passwordHash)
    return NextResponse.json(cleaner, { status: 200 });
  }),
);