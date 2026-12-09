"use client";

import Link from "next/link";
import { BrandLockup } from "./brand-lockup";
import { CompanyBand } from "./company-band";
import { SocialQr } from "./social-qr";
import { shellCopy, shellHref, type ShellSite } from "./copy";
import { ShellPreferences, type PreferenceProps } from "./preferences";
import { IS_CN, ICP_NUMBER, ICP_URL, COMPANY_NAME, COMPANY_URL, CONTACT_EMAIL, brandName } from "@/lib/deploy-region";

type Props = PreferenceProps & { site: ShellSite; onDownload: (position: string) => void };

export function SiteFooter(props: Props) {
  const { locale, site, onDownload } = props;
  const t = shellCopy[locale];
  const link = (target: "home" | "help" | "download" | "plugin" | "app", path: string) => shellHref(site, target, path, "footer", locale);
  const columns = [
    { title: t.product, links: [
      { label: t.desktop, href: link("download", "/"), download: true, external: true },
      { label: t.browser, href: link("app", "/") }, { label: t.plugin, href: link("home", "/plugin"), external: true },
      { label: t.scenes, href: link("home", "/scenes") }, { label: t.pricing, href: link("home", "/pricing") },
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
  ];
  return <footer className="border-t border-border bg-background">
    <div className={`${site === "help" ? "help-footer-rail" : "site-rail marketing-grid-frame shell-grid-frame"} py-10`}>
      {/* 国内版右边放公众号和三个视频账号的二维码（2026-12-09），和本站几栏同一行 */}
      <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
        <div className="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((column) => <div key={column.title}>
            <p className="text-sm font-medium">{column.title}</p>
            <ul className="mt-4 space-y-1">{column.links.map((item) => <li key={item.href}>
              <Link href={item.href} target={"external" in item && item.external ? "_blank" : undefined} rel={"external" in item && item.external ? "noopener noreferrer" : undefined} onClick={"download" in item && item.download ? () => onDownload("footer") : undefined}
                className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">{item.label}</Link>
            </li>)}</ul>
          </div>)}
        </div>
        {IS_CN && <SocialQr locale={locale} />}
      </div>
      {/* 链回企业官网 inwake.cn 的单独一行，不混进上面本站的几栏（2026-12-08） */}
      {IS_CN && <CompanyBand locale={locale} />}
      {/* 和上面「含觉科技」那一行之间也隔一条线、留够距离，免得看成一组（2026-12-09 用户两次反馈太近，拉到 40px） */}
      <div className={`mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-border pt-6`}>
        <Link href={link("home", "/")} className="flex items-center" aria-label={t.home}><BrandLockup locale={locale} size="sm" /></Link>
        {/* 国内版照企业官网页脚底行：公司全称、© 年份 保留所有权利、备案号、隐私说明、邮箱，五组靠间距隔开、不加句号（2026-12-09 用户定）。
            公司全称链到企业官网 inwake.cn；备案号链到工信部，按法规原样显示，英文页也不翻译；隐私说明链本站 /privacy。国际版照旧一句话署品牌名 */}
        {IS_CN
          ? <p className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-muted-foreground">
            <a href={COMPANY_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">{COMPANY_NAME[locale]}</a>
            <span>© {new Date().getFullYear()} {t.copyright}</span>
            <a href={ICP_URL} target="_blank" rel="noreferrer" className="hover:text-foreground">{ICP_NUMBER}</a>
            <Link href={site === "plugin" ? "/privacy/" : link("home", "/privacy")} className="hover:text-foreground">{t.privacyNote}</Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-foreground">{CONTACT_EMAIL}</a>
          </p>
          : <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} {brandName(locale)}. {t.copyright}.</p>}
        <ShellPreferences {...props} />
      </div>
    </div>
  </footer>;
}
