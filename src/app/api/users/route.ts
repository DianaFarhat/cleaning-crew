// src/app/api/users/route.ts
import { NextResponse } from "next/server";

import { authenticate } from "@/app/middleware/auth";
import { requireAdmin } from "@/app/middleware/authorize";
import { createCleanerInputSchema } from "@/types/user";
import { CleanerCreationService } from "@/services/user/create-cleaner";
import { parseBody } from "@/util/parse";
import { withErrorHandler } from "@/util/withErrorHandler";

// Signed in, and admins only
export const POST = withErrorHandler(
  authenticate(async (req, _ctx, user) => {
    // 1. Admins only (403 otherwise)
    requireAdmin(user);

    // 2. Read and validate the request body
    const input = await parseBody(req, createCleanerInputSchema);

    // 3. Call the service
    const cleaner = await CleanerCreationService.createCleaner(input);

    // 4. Return the created cleaner
    return NextResponse.json(cleaner, { status: 201 });
  }),
);