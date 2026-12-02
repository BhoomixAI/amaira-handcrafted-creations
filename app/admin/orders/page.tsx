"use client";

import { useState } from "react";
import { useApi } from "@/lib/use-api";

type OrdersPageData = {
  orders: Array<{
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    itemsCount: number;
  }>;
  total: number;
};

export default function AdminOrdersPage() {
  const { data: rawData } = useApi<OrdersPageData>("/admin/orders");
  const data = rawData as OrdersPageData | null;

  if (!data) {
    return <div className="p-4">Loading orders...</div>;
  }

  return (
    <div className="p-4">
      <div className="mb-4">
        <p>Orders management area.</p>
      </div>

      {data.orders && data.orders.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {data.orders.map((order) => (
            <div
              key={order.orderNumber}
              className="border rounded p-4 hover:bg-gray-50 transition-colors"
            >
              <div>
                <span className="font-medium">{order.orderNumber}</span>
                <span className="text-sm text-gray-500">{order.customerName}</span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone: {order.customerPhone}</p>
                <p className="text-sm text-gray-500">Items: {order.itemsCount}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>No orders found.</p>
      )}

      <div className="mt-4">
        <p>Total: {data.total} orders</p>
      </div>
    </div>
  );
}
