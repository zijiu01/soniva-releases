# 下载中心国内部署：download.invela.inwake.cn

> 2026-12-08 建。下载中心（本目录上一层 `soniva-releases/`）是 Next 静态导出，国内版构建时设 `NEXT_PUBLIC_DEPLOY_REGION=cn`。
> 国际版 download.soniva.uk 照旧 subtree push 到公开仓库走 GitHub Pages，两边互不影响。做法照抄插件站（`talkdown/web/deploy-cn/`）。

## 国内版和国际版的差别
| 项 | 国际版 | 国内版 |
|---|---|---|
| 品牌 | Soniva | 中文月藏、英文 Invela，含觉标志；安装包名、应用名照旧 Soniva，拖拽那一步照实写 |
| 安装包 | GitHub Releases | 本站服务器 `files/v<版本>/`，只有 `public/releases/cn-hosted.json` 里登记的版本有下载按钮 |
| 版本说明、开发日志、安装文档 | 原文 | 同一份 md，构建时换品牌字和网址（`src/lib/deploy-region.ts` 的 `localizeContent`） |
| 协议页 | `public/legal/*.md` | `public/legal/*.cn.md`（照录 Soniva 仓库 `web/docs/marketing-site-content/legal/`，那边改了要再拷一次） |
| 谷歌统计、Cookie 条、GitHub 外链 | 有 | 都没有；下载计数发 app.invela.inwake.cn |
| 页脚 | — | 多一栏「含觉科技」链回 inwake.cn，版权署含觉科技，挂备案号 |

## 结构
| 层 | 在哪 | 做什么 |
|---|---|---|
| DNS | 火山云 `*.invela` 泛解析 | 已覆盖 download.invela.inwake.cn，不用另加 |
| 证书 | 大门那张 `live/inwake.cn/` | ⚠️ **还要扩进本域名**，见下面第一次上线第 1 步 |
| 大门 | inwake-website 仓库 `gateway/conf.d/invela-download.conf` | 按域名转给容器 `invela-download:80`，不缓冲大文件 |
| 容器 | 服务器 `~/apps/invela-download`，本目录的 `docker-compose.yml` | 一个 nginx（32M），只读托管 `current/` 和 `files/` |
| 页面版本 | `releases/<提交号>/`，`current` 软链指向在用的那版 | 换版本只改软链，不重启；留最近 5 版 |
| 安装包 | `files/v<版本>/` | 和页面版本分开，发页面不动它 |

## 怎么发
在 Mac 上，`SonivaSlots/soniva-releases` 目录：

| 想做什么 | 命令 |
|---|---|
| 传某个版本的安装包并上线 | `./scripts/upload-installers-cn.sh 0.1.27`（从基座 `desktop/out/` 找包，断点续传、两边核对 sha256、写清单、提交，最后自动发页面） |
| 只发页面 | `./scripts/deploy-cn.sh`（先提交；默认 ssh 别名 `inwake`；会先核对清单里的包都在服务器上） |
| 新页面有问题 | `./scripts/deploy-cn.sh --rollback` |
| 看在用哪版 | 服务器上 `readlink ~/apps/invela-download/current` |

## 第一次上线的顺序
1. **扩证书**（服务器上，大门那边的做法，见 inwake-website `.agent/20261204_域名解析与子域名命名.md`）：
   `sudo certbot certificates` 看现有的域名，然后 `certbot certonly --webroot -w /var/www/certbot --expand --cert-name inwake.cn -d <现有全部域名> -d download.invela.inwake.cn`，再 `docker exec gateway-nginx nginx -s reload`。
2. `./scripts/upload-installers-cn.sh 0.1.27`：传包、建目录、起容器。脚本最后"经大门"那行这时可能是 502，正常。
3. inwake-website 仓库跑 `./scripts/deploy-gateway.sh`：大门加上这个站。
4. 浏览器开 https://download.invela.inwake.cn ：页头「月藏」、首屏有下载按钮、点了能下、页脚有「含觉科技」一栏和备案号。
5. 再发官网国内版（Soniva-website-local `./deploy/cn-website/scripts/deploy-local.sh`）和插件站（`talkdown/web/scripts/deploy-cn.sh`）：它们的「下载」改指这里。

## 还没解决的
- **安装包现在由那台服务器直接发**，带宽小：一个包一百五十兆上下，几个人同时下就慢，也会拖慢同机的官网、网页应用。知识库定的正路是腾讯云对象存储加 CDN、地址 `dl.inwake.cn`（蜻瞳#1.2.4.4，备案已下来，可以开了）。开了以后把 `files/` 原样传过去，构建时设 `NEXT_PUBLIC_CN_FILES_BASE=https://dl.inwake.cn/invela`，页面代码不动。
- **国内版桌面端的自动更新**还指着 GitHub（蜻瞳#1.2.4.3.6 第 4 步）；这一版只传 dmg、exe，不传 zip 和 yml。
- **Windows 安装包没签名**，首次运行会被 SmartScreen 拦，页面上已写怎么放行。
