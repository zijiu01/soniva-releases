// 国内版开关（NEXT_PUBLIC_DEPLOY_REGION=cn）下下载中心的地址、品牌和安装包地址（2026-12-08）。
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";

const compile = (file) => ts.transpileModule(fs.readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;

function load(region) {
  const env = { NODE_ENV: "production", ...(region ? { NEXT_PUBLIC_DEPLOY_REGION: region } : {}) };
  const deployRegion = {}, urls = {}, site = {}, copy = {};
  vm.runInNewContext(compile("lib/deploy-region.ts"), { exports: deployRegion, process: { env } });
  vm.runInNewContext(compile("lib/website-urls.ts"), { exports: urls, process: { env }, require: () => deployRegion });
  vm.runInNewContext(compile("lib/site.ts"), { exports: site, process: { env }, require: () => deployRegion });
  vm.runInNewContext(compile("components/download/copy.ts"), { exports: copy, require: () => deployRegion });
  return { deployRegion, urls, site, copy };
}

test("不设开关默认就是月藏版（2026-12-08 Soniva 停用，同官网）", () => {
  const { deployRegion, urls } = load(undefined);
  assert.equal(deployRegion.IS_CN, true);
  assert.equal(deployRegion.brandName("en-US"), "Invela");
  assert.equal(deployRegion.localizeBrand("SONIVA · 下载"), "INVELA · 下载", "全大写眉标中文页也换英文名");
  assert.equal(urls.downloadUrl, "https://download.invela.inwake.cn");
});

test("国内版：地址全指 invela.inwake.cn，安装包从本站下载，不链 GitHub", () => {
  const { urls, site } = load("cn");
  assert.equal(urls.marketingUrl, "https://invela.inwake.cn");
  assert.equal(urls.appUrl, "https://app.invela.inwake.cn");
  assert.equal(urls.pluginUrl, "https://invela.inwake.cn/plugin", "插件页 2026-12-09 并进官网，不再有独立插件站");
  assert.equal(urls.downloadUrl, "https://download.invela.inwake.cn");
  assert.equal(site.releaseAssetUrl("v0.1.27", "Soniva-0.1.27-arm64.dmg"), "https://download.invela.inwake.cn/files/v0.1.27/Soniva-0.1.27-arm64.dmg");
  assert.equal(site.releasesPageUrl(), null);
  assert.equal(site.site.appUrl, "https://app.invela.inwake.cn");
  assert.equal(urls.localizeSiteUrls("见 https://plugin.soniva.uk/ 和 https://plugin.invela.inwake.cn/privacy"), "见 https://invela.inwake.cn/plugin/ 和 https://invela.inwake.cn/plugin/privacy");
});

test("国内版：正文换品牌字，但安装包名、应用名、网址不动", () => {
  const { deployRegion } = load("cn");
  const text = "下载 Soniva-0.1.27-arm64.dmg，把 Soniva.app 拖进应用程序，打开 Soniva 后看 soniva-releases 仓库";
  assert.equal(deployRegion.localizeContent(text), "下载 Soniva-0.1.27-arm64.dmg，把 Soniva.app 拖进应用程序，打开月藏后看 soniva-releases 仓库");
  assert.equal(deployRegion.localizeContent("Soniva Desktop 0.1.27", "en-US"), "Invela Desktop 0.1.27");
  assert.equal(deployRegion.COMPANY_LINKS["zh-CN"][0].href, "https://inwake.cn");
});

test("国内版下载文案：标题月藏，拖拽那一步照实说应用名叫 Soniva", () => {
  const { copy } = load("cn");
  assert.equal(copy.downloadCopy["zh-CN"].title, "下载月藏");
  assert.equal(copy.downloadCopy["en-US"].title, "Download Invela");
  assert.match(copy.downloadCopy["zh-CN"].detail2, /Soniva（月藏的应用名）/);
  assert.doesNotMatch(copy.downloadCopy["zh-CN"].packageNote, /GitHub/);
});

test("国际版原样", () => {
  const { urls, site, copy } = load("global");
  assert.equal(urls.downloadUrl, "https://download.soniva.uk");
  assert.equal(site.site.appUrl, "https://app.soniva.uk");
  assert.equal(copy.downloadCopy["zh-CN"].title, "下载 Soniva");
  assert.equal(urls.localizeSiteUrls("https://www.soniva.uk"), "https://www.soniva.uk");
});
