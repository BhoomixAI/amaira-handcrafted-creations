import { prisma } from "../db";
import { notFound, validationError } from "../http/errors";
import { isCloudinaryUrl } from "../cloudinary";
import { normalisePhone } from "../validation";

export const CUSTOM_REQUEST_STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  QUOTED: "Quoted",
  ACCEPTED: "Accepted",
  IN_PROGRESS: "In progress",
  DONE: "Done",
  DECLINED: "Declined",
};

export type CreateCustomRequestInput = {
  userId?: string | null;
  name: string;
  phone: string;
  email?: string;
  occasion?: string;
  itemType?: string;
  colours?: string;
  budgetPaise?: number;
  budgetText?: string;
  neededBy?: Date;
  quantity?: number;
  description: string;
  imageUrls?: string[];
};

async function loadRequestByNumber(requestNumber: string) {
  return prisma.customRequest.findUnique({
    where: { requestNumber },
    include: { images: { orderBy: { createdAt: "asc" } } },
  });
}

export type LoadedCustomRequest = NonNullable<Awaited<ReturnType<typeof loadRequestByNumber>>>;

export function serializePublicCustomRequest(request: LoadedCustomRequest) {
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
    images: request.images.map((image) => ({ id: image.id, url: image.url })),
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}

function kolkataDateString(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function normalizeNeededBy(value: Date): Date {
  const dateStr = kolkataDateString(value);
  const todayStr = kolkataDateString(new Date());
  if (dateStr < todayStr) {
    throw validationError("neededBy date cannot be in the past");
  }
  return new Date(`${dateStr}T00:00:00.000Z`);
}

export async function createCustomRequest(input: CreateCustomRequestInput) {
  const phone = normalisePhone(input.phone);
  if (!phone) throw validationError("Enter a valid phone number");

  const neededBy = input.neededBy ? normalizeNeededBy(input.neededBy) : null;

  const imageUrls = input.imageUrls ?? [];
  if (imageUrls.some((url) => !isCloudinaryUrl(url))) {
    throw validationError("Reference images must be uploaded to Cloudinary");
  }

  const result = await prisma.$transaction(async (tx) => {
    const sequence = await tx.customRequestNumberSequence.update({
      where: { id: 1 },
      data: { nextValue: { increment: 1 } },
    });
    const requestNumber = `CR-${String(sequence.nextValue - 1).padStart(2, "0")}`;

    const request = await tx.customRequest.create({
      data: {
        requestNumber,
        userId: input.userId ?? null,
        name: input.name,
        phone,
        email: input.email ?? null,
        occasion: input.occasion ?? null,
        itemType: input.itemType ?? null,
        colours: input.colours ?? null,
        budget: input.budgetPaise ?? null,
        budgetText: input.budgetText ?? null,
        neededBy,
        quantity: input.quantity ?? 1,
        description: input.description,
        images: {
          create: imageUrls.map((url) => ({ url })),
        },
      },
      include: { images: true },
    });
    return request;
  });

  return serializePublicCustomRequest(result);
}

export async function getTrackableRequest(requestNumber: string, phone: string) {
  const normalized = normalisePhone(phone);
  const request = await loadRequestByNumber(requestNumber.trim().toUpperCase());
  if (!request || !normalized || normalisePhone(request.phone) !== normalized) {
    throw notFound("Custom request not found");
  }
  return serializePublicCustomRequest(request);
}
