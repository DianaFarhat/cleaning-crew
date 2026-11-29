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