import { requireAdminPage } from "@/lib/auth";
import { getAdminPortfolio } from "@/lib/data/repository";
import { ExhibitionsManager } from "@/components/admin/ExhibitionsManager";

export default async function AdminExhibitionsPage() {
  await requireAdminPage();
  const portfolio = await getAdminPortfolio();
  return <ExhibitionsManager initialExhibitions={portfolio.exhibitions} />;
}
