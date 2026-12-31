export type PlateLayout =
  | "full"
  | "wide-left"
  | "wide-right"
  | "narrow-left"
  | "narrow-right"
  | "center";

export type PlateAspect = "3:2" | "4:5" | "1:1" | "16:10" | "2:3" | "4:3";

export type ExhibitionType =
  | "Solo Exhibition"
  | "Group Exhibition"
  | "Screening"
  | "Publication"
  | "Talk";

export type ExhibitionStatus = "Upcoming" | "Current" | "Past";

export interface GearItem {
  name: string;
  category: string;
  note: string;
}

export interface HeroSlide {
  image_url: string | null;
  image_path: string | null;
  alt_text: string;
}

export interface SiteSettings {
  id: number;
  photographer_name: string;
  handle: string;
  hero_title: string;
  hero_subtitle: string;
  hero_metadata: string;
  hero_caption: string;
  hero_image_url: string | null;
  hero_image_path: string | null;
  hero_image_alt: string;
  hero_slides_json: HeroSlide[];
  about_heading: string;
  artist_statement: string;
  biography: string;
  location: string;
  gear_json: GearItem[];
  portrait_image_url: string | null;
  portrait_image_path: string | null;
  portrait_image_alt: string;
  contact_email: string;
  instagram_url: string;
  colophon: string;
  copyright_line: string;
  seo_description: string;
  updated_at: string;
}

export interface Series {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  location: string;
  year: string;
  essay: string;
  cover_image_url: string | null;
  cover_image_path: string | null;
  cover_image_alt: string;
  expected_frame_count: number;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  series_id: string | null;
  title: string;
  plate_number: string;
  caption: string;
  alt_text: string;
  location: string;
  captured_date: string;
  camera_note: string;
  image_url: string | null;
  image_path: string | null;
  layout_span: PlateLayout;
  aspect_ratio: PlateAspect;
  is_selected: boolean;
  selected_order: number;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Exhibition {
  id: string;
  title: string;
  type: ExhibitionType;
  venue: string;
  city: string;
  country: string;
  year: string;
  dates_label: string;
  status: ExhibitionStatus;
  description: string;
  external_url: string;
  image_url: string | null;
  image_path: string | null;
  image_alt: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SeriesWithCount extends Series {
  photo_count: number;
  preview_image_url: string | null;
  preview_image_alt: string;
}

export interface PortfolioSnapshot {
  settings: SiteSettings;
  series: Series[];
  photos: Photo[];
  exhibitions: Exhibition[];
  mode: "supabase" | "local";
}

export interface AdminSession {
  authenticated: boolean;
  email: string | null;
  mode: "supabase" | "local";
}
