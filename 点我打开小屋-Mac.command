#!/bin/bash
cd "$(dirname "$0")"

# 自动寻找可用端口（默认 8765，如被占用自动顺延）
PORT=$(python3 - <<'PY'
import socket
for p in range(8765, 8800):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(('127.0.0.1', p)) != 0:
            print(p)
            break
PY
)
PORT=${PORT:-8765}
URL="http://127.0.0.1:${PORT}/index.html"

echo "============================================"
echo "  愿双双·无忧无虑 · 法式乡村小屋正在启动..."
echo "  浏览器地址：${URL}"
echo "  提示：游玩期间请保持本窗口打开，关闭即可退出。"
echo "============================================"

(sleep 1.2 && open "${URL}") &
python3 -m http.server "${PORT}" --bind 127.0.0.1
