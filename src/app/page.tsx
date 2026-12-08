import type { Metadata } from "next";
import { DownloadHero } from "@/components/download/download-hero";
import { InstallSteps } from "@/components/download/install-steps";
import { TimelineView } from "@/components/devlog/timeline-view";
import { getTimelineEntries } from "@/lib/content/timeline";
import { getReleases } from "@/lib/content/releases";
import { IS_CN, localizeBrand } from "@/lib/deploy-region";

// 国内版（2026-12-08）品牌换月藏、地址换 download.invela.inwake.cn；国际版原样
const home = IS_CN ? "https://download.invela.inwake.cn/" : "https://download.soniva.uk/";
const brand = IS_CN ? "月藏" : "Soniva";
export const metadata: Metadata = {
  title: { absolute: `下载中心 · ${brand}` },
  description: localizeBrand("下载 Soniva Mac 桌面端，选择 Apple 芯片或 Intel 安装包。查看安装指引、版本更新和真实开发记录。"),
  alternates: { canonical: home },
  openGraph: { title: `下载中心 · ${brand}`, url: home, description: "选择适合你的 Mac 安装包，三步开启本地素材库。" },
};

export default function HomePage() {
  const latest = getReleases().find((release) => release.channel === "released" && release.downloads.some((asset) => asset.href));
  return (
    <>
      <DownloadHero release={latest} />
      <InstallSteps />
      <TimelineView entries={getTimelineEntries()} />
    </>
  );
}
