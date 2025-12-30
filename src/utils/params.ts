import { z } from "zod";

const nonEmptyStringSchema = z.string().min(1);

export function parseNonEmptyParam(value: string | undefined): string | undefined {
  const parsed = nonEmptyStringSchema.safeParse(value);
  return parsed.success ? parsed.data : undefined;
}


