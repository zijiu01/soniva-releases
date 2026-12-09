import { ArrowUpRight } from "lucide-react";
import { COMPANY_INTRO, COMPANY_LINKS } from "@/lib/deploy-region";
import type { ShellLocale } from "./copy";

/*
 * 页脚里单独一行「月藏是含觉科技的产品 · 企业官网 · 全部产品 · 关于我们」，链回企业官网 inwake.cn，和它页脚的「产品」一栏互相导流。
 * 2026-12-08 用户定：不和本站的产品、帮助、条款几栏挤在一起（容易当成本站的页面），单独成一行，链接都带斜箭头、新标签打开。
 */
export function CompanyBand({ locale }: { locale: ShellLocale }) {
  return <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-border pt-6 text-sm">
    <p className="text-muted-foreground">{COMPANY_INTRO[locale]}</p>
    <ul className="flex flex-wrap items-center gap-x-5">{COMPANY_LINKS[locale].map((item) => <li key={item.href}>
      <a href={item.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-0.5 text-muted-foreground hover:text-foreground">
        {item.label}<ArrowUpRight aria-hidden className="size-3.5" />
      </a>
    </li>)}</ul>
  </div>;
}
