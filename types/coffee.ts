export type CoffeeBean = {
  // Database columns for coffee_beans
  user_id?: string; // uuid, nullable
  id?: string | number; // keep optional if present in table
  name?: string; // text, nullable
  origin?: string; // text, nullable
  roast_level?: string; // text, nullable
  process?: string; // text, nullable
  altitude?: string; // text, nullable
  harvest_date?: string; // text, nullable (kept as string)
  roaster?: string; // text, nullable
  aroma_notes?: string; // text, nullable
  tasting_notes?: string; // text, nullable
  image_url?: string; // optional: URL to coffee image if available
  created_at?: string; // timestamptz, defaults now()
  updated_at?: string; // timestamptz, defaults now()
  [key: string]: any;
};
