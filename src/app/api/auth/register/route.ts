import { NextResponse } from "next/server";
import { registerOwnerInputSchema } from "@/types/user";
import { OwnerRegistrationService } from "@/services/user/register-owner";
import { parseBody } from "@/util/parse";
import { withErrorHandler } from "@/util/withErrorHandler";

export const POST = withErrorHandler(async (req) => {
  // 1. Read and validate the request body
  const input = await parseBody(req, registerOwnerInputSchema);

  // 2. Register the owner
  const user = await OwnerRegistrationService.registerOwner(input);

  // 3. Return the created user
  return NextResponse.json(user, { status: 201 });

  
});