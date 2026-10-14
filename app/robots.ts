import type { MetadataRoute } from "next";
import { getSiteUrl, reglasRobots } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return reglasRobots(getSiteUrl());
}
