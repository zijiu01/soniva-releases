import { SonivaLogo } from "../soniva-logo";
import { IS_CN, brandName } from "@/lib/deploy-region";
import type { ShellLocale } from "./copy";

/*
 * 页头页脚左上角的「标志 + 品牌名」（2026-12-08 用户定：和企业官网 inwake.cn 页头一样大小，不显示 ™）。
 * 数值照抄 inwake-website apps/website/src/components/site-header.tsx：标志 24px、间距 7px、
 * 品牌名 18px 加粗宋体、字距 0.12em。企业官网自带思源宋体网络字体，这里只用系统宋体（Mac 上是宋体-简），不为两个字多加载字体。
 * 旧 Soniva 版（NEXT_PUBLIC_DEPLOY_REGION=global）照旧。
 */
export function BrandLockup({ locale, animated = false, size = "lg" }: { locale: ShellLocale; animated?: boolean; size?: "lg" | "sm" }) {
  if (!IS_CN) return <span className="flex items-center gap-1"><SonivaLogo animated={animated} /><span className={size === "lg" ? "text-lg font-medium" : undefined}>{brandName(locale)}</span></span>;
  return <span className="flex items-center gap-[7px]">
    <SonivaLogo />
    <span className="text-[18px] font-semibold leading-none tracking-[0.12em]" style={{ fontFamily: '"Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", serif' }}>{brandName(locale)}</span>
  </span>;
}
