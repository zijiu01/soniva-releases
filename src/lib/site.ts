import { IS_CN, BRAND_ZH } from "@/lib/deploy-region";

export const site = {
  name: BRAND_ZH,
  product: IS_CN ? "月藏桌面端" : "Soniva 桌面端",
  description: IS_CN
    ? "月藏桌面端下载中心：下载安装包、阅读开发日志、版本时间线与安装排障文档。"
    : "Soniva 桌面端的公开发布仓库：下载安装包、阅读开发日志、版本时间线与安装排障文档。",
  officialUrl: IS_CN ? "https://invela.inwake.cn" : "https://www.soniva.uk",
  // 下载计数发往这里的 /api/downloads/track；国内版发国内网页应用，数据不出境
  appUrl: IS_CN ? "https://app.invela.inwake.cn" : "https://app.soniva.uk",
  /** GitHub 仓库 slug，形如 "owner/repo"。未配置时页面隐藏相关外链。国内版不链 GitHub（国内常打不开）。 */
  githubRepo: IS_CN ? "" : process.env.NEXT_PUBLIC_GITHUB_REPO ?? "",
} as const;

/**
 * 国内版安装包的存放地址（2026-12-08）。
 * 先放在本站服务器 ~/apps/invela-download/files/<tag>/ 下，由站内 nginx 托管（scripts/upload-installers-cn.sh 上传）；
 * 对象存储加 CDN（dl.inwake.cn，知识库蜻瞳#1.2.4.4）开了以后，构建时设 NEXT_PUBLIC_CN_FILES_BASE 换过去，页面代码不动。
 */
const cnFilesBase = (process.env.NEXT_PUBLIC_CN_FILES_BASE ?? "https://download.invela.inwake.cn/files").replace(/\/$/, "");

export function githubUrl(path = ""): string | null {
  if (!site.githubRepo) return null;
  return `https://github.com/${site.githubRepo}${path}`;
}

export function releaseAssetUrl(tag: string, filename: string): string | null {
  if (IS_CN) return `${cnFilesBase}/${tag}/${filename}`;
  if (!site.githubRepo) return null;
  return `https://github.com/${site.githubRepo}/releases/download/${tag}/${filename}`;
}

export function releasesPageUrl(): string | null {
  return githubUrl("/releases");
}
