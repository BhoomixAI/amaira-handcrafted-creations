import { useState, useEffect } from "react";
import { useApi } from "@/lib/use-api";
import { ButtonLink } from "@/components/ui";

type AdminNavItem = {
  href: string;
  label: string;
};

const navItems: AdminNavItem[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/custom-requests", label: "Custom Requests" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { data } = useApi("/api/auth/me");

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        // User authenticated
      })
      .catch(() => {
        // Not authenticated
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-medium text-sm text-gray-700">Amaira Handcraft Creation</h2>
      </div>

      <div className="p-4">{children}</div>

      <div className="pt-4 border-t border-gray-200">
        <nav className="flex items-center gap-4 px-4 py-2">
          {navItems.map((item) => (
            <a
              href={item.href}
              key={item.href}
              className="text-sm text-gray-600 hover:text-indigo-600 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-2">
          <ButtonLink href="/"
            className="px-4 py-2 rounded-md border border-gray-300 text-sm"
          >
            Back to store
          </ButtonLink>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 rounded-md text-sm text-red-600"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}