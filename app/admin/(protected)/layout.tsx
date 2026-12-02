import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AdminNav } from "@/components/admin/admin-nav";
import styles from "@/components/admin/admin.module.css";
import { SESSION_COOKIE } from "@/lib/cookies";
import { getSessionUserFromToken } from "@/server/auth/session";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const user = await getSessionUserFromToken(cookieStore.get(SESSION_COOKIE)?.value);

  if (!user || user.role !== "ADMIN") {
    redirect("/admin/login");
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          Amaira admin
          <span>Handcraft Creation</span>
        </div>
        <AdminNav />
      </aside>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
