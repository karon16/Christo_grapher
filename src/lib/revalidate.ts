import { revalidatePath } from "next/cache";

export function revalidatePortfolio(seriesSlug?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/index");
  revalidatePath("/selected");
  revalidatePath("/exhibitions");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/sitemap.xml");
  if (seriesSlug) {
    revalidatePath(`/series/${seriesSlug}`);
  }
}
