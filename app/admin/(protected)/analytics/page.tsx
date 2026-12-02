import { getAnalytics } from "@/server/services/admin/analytics";
import { getStoreSettings } from "@/server/services/settings";

export const revalidate = 60;

export default async function AnalyticsPage() {
  const settings = await getStoreSettings();

  const analytics = await getAnalytics();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h2 className="text-2xl font-bold mb-6">Admin Analytics</h2>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="p-4 border rounded">
          <h3>Orders</h3>
          <p>{analytics.orderCount || 0} total</p>
        </div>
        <div className="p-4 border rounded">
          <h3>Customers</h3>
          <p>{analytics.newCustomRequests || 0} new custom requests</p>
        </div>
        <div className="p-4 border rounded">
          <h3>Revenue</h3>
          <p>{analytics.paidRevenuePaise ? analytics.paidRevenuePaise / 100 : 0}</p>
        </div>
      </div>

      <div className="mt-8">
        <p>Featured coupon: {settings.featuredCouponCode || "None set"}</p>
      </div>
    </div>
  );
}