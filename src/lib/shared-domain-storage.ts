import { IS_CN } from "./deploy-region";

// 国内版的官网、网页应用、插件站共用 invela.inwake.cn 这一级
const rootDomain = IS_CN ? "invela.inwake.cn" : "soniva.uk";

export function readSharedCookie(key: string) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escapedKey}=([^;]*)`));
  try { return match ? decodeURIComponent(match[1]) : null; }
  catch { return null; }
}

export function writeSharedCookie(key: string, value: string) {
  const hostname = window.location.hostname;
  const shared = hostname === rootDomain || hostname.endsWith(`.${rootDomain}`);
  // Retire a legacy host-only value before writing the shared-domain preference.
  document.cookie = `${key}=; path=/; max-age=0; SameSite=Lax`;
  const domain = shared ? `; domain=.${rootDomain}` : "";
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=31536000${domain}; SameSite=Lax${secure}`;
}
