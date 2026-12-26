import { z } from "zod";
import { BadRequestException } from "./exceptions/http/BadRequestException";

export async function parseParams<T extends z.ZodType>(
  ctx: { params: Promise<unknown> },
  schema: T,
  message = "Invalid route parameters"   // default, the route can override it
): Promise<z.infer<T>> {
  const params = await ctx.params;
  const result = schema.safeParse(params);
  if (!result.success) {
    throw new BadRequestException(message, z.flattenError(result.error));
  }
  return result.data;
}


export async function parseBody<T extends z.ZodType>(
  req: Request,
  schema: T,
  getValidationMessage?: (body: unknown) => string
): Promise<z.infer<T>> {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    throw new BadRequestException("Request body must be valid JSON");
  }

  const result = schema.safeParse(body);

  if (!result.success) {
    // Allow the route to customize its validation response
    if (getValidationMessage) {
      const message = getValidationMessage(body);
      throw new BadRequestException(message);
    }

    // Default validation response
    throw new BadRequestException(
      "Validation failed",
      z.flattenError(result.error)
    );
  }

  return result.data;
}