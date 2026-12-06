// src/app/api/users/route.ts
import { NextResponse } from "next/server";

import { createCleanerInputSchema } from "@/types/user";
import { CleanerCreationService } from "@/services/user/create-cleaner";
import { parseBody } from "@/util/parse";
import { withErrorHandler } from "@/util/withErrorHandler";

// TODO(auth): admin only
export const POST = withErrorHandler(async (req: Request) => {
  // 1. Read and validate the request body
  const input = await parseBody(req, createCleanerInputSchema);

  // 2. Call the service
  const cleaner = await CleanerCreationService.createCleaner(input);

  // 3. Return the created cleaner
  return NextResponse.json(cleaner, { status: 201 });
});