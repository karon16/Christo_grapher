import { requireAdminPage } from "@/lib/auth";
import {
  enrichSeriesWithCounts,
  getAdminPortfolio,
} from "@/lib/data/repository";
import { SeriesManager } from "@/components/admin/SeriesManager";

export default async function AdminSeriesPage() {
  await requireAdminPage();
  const portfolio = await getAdminPortfolio();
  const enriched = enrichSeriesWithCounts(portfolio.series, portfolio.photos);
  return <SeriesManager initialSeries={enriched} />;
}
