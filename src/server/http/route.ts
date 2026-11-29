import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import { Prisma } from "../../generated/prisma/client";
import { AppError, internalError, validationError } from "./errors";

type HandlerResult = Response | object | void;

export function errorResponse(status: number, code: string, message: string): NextResponse {
  return NextResponse.json({ error: { code, message } }, { status });
}

export async function withErrorHandling(
  handler: () => Promise<HandlerResult> | HandlerResult,
): Promise<Response> {
  try {
    const result = await handler();
    if (result instanceof Response) return result;
    if (result === undefined) return NextResponse.json(null);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof AppError) {
      return errorResponse(error.status, error.code, error.message);
    }

    if (error instanceof ZodError) {
      const message = error.issues[0]?.message ?? "Invalid request";
      return errorResponse(400, "VALIDATION_ERROR", message);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return errorResponse(409, "CONFLICT", "A record with these details already exists");
      }
      if (error.code === "P2025") {
        return errorResponse(404, "NOT_FOUND", "Resource not found");
      }
      if (error.code === "P2003") {
        return errorResponse(400, "BAD_REQUEST", "Related record not found");
      }
      if (error.code === "P2034") {
        return errorResponse(409, "CONFLICT", "The request conflicted with another change");
      }
    }

    console.error("Unhandled API error:", error instanceof Error ? error.name : "UnknownError");
    const fallback = internalError();
    return errorResponse(fallback.status, fallback.code, fallback.message);
  }
}

export async function parseJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw validationError("Request body must be valid JSON");
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw validationError(parsed.error.issues[0]?.message ?? "Invalid request body");
  }
  return parsed.data;
}
