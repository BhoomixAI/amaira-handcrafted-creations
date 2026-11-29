import { prisma } from "../../db";
import { notFound } from "../../http/errors";

export async function listReviews() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: { product: { select: { id: true, name: true, slug: true } } },
  });
  return reviews.map((review) => ({
    id: review.id,
    name: review.name,
    text: review.text,
    rating: review.rating,
    product: review.product,
    source: review.source,
    isPublished: review.isPublished,
    createdAt: review.createdAt,
  }));
}

export async function updateReview(id: string, input: { isPublished?: boolean }) {
  const review = await prisma.review.findUnique({ where: { id } });
  if (!review) throw notFound("Review not found");
  return prisma.review.update({
    where: { id },
    data: { isPublished: input.isPublished },
  });
}

export async function deleteReview(id: string) {
  await prisma.review.delete({ where: { id } });
  return { deleted: true };
}
