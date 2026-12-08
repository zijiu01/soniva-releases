import { IS_CN } from "./deploy-region";

// Local previews must not jump into the unchanged production sites.
const preview = process.env.NODE_ENV === "development";
// 国内版（2026-12-08）：官网 invela.inwake.cn、网页应用 app.invela.inwake.cn、插件站 plugin.invela.inwake.cn、
// 下载中心（本站）download.invela.inwake.cn。和官网、插件站的 website-urls.ts 一致。
const cnMarketing = "https://invela.inwake.cn";
export const marketingUrl = preview ? "http://localhost:3001" : IS_CN ? cnMarketing : "https://www.soniva.uk";
export const appUrl = preview ? "http://localhost:3000" : IS_CN ? "https://app.invela.inwake.cn" : "https://app.soniva.uk";
export const downloadUrl = preview ? "http://localhost:3002" : IS_CN ? "https://download.invela.inwake.cn" : "https://download.soniva.uk";
export const pluginUrl = preview ? "http://localhost:3003" : IS_CN ? "https://plugin.invela.inwake.cn" : "https://plugin.soniva.uk";

export function previewWebsiteHref(href: string) {
  if (!preview) return href;
  for (const [origin, target] of [["https://www.soniva.uk", marketingUrl], ["https://app.soniva.uk", appUrl], ["https://download.soniva.uk", downloadUrl], ["https://plugin.soniva.uk", pluginUrl]]) {
    if (href === origin || href.startsWith(`${origin}/`)) return href.replace(origin, target);
  }
  return href;
}

/** 国内版：开发日志、文档正文里写死的海外站网址换成国内站；国际版原样。和官网同名函数一致。 */
export function localizeSiteUrls(text: string) {
  if (!IS_CN) return text;
  return text.replaceAll("https://app.soniva.uk", appUrl).replaceAll("https://download.soniva.uk", downloadUrl)
    .replaceAll("https://plugin.soniva.uk", pluginUrl).replaceAll("https://www.soniva.uk", marketingUrl);
}
