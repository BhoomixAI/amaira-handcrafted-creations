import { prisma } from "../../db";
import { notFound, validationError } from "../../http/errors";
import { notifyCustomRequestQuoted } from "../../notifications/events";
import { CUSTOM_REQUEST_STATUS_LABELS, type LoadedCustomRequest } from "../custom-requests";

function serializeAdminCustomRequest(request: LoadedCustomRequest) {
  return {
    id: request.id,
    requestNumber: request.requestNumber,
    status: request.status,
    statusLabel: CUSTOM_REQUEST_STATUS_LABELS[request.status] ?? request.status,
    name: request.name,
    phone: request.phone,
    email: request.email,
    occasion: request.occasion,
    itemType: request.itemType,
    colours: request.colours,
    budgetPaise: request.budget,
    budgetText: request.budgetText,
    neededBy: request.neededBy,
    quantity: request.quantity,
    description: request.description,
    quotedPricePaise: request.quotedPrice,
    ownerNotes: request.ownerNotes,
    images: request.images.map((image) => ({ id: image.id, url: image.url })),
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
    customerMessage: request.customerMessage,
  };
}

export async function listCustomRequests(
  page: number,
  limit: number,
  filters: { status?: string; q?: string },
) {
  const where = {
    ...(filters.status ? { status: filters.status as never } : {}),
    ...(filters.q
      ? {
          OR: [
            { requestNumber: { contains: filters.q, mode: "insensitive" as const } },
            { name: { contains: filters.q, mode: "insensitive" as const } },
            { phone: { contains: filters.q } },
          ],
        }
      : {}),
  };

  const [requests, total] = await Promise.all([
    prisma.customRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { images: { orderBy: { createdAt: "asc" } } },
    }),
    prisma.customRequest.count({ where }),
  ]);

  return { requests: requests.map(serializeAdminCustomRequest), total };
}

export async function getAdminCustomRequest(requestNumber: string) {
  const request = await prisma.customRequest.findUnique({
    where: { requestNumber },
    include: { images: { orderBy: { createdAt: "asc" } } },
  });
  if (!request) throw notFound("Custom request not found");
  return serializeAdminCustomRequest(request);
}

export async function updateCustomRequest(
  requestNumber: string,
  input: { status?: string; quotedPricePaise?: number | null; ownerNotes?: string },
) {
  const existing = await prisma.customRequest.findUnique({ where: { requestNumber } });
  if (!existing) throw notFound("Custom request not found");
  if (input.status && !(input.status in CUSTOM_REQUEST_STATUS_LABELS)) {
    throw validationError("Invalid custom request status");
  }

  const updated = await prisma.customRequest.update({
    where: { requestNumber },
    data: {
      status: input.status as never,
      quotedPrice: input.quotedPricePaise,
      ownerNotes: input.ownerNotes,
    },
    include: { images: { orderBy: { createdAt: "asc" } } },
  });
  if (updated.status === "QUOTED") {
    notifyCustomRequestQuoted({
      customerPhone: updated.phone,
      requestNumber: updated.requestNumber,
      quotedPricePaise: updated.quotedPrice,
    });
  }
  return serializeAdminCustomRequest(updated);
}
