import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/config/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return { name: SITE_NAME, short_name: "Talos", description: SITE_DESCRIPTION, start_url: "/", display: "standalone", background_color: "#f6f7fb", theme_color: "#f6f7fb", lang: "en-US", icons: [{ src: "/assets/images/legacy-home/logo-small.png", sizes: "512x512", type: "image/png" }] };
}
