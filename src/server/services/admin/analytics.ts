import { prisma } from "../../db";

function startOfTodayKolkata(): Date {
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffsetMs);
  ist.setUTCHours(0, 0, 0, 0);
  return new Date(ist.getTime() - istOffsetMs);
}

async function ordersAndRevenueSince(since: Date) {
  const [count, revenue] = await Promise.all([
    prisma.order.count({ where: { placedAt: { gte: since } } }),
    prisma.order.aggregate({
      where: { placedAt: { gte: since }, paymentStatus: "PAID" },
      _sum: { total: true },
    }),
  ]);
  return { orders: count, revenuePaise: revenue._sum.total ?? 0 };
}

export async function getAnalytics() {
  const todayStart = startOfTodayKolkata();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [today, last7d, last30d, pendingOrders, newCustomRequests, lowStock, topSales] =
    await Promise.all([
      ordersAndRevenueSince(todayStart),
      ordersAndRevenueSince(sevenDaysAgo),
      ordersAndRevenueSince(thirtyDaysAgo),
      prisma.order.count({
        where: {
          status: { in: ["ORDER_PLACED", "ORDER_CONFIRMED", "PROCESSING", "READY_TO_SHIP"] },
        },
      }),
      prisma.customRequest.count({ where: { status: "NEW" } }),
      prisma.productVariant.findMany({
        where: { stock: { lte: 3 }, isActive: true, product: { isActive: true } },
        orderBy: [{ stock: "asc" }, { product: { name: "asc" } }],
        take: 10,
        include: { product: { select: { id: true, name: true, slug: true } } },
      }),
      prisma.orderItem.groupBy({
        by: ["productId"],
        where: { productId: { not: null }, order: { paymentStatus: "PAID" } },
        _sum: { quantity: true, lineTotal: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

  const topProductIds = topSales
    .map((row) => row.productId)
    .filter((id): id is string => id !== null);
  const products = topProductIds.length
    ? await prisma.product.findMany({
        where: { id: { in: topProductIds } },
        select: { id: true, name: true, slug: true },
      })
    : [];
  const productNames = new Map(products.map((product) => [product.id, product.name]));

  return {
    today,
    last7d,
    last30d,
    pendingOrders,
    newCustomRequests,
    lowStock: lowStock.map((variant) => ({
      variantId: variant.id,
      productId: variant.product.id,
      productName: variant.product.name,
      variantName: variant.name,
      stock: variant.stock,
    })),
    topProducts: topSales.map((row) => ({
      productId: row.productId,
      productName: row.productId
        ? (productNames.get(row.productId) ?? "Unknown product")
        : "Unknown",
      unitsSold: row._sum.quantity ?? 0,
      revenuePaise: row._sum.lineTotal ?? 0,
    })),
  };
}
