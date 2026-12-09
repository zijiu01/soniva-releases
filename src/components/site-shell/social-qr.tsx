import { SOCIAL_ACCOUNTS, type SocialAccount } from "@/lib/social-accounts";
import type { ShellLocale } from "./copy";

/*
 * 页脚的四个二维码：码放在白底小方块里，名字写在下面（同企业官网页脚 qr-codes.tsx）。
 * 白底是故意写死的：深色模式下码也要黑白分明才扫得出来，不跟主题走。
 * 四个码挨在一起，手机一扫容易把几个都框进去，所以鼠标停在哪个码的方块里，其余三个就盖一层磨砂
 * （同企业官网页头 bg-paper/85 backdrop-blur-md），只是变淡的话手机还是认得出来。键盘 Tab 到某个码也一样。
 * 2026-12-09 用户定：不弹大码，只盖磨砂；而且只有鼠标进了方块边框才算，名字、码和码之间的空隙都不触发
 * （用 :has() 判断「有没有哪个方块被悬停」，不用整排 ul 的 hover，原来鼠标在下面老远就触发了）。
 */
export function SocialQr({ locale, accounts = SOCIAL_ACCOUNTS }: { locale: ShellLocale; accounts?: SocialAccount[] }) {
  return <ul className="group/qr flex flex-wrap gap-4">{accounts.map((account) => {
    const name = account.name[locale];
    // qr-box 就是那个方块，悬停判断只认它
    const box = "qr-box group/box relative block overflow-hidden rounded-md bg-white p-1.5 ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring";
    const inner = <>
      {/* eslint-disable-next-line @next/next/no-img-element -- 二维码是静态小图，不走图片优化 */}
      <img src={account.qr} alt={name} loading="lazy" className="block size-20" />
      {/* 磨砂层：别的方块被悬停或聚焦时盖上，自己被悬停或聚焦时不盖 */}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-background/85 opacity-0 backdrop-blur-md transition-opacity duration-200 group-has-[.qr-box:hover]/qr:opacity-100 group-has-[.qr-box:focus-visible]/qr:opacity-100 group-hover/box:opacity-0! group-focus-visible/box:opacity-0! motion-reduce:transition-none" />
    </>;
    return <li key={account.id}>
      <figure className="flex flex-col items-center gap-2">
        {account.url
          ? <a href={account.url} target="_blank" rel="noopener noreferrer" className={box}>{inner}</a>
          : <span tabIndex={0} className={box}>{inner}</span>}
        <figcaption className="text-xs text-muted-foreground">{name}</figcaption>
      </figure>
    </li>;
  })}</ul>;
}
