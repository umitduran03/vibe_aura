import AdminDashboardClient from "@/components/admin/AdminDashboardClient";
import { isAdminConfigured, isAdminServerAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const isAuthenticated = await isAdminServerAuthenticated();
  const isConfigured = isAdminConfigured();

  return (
    <AdminDashboardClient
      initialAuthenticated={isAuthenticated}
      isConfigured={isConfigured}
    />
  );
}
