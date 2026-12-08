"use client";

import Link from "next/link";
import { SonivaLogo } from "../soniva-logo";
import { shellCopy, shellHref, type ShellSite } from "./copy";
import { ShellPreferences, type PreferenceProps } from "./preferences";
import { IS_CN, ICP_NUMBER, ICP_URL, COMPANY_NAME, COMPANY_URL, COMPANY_LINKS, CONTACT_EMAIL, brandName } from "@/lib/deploy-region";

type Props = PreferenceProps & { site: ShellSite; onDownload: (position: string) => void };

export function SiteFooter(props: Props) {
  const { locale, site, onDownload } = props;
  const t = shellCopy[locale];
  const link = (target: "home" | "help" | "download" | "plugin" | "app", path: string) => shellHref(site, target, path, "footer", locale);
  const columns = [
    { title: t.product, links: [
      { label: t.desktop, href: link("download", "/"), download: true, external: true },
      { label: t.browser, href: link("app", "/") }, { label: t.plugin, href: link("plugin", "/"), external: true },
      { label: t.pricing, href: link("home", "/pricing") },
    ] },
    { title: t.helpColumn, links: [
      { label: t.help, href: link("help", "/help") },
      { label: t.changelog, href: link("download", "/#timeline"), external: true },
      { label: t.contact, href: `mailto:${CONTACT_EMAIL}` },
    ] },
    { title: t.termsColumn, links: [
      { label: t.terms, href: link("home", "/terms") }, { label: t.privacy, href: site === "plugin" ? "/privacy/" : link("home", "/privacy") },
      { label: t.refund, href: link("home", "/refund-policy") },
    ] },
    // 国内版多一栏链回企业官网 inwake.cn，和企业官网页脚「产品」一栏互相导流（2026-12-08）
    ...(IS_CN ? [{ title: locale === "zh-CN" ? "含觉科技" : "Inwake", links: COMPANY_LINKS[locale].map((item) => ({ ...item, external: true })) }] : []),
  ];
  return <footer className="border-t border-border bg-background">
    <div className={`${site === "help" ? "help-footer-rail" : "site-rail marketing-grid-frame shell-grid-frame"} py-10`}>
      <div className={`grid grid-cols-2 gap-8 ${IS_CN ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
        {columns.map((column) => <div key={column.title}>
          <p className="text-sm font-medium">{column.title}</p>
          <ul className="mt-4 space-y-1">{column.links.map((item) => <li key={item.href}>
            <Link href={item.href} target={"external" in item && item.external ? "_blank" : undefined} rel={"external" in item && item.external ? "noopener noreferrer" : undefined} onClick={"download" in item && item.download ? () => onDownload("footer") : undefined}
              className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">{item.label}</Link>
          </li>)}</ul>
        </div>)}
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-border pt-6">
        <Link href={link("home", "/")} className="flex items-center gap-1" aria-label={t.home}><SonivaLogo /><span>{brandName(locale)}{IS_CN && <sup className="text-[0.6em]">™</sup>}</span></Link>
        {/* 国内版：版权署运营方含觉科技、链企业官网，挂备案号（按法规原样显示）；国际版照旧署品牌名 */}
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} {IS_CN
          ? <a href={COMPANY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">{COMPANY_NAME[locale]}</a>
          : brandName(locale)}. {t.copyright}
          {IS_CN && <a href={ICP_URL} target="_blank" rel="noreferrer" className="ml-3 hover:text-foreground">{ICP_NUMBER}</a>}</p>
        <ShellPreferences {...props} />
      </div>
    </div>
  </footer>;
}
