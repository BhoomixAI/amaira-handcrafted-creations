import { prisma } from "../../db";

export async function getAnalytics() {
  const [
    orderCount,
    revenue,
    pendingOrders,
    cancelRequests,
    newRequests,
    lowStock,
    topSales,
    topViews,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { total: true } }),
    prisma.order.count({
      where: { status: { in: ["ORDER_PLACED", "ORDER_CONFIRMED", "PROCESSING", "READY_TO_SHIP"] } },
    }),
    prisma.order.count({ where: { cancelRequestedAt: { not: null } } }),
    prisma.customRequest.count({ where: { status: "NEW" } }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 3 }, isActive: true },
      orderBy: { stock: "asc" },
      take: 10,
      include: { product: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      where: { productId: { not: null } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.productEvent.groupBy({
      by: ["productId"],
      where: { type: "VIEW" },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 5,
    }),
  ]);

  const topProductIds = topSales
    .map((row) => row.productId)
    .filter((id): id is string => id !== null);
  const viewedProductIds = topViews.map((row) => row.productId);
  const productIds = [...new Set([...topProductIds, ...viewedProductIds])];
  const products = productIds.length
    ? await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, name: true, slug: true },
      })
    : [];
  const productNames = new Map(products.map((product) => [product.id, product]));

  return {
    orderCount,
    paidRevenuePaise: revenue._sum.total ?? 0,
    pendingOrders,
    pendingCancellationRequests: cancelRequests,
    newCustomRequests: newRequests,
    lowStock: lowStock.map((variant) => ({
      variantId: variant.id,
      productId: variant.product.id,
      productName: variant.product.name,
      variantName: variant.name,
      stock: variant.stock,
    })),
    topSelling: topSales.map((row) => ({
      productId: row.productId,
      productName: row.productId ? (productNames.get(row.productId)?.name ?? null) : null,
      unitsSold: row._sum.quantity ?? 0,
    })),
    mostViewed: topViews.map((row) => ({
      productId: row.productId,
      productName: productNames.get(row.productId)?.name ?? null,
      views: row._count?.id ?? 0,
    })),
  };
}
