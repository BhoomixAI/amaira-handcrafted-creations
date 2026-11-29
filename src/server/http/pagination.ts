import { z } from "zod";
import { validationError } from "./errors";

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type Pagination = z.infer<typeof paginationSchema>;

export function parsePagination(params: URLSearchParams): Pagination {
  const parsed = paginationSchema.safeParse({
    page: params.get("page") ?? undefined,
    limit: params.get("limit") ?? undefined,
  });

  if (!parsed.success) {
    throw validationError(parsed.error.issues[0]?.message ?? "Invalid pagination");
  }
  return parsed.data;
}

export function paginated<T>(rows: T[], total: number, pagination: Pagination) {
  return {
    data: rows,
    meta: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / pagination.limit)),
    },
  };
}
