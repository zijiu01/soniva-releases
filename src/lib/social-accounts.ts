/*
 * 公众号和三个视频账号（2026-12-09 用户定：只在页脚放这四个二维码；「场景」页原来那一栏和页脚重复，删了）。
 * 视频号写全「微信视频号」，一看就知道要用微信扫（2026-12-09 用户定）。
 * 二维码图片在 public/qr/：official.jpg 是含觉公众号的真码（抄自企业官网 inwake-website public/images/qr/official.jpg）；
 * channels / douyin / xiaohongshu 三张暂时是同一张公众号码占位，用户拿到真码后直接替换同名文件即可，代码不用改。
 * url 是账号主页地址，有了码就能点；视频号网页上没有主页链接，只放码。
 */
type WebsiteLanguage = "zh-CN" | "en-US";

// 下载中心可能带 basePath 发布（GitHub Pages 项目站），<img> 不会自动补前缀
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type SocialAccount = { id: "official" | "channels" | "douyin" | "xiaohongshu"; name: Record<WebsiteLanguage, string>; qr: string; url?: string };

export const SOCIAL_ACCOUNTS: SocialAccount[] = [
  { id: "official", name: { "zh-CN": "微信公众号", "en-US": "WeChat Official Account" }, qr: `${BASE}/qr/official.jpg` },
  { id: "channels", name: { "zh-CN": "微信视频号", "en-US": "WeChat Channels" }, qr: `${BASE}/qr/channels.jpg` },
  { id: "douyin", name: { "zh-CN": "抖音", "en-US": "Douyin" }, qr: `${BASE}/qr/douyin.jpg` },
  { id: "xiaohongshu", name: { "zh-CN": "小红书", "en-US": "Xiaohongshu" }, qr: `${BASE}/qr/xiaohongshu.jpg` },
];
