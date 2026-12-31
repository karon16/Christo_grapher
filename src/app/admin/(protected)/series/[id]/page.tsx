import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { getAdminPortfolio } from "@/lib/data/repository";
import { SeriesDetailEditor } from "@/components/admin/SeriesDetailEditor";

export default async function AdminSeriesDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;
  const portfolio = await getAdminPortfolio();
  const series = portfolio.series.find((s) => s.id === id);
  if (!series) {
    notFound();
  }
  const photos = portfolio.photos
    .filter((p) => p.series_id === series.id)
    .sort((a, b) => a.sort_order - b.sort_order);

  return <SeriesDetailEditor initialSeries={series} initialPhotos={photos} />;
}
