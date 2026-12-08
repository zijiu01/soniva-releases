import type { Dictionary } from "@/lib/i18n";
import { IS_CN, localizeCopy } from "@/lib/deploy-region";

const base: Dictionary = {
  "zh-CN": {
    title: "下载 Soniva", eyebrow: "Soniva 桌面端", lead: "素材存在你自己的硬盘上，AI 就长在库上。",
    version: "当前版本", mac: "macOS & Windows", cardTitle: "下载 Mac 版", apple: "Apple 芯片", intel: "Intel 芯片",
    download: "下载 .dmg", unavailable: "安装包暂未开放", defaultChip: "已为你选好 Apple 芯片，不对可以换。",
    detectedChip: "已根据设备选择芯片版本，也可以手动切换。", manualChip: "已切换芯片版本。",
    chipHelp: "不确定自己的芯片？", chipTip: "点击左上角苹果菜单 → 关于本机。显示「芯片」选 Apple 芯片，显示「处理器 Intel」选 Intel 芯片。",
    installHelp: "安装遇到问题？", releaseNotes: "查看更新说明",
    otherDevices: "Windows 安装包还在筹备，你也可以先在浏览器打开 Soniva。",
    browser: "在浏览器打开", packageNote: "安装包通过 GitHub Releases 分发。",
    windows: "Windows · 筹备中，尚未提供安装包。", tabMac: "Mac 版", tabWindows: "Windows 版",
    cardTitleWin: "下载 Windows 版", downloadWin: "下载安装包 .exe", portableWin: "免安装便携版 .exe",
    smartScreen: "安装包未签名：首次运行如遇 SmartScreen 提示，点「更多信息 → 仍要运行」。",
    installTitle: "三步，开始整理你的素材", step1: "打开安装包", detail1: "下载完成后，双击 .dmg 文件。",
    step2: "拖入应用程序", detail2: "将 Soniva 拖到 Applications 文件夹。", step3: "打开 Soniva", detail3: "从应用程序启动，创建你的第一个素材库。",
    winStep1: "运行安装包", winDetail1: "双击下载的 setup .exe 文件。",
    winStep2: "完成安装向导", winDetail2: "按向导下一步即可，默认装到当前用户目录，不需要管理员权限。",
    winStep3: "打开 Soniva", winDetail3: "首次运行如遇 SmartScreen 提示，选「更多信息 → 仍要运行」。",
    nextHelp: "首次启动与建库", extension: "搭配浏览器插件", timelineTitle: "一直在更新", timelineLead: "每次发布和真实开发记录，都在这里。",
  },
  "en-US": {
    title: "Download Soniva", eyebrow: "Soniva for Desktop", lead: "Your assets stay on your drive. AI works right inside your library.",
    version: "Current version", mac: "macOS & Windows", cardTitle: "Download for Mac", apple: "Apple silicon", intel: "Intel chip",
    download: "Download .dmg", unavailable: "Installer unavailable", defaultChip: "Apple silicon is selected. Switch if your Mac has an Intel chip.",
    detectedChip: "Selected for your device. You can also switch manually.", manualChip: "Chip version changed.",
    chipHelp: "Not sure which chip you have?", chipTip: "Open the Apple menu → About This Mac. Choose Apple silicon for “Chip”, or Intel for “Processor Intel”.",
    installHelp: "Need help installing?", releaseNotes: "Read release notes",
    otherDevices: "The Windows installer is still in preparation; you can start in your browser meanwhile.",
    browser: "Open in browser", packageNote: "Installers are distributed via GitHub Releases.",
    windows: "Windows · In preparation. No installer available yet.", tabMac: "Mac", tabWindows: "Windows",
    cardTitleWin: "Download for Windows", downloadWin: "Download installer (.exe)", portableWin: "Portable (.exe, no install)",
    smartScreen: "The installer is unsigned: if SmartScreen warns on first run, click “More info → Run anyway”.",
    installTitle: "Three steps to your first library", step1: "Open the installer", detail1: "Double-click the downloaded .dmg file.",
    step2: "Drag to Applications", detail2: "Move Soniva into your Applications folder.", step3: "Open Soniva", detail3: "Launch from Applications and create your first asset library.",
    winStep1: "Run the installer", winDetail1: "Double-click the downloaded setup .exe file.",
    winStep2: "Follow the wizard", winDetail2: "Next → next is all it takes; it installs to your user folder, no admin rights needed.",
    winStep3: "Open Soniva", winDetail3: "If SmartScreen warns on first launch, choose “More info → Run anyway”.",
    nextHelp: "First launch & library setup", extension: "Get the browser extension", timelineTitle: "Always moving forward", timelineLead: "Every release and real development update, in one place.",
  },
};

// 国内版（2026-12-08）：品牌换月藏 / Invela；安装包在本站服务器，不走 GitHub。
// 安装包和装好的应用名字仍叫 Soniva，拖拽那一步照实说，免得用户在安装窗口里找不到「月藏」。
const cnOverrides: Dictionary = {
  "zh-CN": { packageNote: "安装包由含觉科技发布，国内直连下载。", detail2: "将 Soniva（月藏的应用名）拖到 Applications 文件夹。" },
  "en-US": { packageNote: "Installers are published by Inwake and served from mainland China.", detail2: "Move Soniva (Invela’s app name) into your Applications folder." },
};

export const downloadCopy: Dictionary = IS_CN
  ? { "zh-CN": { ...localizeCopy(base["zh-CN"], "zh-CN"), ...cnOverrides["zh-CN"] }, "en-US": { ...localizeCopy(base["en-US"], "en-US"), ...cnOverrides["en-US"] } }
  : base;
