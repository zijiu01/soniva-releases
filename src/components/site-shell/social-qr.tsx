import { SOCIAL_ACCOUNTS, type SocialAccount } from "@/lib/social-accounts";
import type { ShellLocale } from "./copy";

/*
 * 页脚的四个二维码：码放在白底小方块里，名字写在下面（同企业官网页脚 qr-codes.tsx）。
 * 白底是故意写死的：深色模式下码也要黑白分明才扫得出来，不跟主题走。
 * 四个码挨在一起，手机一扫容易把几个都框进去（2026-12-09 用户反馈）：鼠标停在哪个码上（键盘 Tab 到也一样），
 * 就把那一个往上放大到 2.5 倍、盖在别的上面，其余三个淡下去，这时只扫得到放大的那个。
 * 往上放大是因为页脚在页面最底下，往下放会被裁掉；窄屏碰不到悬停，就是原样四个小码。
 */
export function SocialQr({ locale, accounts = SOCIAL_ACCOUNTS }: { locale: ShellLocale; accounts?: SocialAccount[] }) {
  return <ul className="group/qr flex flex-wrap gap-4">{accounts.map((account, index) => {
    const code = <span className="block rounded-md bg-white p-1.5 ring-1 ring-border">
      {/* eslint-disable-next-line @next/next/no-img-element -- 二维码是静态小图，不走图片优化 */}
      <img src={account.qr} alt={account.name[locale]} loading="lazy" className="block size-20" />
    </span>;
    // 放大的是这一层：悬停或键盘聚焦在这一个上时放大，盖在别的上面。最右边那个贴着页面边，往左上放大，免得撑出横向滚动条
    const origin = index === accounts.length - 1 ? "origin-bottom-right" : "origin-bottom";
    const zoom = `relative z-0 block ${origin} outline-none transition-transform duration-200 ease-out hover:z-20 hover:scale-[2.5] focus-visible:z-20 focus-visible:scale-[2.5] motion-reduce:transition-none [&>span]:transition-shadow hover:[&>span]:shadow-xl focus-visible:[&>span]:shadow-xl`;
    return <li key={account.id} className="relative transition-opacity duration-200 group-hover/qr:opacity-40 group-focus-within/qr:opacity-40 hover:opacity-100! focus-within:opacity-100!">
      <figure className="flex flex-col items-center gap-2">
        {account.url
          ? <a href={account.url} target="_blank" rel="noopener noreferrer" className={zoom}>{code}</a>
          : <span tabIndex={0} className={zoom}>{code}</span>}
        <figcaption className="text-xs text-muted-foreground">{account.name[locale]}</figcaption>
      </figure>
    </li>;
  })}</ul>;
}
