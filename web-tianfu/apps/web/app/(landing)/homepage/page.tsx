import type { Metadata } from "next";
import { TianfuLanding } from "@/features/landing/components/tianfu-landing";

export const metadata: Metadata = {
  title: "Homepage",
  description:
    "天覆科技 — source-available platform that turns coding agents into real teammates. Assign tasks, track progress, compound skills.",
  openGraph: {
    title: "天覆科技",
    description:
      "Manage your human + agent workforce in one place.",
    url: "/homepage",
  },
  alternates: {
    canonical: "/homepage",
  },
};

export default function HomepagePage() {
  return <TianfuLanding />;
}
