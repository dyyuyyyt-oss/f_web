#!/usr/bin/env bash
# 一键把后端部署到 ECS（SQLite 版）
# 用法：KEY=~/.ssh/codex_ecs_key ./scripts/deploy_ecs.sh
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HOST="root@123.56.141.162"
KEY="${KEY:-$HOME/.ssh/codex_ecs_key}"
TAR="/tmp/fishweb-app.tar.gz"

echo "==> 打包"
tar -czf "$TAR" --exclude=frontend --exclude=.venv --exclude=__pycache__ \
    --exclude=.git --exclude=data --exclude=.env -C "$REPO_ROOT" app requirements.txt

echo "==> 上传"
scp -i "$KEY" -o StrictHostKeyChecking=no "$TAR" "$HOST:/root/fishweb-app.tar.gz"

echo "==> 解包 + 装依赖 + 重启"
ssh -i "$KEY" -o StrictHostKeyChecking=no "$HOST" '
  set -e
  tar -xzf /root/fishweb-app.tar.gz -C /opt/fishweb
  pip3 install -q -r /opt/fishweb/requirements.txt
  systemctl restart fishweb
  sleep 8
  systemctl is-active fishweb
  curl -s --max-time 8 http://127.0.0.1:8000/health
  echo
'

echo "==> 公网验证"
curl -s --max-time 10 https://123-56-141-162.sslip.io/health
echo
echo "完成。"
