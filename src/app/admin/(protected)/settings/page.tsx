import { requireAdminPage } from "@/lib/auth";
import { getAdminPortfolio } from "@/lib/data/repository";
import { SettingsEditor } from "@/components/admin/SettingsEditor";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const portfolio = await getAdminPortfolio();
  return <SettingsEditor initialSettings={portfolio.settings} />;
}
