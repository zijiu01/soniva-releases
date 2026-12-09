#!/usr/bin/env bash
# =========================================================================
# 下载中心国内部署（2026-12-08）：本机构建国内版静态页 → 送到服务器 → 换软链上线。
# 用法（在 soniva-releases 目录，Mac 上）：
#   ./scripts/deploy-cn.sh [ssh别名]              发布当前提交（默认别名 inwake）
#   ./scripts/deploy-cn.sh --rollback [ssh别名]   换回上一个版本
#
# - 国内版靠构建时 NEXT_PUBLIC_DEPLOY_REGION=cn；国际版照旧 push 到公开仓库走 GitHub Pages，互不影响。
# - 服务器 ~/apps/invela-download/releases/<提交号>/ 各存一版页面，current 软链指向在用的那版，留最近 5 版。
# - 安装包不归这个脚本管：先跑 scripts/upload-installers-cn.sh 传包，它会写 public/releases/cn-hosted.json；
#   这里上线前会逐个核对清单里的安装包在服务器上真的存在，缺一个就不上线（不给用户 404 的下载按钮）。
# - 第一次跑会起 invela-download 容器；大门配置在 inwake-website 仓库 gateway/conf.d/invela-download.conf。
# =========================================================================
set -euo pipefail
cd "$(dirname "$0")/.."

REMOTE="/home/ubuntu/apps/invela-download"
HOST="download.invela.inwake.cn"

if [ "${1:-}" = "--rollback" ]; then
  SERVER="${2:-inwake}"
  ssh "$SERVER" bash -s <<REMOTE_SCRIPT
set -euo pipefail
cd $REMOTE
now=\$(readlink current | sed 's#releases/##')
prev=\$(ls -1t releases | grep -vx "\$now" | head -1)
[ -n "\$prev" ] || { echo "没有更早的版本可换"; exit 1; }
ln -sfn "releases/\$prev" current.new && mv -T current.new current
echo "✅ 已从 \$now 换回 \$prev"
REMOTE_SCRIPT
  exit 0
fi

SERVER="${1:-inwake}"
[ -z "$(git status --porcelain .)" ] || { echo "soniva-releases 有没提交的改动，先提交再发布"; exit 1; }
TAG="$(git rev-parse --short HEAD)"
PKG="/tmp/invela-download-$TAG.tgz"

echo "── 1/4 核对安装包都在服务器上"
NEED=$(python3 - <<'PY'
import json
d = json.load(open("public/releases/cn-hosted.json"))
print(" ".join("v%s/%s" % (v, i["filename"]) for v, l in d.items() for i in l))
PY
)
if [ -n "$NEED" ]; then
  ssh "$SERVER" "cd $REMOTE/files 2>/dev/null && for f in $NEED; do [ -s \"\$f\" ] || { echo \"缺 \$f\"; exit 1; }; done" \
    || { echo "❌ 清单里有安装包不在服务器上，先跑 ./scripts/upload-installers-cn.sh"; exit 1; }
  echo "清单里的 $(echo $NEED | wc -w | tr -d ' ') 个安装包都在"
else
  echo "清单是空的：页面上不会有下载按钮（显示「安装包暂未开放」）"
fi

echo "── 2/4 构建国内版（${TAG}）"
rm -rf out
NEXT_PUBLIC_DEPLOY_REGION=cn pnpm build
grep -q "月藏" out/index.html || { echo "❌ 构建出来的首页里没有「月藏」，不像国内版，停下"; exit 1; }
! grep -q "googletagmanager" out/index.html || { echo "❌ 国内版首页里有谷歌统计，停下"; exit 1; }

echo "── 3/4 打包送到 $SERVER"
COPYFILE_DISABLE=1 tar czf "$PKG" -C out .
COPYFILE_DISABLE=1 tar czf "$PKG.cfg" -C deploy-cn docker-compose.yml conf
ssh "$SERVER" "mkdir -p $REMOTE/releases/$TAG $REMOTE/files"
scp -q "$PKG" "$SERVER:/tmp/invela-download-site.tgz"
scp -q "$PKG.cfg" "$SERVER:/tmp/invela-download-cfg.tgz"
rm -f "$PKG" "$PKG.cfg"

echo "── 4/4 上线"
ssh "$SERVER" bash -s <<REMOTE_SCRIPT
set -euo pipefail
cd $REMOTE
tar xzf /tmp/invela-download-cfg.tgz && rm /tmp/invela-download-cfg.tgz
tar xzf /tmp/invela-download-site.tgz -C releases/$TAG && rm /tmp/invela-download-site.tgz
find . -name '._*' -delete 2>/dev/null || true
ln -sfn releases/$TAG current.new && mv -T current.new current
docker network inspect gateway >/dev/null 2>&1 || docker network create gateway
if docker ps --format '{{.Names}}' | grep -qx invela-download; then
  docker exec invela-download nginx -t && docker exec invela-download nginx -s reload
else
  docker compose up -d
  sleep 2
fi
code=\$(docker exec invela-download wget -q -O /dev/null -S http://127.0.0.1/ 2>&1 | awk '/HTTP\//{print \$2}' | tail -1)
echo "容器自查：\$code"
[ "\$code" = "200" ] || { echo "❌ 容器里首页不是 200"; exit 1; }
# 只留最近 5 版页面（files/ 里的安装包不动）
ls -1t releases | tail -n +6 | while read -r old; do rm -rf "releases/\$old"; done
printf "经大门：" ; curl -sk -o /dev/null -w "%{http_code}\n" --resolve "$HOST:443:127.0.0.1" "https://$HOST/" || true
REMOTE_SCRIPT

echo "✅ 已发布 $TAG → https://$HOST/"
