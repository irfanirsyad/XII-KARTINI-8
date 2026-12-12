import React from "react";
import { getLandingData } from "@/lib/data/landing";
import { LandingExperience } from "@/components/landing/LandingExperience";

export const revalidate = 3600;

export default async function HomePage() {
  const data = await getLandingData();
  return <LandingExperience data={data} />;
}
