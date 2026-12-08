import fs from "node:fs";
import path from "node:path";
import { parseMarkdownFile, extractTitleAndSummary } from "@/lib/content/parse";
import { stripLeadingTitle } from "@/lib/markdown";
import { releaseAssetUrl } from "@/lib/site";
import { IS_CN } from "@/lib/deploy-region";
import type { ReleaseChannel, ReleaseDownload, ReleaseEntry } from "@/lib/content/types";

const releasesDir = path.join(process.cwd(), "public", "releases");

type Locale = "zh-CN" | "en-US";

type FrontmatterDownload = {
  id?: string;
  platform?: string;
  arch?: string;
  filename?: string;
  size?: string;
  url?: string;
};

/** 国内版（2026-12-08）：下载条目只认 cn-hosted.json（版本 → 已传到国内服务器的文件），由 scripts/upload-installers-cn.sh
 *  上传成功后写入。不在清单里的版本照常显示更新说明，下载处显示「安装包暂未开放」，不给一个点了 404 的链接；
 *  国内传了而 GitHub 没传的平台（比如 0.1.27 的 Windows 包）也能出下载按钮。 */
function cnHosted(version: string): FrontmatterDownload[] | null {
  const file = path.join(releasesDir, "cn-hosted.json");
  if (!fs.existsSync(file)) return null;
  const all = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, FrontmatterDownload[]>;
  return all[version] ?? null;
}

function readLocale(version: string, locale: Locale) {
  const file = locale === "en-US" ? `${version}.en.md` : `${version}.md`;
  const full = path.join(releasesDir, file);
  if (!fs.existsSync(full)) {
    const fallback = path.join(releasesDir, `${version}.md`);
    if (locale === "en-US" && fs.existsSync(fallback)) return parseMarkdownFile(fallback);
    return null;
  }
  return parseMarkdownFile(full);
}

function buildDownloads(data: Record<string, unknown>, tag: string, channel: ReleaseChannel, version: string): ReleaseDownload[] {
  const front = Array.isArray(data.downloads) ? (data.downloads as FrontmatterDownload[]) : [];
  const hosted = IS_CN ? cnHosted(version) : front;
  const list = hosted ?? front;
  return list
    .filter((item) => item && item.filename)
    .map((item, index) => {
      const filename = String(item.filename);
      const href = channel !== "released" || !hosted ? null : IS_CN ? releaseAssetUrl(tag, filename) : item.url || releaseAssetUrl(tag, filename);
      return {
        id: item.id ? String(item.id) : `asset-${index + 1}`,
        platform: item.platform ? String(item.platform) : "",
        arch: item.arch ? String(item.arch) : "",
        filename,
        size: item.size ? String(item.size) : undefined,
        href: href || null,
      };
    });
}

function readRelease(version: string): ReleaseEntry | null {
  const zh = readLocale(version, "zh-CN");
  if (!zh) return null;
  const en = readLocale(version, "en-US") ?? zh;
  const data = zh.data;
  const channel = (data.channel as ReleaseChannel) ?? "upcoming";
  const tag = data.tag ? String(data.tag) : `v${version}`;
  const zhHead = extractTitleAndSummary(zh.content);
  const enHead = extractTitleAndSummary(en.content);
  return {
    version: data.version ? String(data.version) : version,
    tag,
    date: data.date ? String(data.date) : null,
    channel,
    titleZh: data.headline ? String(data.headline) : zhHead.title,
    titleEn: data.headline ? String(data.headline) : enHead.title,
    summaryZh: zhHead.summary,
    summaryEn: enHead.summary,
    downloads: buildDownloads(data, tag, channel, data.version ? String(data.version) : version),
  };
}

export function getReleases(): ReleaseEntry[] {
  if (!fs.existsSync(releasesDir)) return [];
  const versions = fs
    .readdirSync(releasesDir)
    .filter((file) => file.endsWith(".md") && !file.endsWith(".en.md"))
    .map((file) => file.slice(0, -3));
  return versions
    .map(readRelease)
    .filter((entry): entry is ReleaseEntry => Boolean(entry))
    .sort((a, b) => {
      const dateA = a.date ?? "9999-99-99";
      const dateB = b.date ?? "9999-99-99";
      return dateA === dateB ? b.version.localeCompare(a.version) : dateB.localeCompare(dateA);
    });
}

export function getRelease(version: string): ReleaseEntry | undefined {
  return getReleases().find((entry) => entry.version === version);
}

export function readReleaseBody(version: string, locale: Locale): string {
  const parsed = readLocale(version, locale) ?? readLocale(version, "zh-CN");
  return parsed ? stripLeadingTitle(parsed.content) : "";
}
