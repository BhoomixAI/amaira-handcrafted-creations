import { prisma } from "../../db";

export async function listCustomers(page: number, limit: number, q?: string) {
  const where = {
    role: "CUSTOMER" as const,
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q } },
            { email: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  const ids = users.map((user) => user.id);
  const [stats, lastOrders] = await Promise.all([
    ids.length
      ? prisma.order.groupBy({
          by: ["userId"],
          where: { userId: { in: ids }, paymentStatus: "PAID" },
          _sum: { total: true },
          _count: { _all: true },
        })
      : [],
    ids.length
      ? prisma.order.findMany({
          where: { userId: { in: ids } },
          orderBy: { placedAt: "desc" },
          distinct: ["userId"],
          select: { userId: true, placedAt: true },
        })
      : [],
  ]);

  const statsByUser = new Map(stats.filter((row) => row.userId).map((row) => [row.userId!, row]));
  const lastOrderByUser = new Map(
    lastOrders.filter((row) => row.userId).map((row) => [row.userId!, row.placedAt]),
  );

  return {
    customers: users.map((user) => {
      const stat = statsByUser.get(user.id);
      return {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        createdAt: user.createdAt,
        paidOrderCount: stat?._count._all ?? 0,
        totalSpentPaise: stat?._sum.total ?? 0,
        lastOrderAt: lastOrderByUser.get(user.id) ?? null,
      };
    }),
    total,
  };
}
