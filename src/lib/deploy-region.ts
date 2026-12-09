/**
 * 部署区域（2026-12-08）：下载中心同一份代码出两版——国际版（download.soniva.uk，GitHub Pages）和国内版
 * （download.invela.inwake.cn，公司服务器）。国内版构建时设 NEXT_PUBLIC_DEPLOY_REGION=cn，国际版不设。
 * 照抄插件站 talkdown/web/src/lib/deploy-region.ts（它又照抄官网），三处改一处要同步另两处。
 */
type WebsiteLanguage = "zh-CN" | "en-US";

// 2026-12-08 用户定：Soniva 品牌停用，全部改用月藏和英文名 Invela（同官网 84e9d954）。默认就是月藏版，
// 只有显式设 NEXT_PUBLIC_DEPLOY_REGION=global 才回到旧的 Soniva 国际版（国际版的发布脚本显式带上它，留着备查）。
export const IS_CN = process.env.NEXT_PUBLIC_DEPLOY_REGION !== "global";

/** 中文品牌名：国内版叫「月藏」（商标），国际版照旧 Soniva。 */
export const BRAND_ZH = IS_CN ? "月藏" : "Soniva";
/** 英文品牌名：国内版英文界面叫 Invela（月藏的英文名，和企业官网 inwake.cn 英文页一致，2026-12-05 同步），国际版照旧 Soniva。 */
export const BRAND_EN = IS_CN ? "Invela" : "Soniva";

export function brandName(locale: WebsiteLanguage) {
  return locale === "zh-CN" ? BRAND_ZH : BRAND_EN;
}

/** 企业官网（运营主体含觉科技），国内版页脚链过去；和企业官网页脚“产品”一栏互链。 */
export const COMPANY_NAME = { "zh-CN": "含觉科技（东莞）有限公司", "en-US": "Inwake" } as const;
export const COMPANY_URL = "https://inwake.cn";
/** 页脚单独一行开头的说明（2026-12-08，同官网）。 */
export const COMPANY_INTRO = { "zh-CN": "月藏是含觉科技的产品", "en-US": "Invela is a product of Inwake" } as const;
/** 国内版页脚的「含觉科技」一栏（2026-12-08 用户定：企业官网链到产品官网，产品这边也链回去互相导流）。 */
export const COMPANY_LINKS = {
  "zh-CN": [{ label: "企业官网", href: COMPANY_URL }, { label: "全部产品", href: `${COMPANY_URL}/products` }, { label: "关于我们", href: `${COMPANY_URL}/about` }],
  "en-US": [{ label: "Company site", href: `${COMPANY_URL}/en` }, { label: "All products", href: `${COMPANY_URL}/en/products` }, { label: "About us", href: `${COMPANY_URL}/en/about` }],
} as const;
/** 联系邮箱：国内版用公司域名邮箱（和企业官网同一个，协议里也写它），国际版照旧。 */
export const CONTACT_EMAIL = IS_CN ? "hello@inwake.cn" : "soniva.cde@gmail.com";

// 中文和英文词之间留的空格，换成中文品牌名后要去掉（“访问 Soniva” → “访问月藏”）
const CJK = "[\\p{Script=Han}，。、；：！？“”‘’（）《》「」—…]";
const SPACE_BEFORE = new RegExp(`(${CJK}) ${BRAND_ZH}`, "gu");
const SPACE_AFTER = new RegExp(`${BRAND_ZH} (?=${CJK})`, "gu");

/** 国内版里把 "Soniva" 换成本语言的品牌名：中文「月藏」、英文 Invela；国际版原样返回。只换品牌词，不碰 soniva.uk 这类小写网址。 */
export function localizeBrand(text: string, locale: WebsiteLanguage = "zh-CN") {
  if (!IS_CN) return text;
  // 全大写的眉标（“SONIVA · …”“SONIVA 定价”）是拉丁字母的标签，中英文页都换成英文名 INVELA，不换「月藏」（2026-12-08 用户定，同官网）
  const upper = text.replace(/\bSONIVA\b/g, BRAND_EN.toUpperCase());
  if (locale !== "zh-CN") return upper.replace(/\bSoniva\b/g, BRAND_EN);
  // 早期文档里的中文名「声动」（"声动（Soniva）""声动 Soniva"）国内版也统一成月藏
  return upper.replace(/声动[（(]Soniva[）)]|声动 Soniva/g, BRAND_ZH).replace(/声动/g, BRAND_ZH).replace(/\bSoniva\b/g, BRAND_ZH).replace(SPACE_BEFORE, `$1${BRAND_ZH}`).replace(SPACE_AFTER, BRAND_ZH);
}

/** 整份文案词典（字符串、数组、对象嵌套）逐个换品牌名；国际版原样返回同一个对象。 */
export function localizeCopy<T>(copy: T, locale: WebsiteLanguage): T {
  if (!IS_CN) return copy;
  if (typeof copy === "string") return localizeBrand(copy, locale) as T;
  if (Array.isArray(copy)) return copy.map((item) => localizeCopy(item, locale)) as T;
  if (copy && typeof copy === "object") return Object.fromEntries(Object.entries(copy).map(([k, v]) => [k, localizeCopy(v, locale)])) as T;
  return copy;
}

/** ICP 备案号（inwake.cn 主体，和公司官网同一个），按法规原样显示、不翻译。 */
export const ICP_NUMBER = "粤ICP备2026196792号";
export const ICP_URL = "https://beian.miit.gov.cn/";

// 下载中心专用（2026-12-08）：安装包、应用本身的名字照旧是 Soniva（Soniva-0.1.27-arm64.dmg、Soniva.app、
// 下载/Soniva导入/），换了品牌字用户就对不上自己硬盘里的文件。这些先挡住再换，换完放回。
const KEEP = /Soniva(?=[-.]\d|\.app|\.dmg|\.exe|导入|[/\\])|[\w.-]*soniva[\w.-]*/g;

/** 开发日志、版本说明、安装文档的正文：国内版换品牌字，但文件名、应用名、网址里的 Soniva 不动；国际版原样。 */
export function localizeContent(text: string, locale: WebsiteLanguage = "zh-CN") {
  if (!IS_CN) return text;
  const kept: string[] = [];
  const masked = text.replace(KEEP, (m) => `\u0000${kept.push(m) - 1}\u0000`);
  return localizeBrand(masked, locale).replace(/\u0000(\d+)\u0000/g, (_, i) => kept[Number(i)]);
}
