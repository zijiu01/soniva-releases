#!/usr/bin/env bash
# =========================================================================
# 国内下载中心传安装包（2026-12-08）：本机打好的安装包 → 服务器 ~/apps/invela-download/files/v<版本>/
# → 两边核对 sha256 → 写 public/releases/cn-hosted.json 并提交 → 调 deploy-cn.sh 发页面。
# 用法（在 soniva-releases 目录，Mac 上）：
#   ./scripts/upload-installers-cn.sh [版本号] [ssh别名]
#   版本号默认读基座 desktop/package.json；ssh 别名默认 inwake。
#   安装包目录默认 $SONIVA_MONOREPO/desktop/out（同 publish-release.sh），可用 OUT=/路径 覆盖。
#
# 认四种文件，有哪个传哪个（至少一个）：
#   Soniva-<版本>-arm64.dmg（Apple 芯片）  Soniva-<版本>.dmg（Intel）
#   Soniva-<版本>-x64-setup.exe（Windows 安装版）  Soniva-<版本>-x64-portable.exe（Windows 免安装）
# 这一版不传自动更新的 zip、yml：国内版桌面端的更新源还指着 GitHub（知识库蜻瞳#1.2.4.3.6 第 4 步）。
#
# ⚠️ 临时放法：安装包现在由那台服务器直接发，带宽小，同时下载的人多了会慢，也会拖慢同机的几个站。
#    对象存储加 CDN（dl.inwake.cn）开了以后，把 files/ 整个传过去、构建时设 NEXT_PUBLIC_CN_FILES_BASE 换地址即可。
# =========================================================================
set -euo pipefail
cd "$(dirname "$0")/.."

DESKTOP="${SONIVA_MONOREPO:-/Volumes/500GB-BLUE/0-Project/Soniva}/desktop"
OUT="${OUT:-$DESKTOP/out}"
VER="${1:-$(python3 -c "import json;print(json.load(open('$DESKTOP/package.json'))['version'])")}"
SERVER="${2:-inwake}"
REMOTE="/home/ubuntu/apps/invela-download/files/v$VER"

[ -f "public/releases/$VER.md" ] || { echo "❌ 没有 public/releases/$VER.md：这个版本还没在发布页登记（先走 publish-release.sh）"; exit 1; }

# 文件名 | id | 平台 | 架构（和 publish-release.sh 写进 <版本>.md 的一致）
CANDIDATES="Soniva-$VER-arm64.dmg|macos-arm64|macOS|Apple Silicon
Soniva-$VER.dmg|macos-x64|macOS|Intel
Soniva-$VER-x64-setup.exe|windows-x64|Windows|x64 安装版
Soniva-$VER-x64-portable.exe|windows-x64-portable|Windows|x64 免安装"
FOUND=""
while IFS='|' read -r name id platform arch; do
  if [ -f "$OUT/$name" ]; then FOUND+="$name|$id|$platform|$arch"$'\n'; fi
done <<< "$CANDIDATES"
[ -n "$FOUND" ] || { echo "❌ $OUT 里没有 $VER 的安装包"; exit 1; }
echo "── 找到 $(printf '%s' "$FOUND" | grep -c .) 个安装包（${OUT}）："
printf '%s' "$FOUND" | cut -d'|' -f1 | sed 's/^/   /'

echo "── 1/3 上传到 $SERVER:${REMOTE}（断点续传，中断了重跑本脚本即可接着传）"
ssh "$SERVER" "mkdir -p $REMOTE"
while IFS='|' read -r name _; do
  [ -n "$name" ] || continue
  for try in 1 2 3; do
    # --partial 断了留半截下次接着传；--timeout 连接空转 60 秒就报错重试（官网流水线踩过 rsync 空转 40 分钟）
    # < /dev/null：别让 rsync 底下的 ssh 吃掉循环正在读的文件列表
    if rsync --partial --timeout=60 --progress "$OUT/$name" "$SERVER:$REMOTE/$name" < /dev/null; then break; fi
    [ "$try" = 3 ] && { echo "❌ $name 传了三次都没成"; exit 1; }
    echo "   第 $try 次没传完，重试"; sleep 3
  done
done <<< "$FOUND"

echo "── 2/3 两边核对 sha256"
while IFS='|' read -r name _; do
  [ -n "$name" ] || continue
  here=$(shasum -a 256 "$OUT/$name" | cut -d' ' -f1)
  there=$(ssh -n "$SERVER" "sha256sum $REMOTE/$name" | cut -d' ' -f1)
  [ "$here" = "$there" ] || { echo "❌ $name 两边不一致，删掉服务器上的重传：ssh $SERVER rm $REMOTE/$name"; exit 1; }
  echo "   ✓ $name  $here"
done <<< "$FOUND"

echo "── 3/3 写进 cn-hosted.json 并提交"
FOUND="$FOUND" OUT="$OUT" VER="$VER" python3 - <<'PY'
import json, os
path = "public/releases/cn-hosted.json"
data = json.load(open(path)) if os.path.exists(path) else {}
items = []
for line in os.environ["FOUND"].strip().splitlines():
    name, id_, platform, arch = line.split("|")
    mb = round(os.path.getsize(os.path.join(os.environ["OUT"], name)) / 1024 / 1024)
    items.append({"id": id_, "platform": platform, "arch": arch, "filename": name, "size": f"约 {mb} MB"})
data[os.environ["VER"]] = items
json.dump(data, open(path, "w"), ensure_ascii=False, indent=2)
open(path, "a").write("\n")
PY
git add public/releases/cn-hosted.json
git commit -q -m "chore(releases): 国内下载中心上架 v$VER 安装包（$(printf '%s' "$FOUND" | grep -c .) 个）" -- public/releases/cn-hosted.json || echo "（清单没变，不用提交）"

echo "── 安装包已就位，接着发页面"
./scripts/deploy-cn.sh "$SERVER"
