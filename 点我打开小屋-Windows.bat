@echo off
chcp 65001 >nul
cd /d "%~dp0"
set PORT=8765
set URL=http://127.0.0.1:%PORT%/index.html

echo ============================================
echo   愿双双·无忧无虑 · 法式乡村小屋正在启动...
echo   浏览器地址：%URL%
echo   提示：游玩期间请保持本窗口打开，关闭即可退出。
echo ============================================

where py >nul 2>nul
if %errorlevel%==0 (
    start "" cmd /c "timeout /t 2 /nobreak >nul && start %URL%"
    py -3 -m http.server %PORT% --bind 127.0.0.1
    goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
    start "" cmd /c "timeout /t 2 /nobreak >nul && start %URL%"
    python -m http.server %PORT% --bind 127.0.0.1
    goto :eof
)

where npx >nul 2>nul
if %errorlevel%==0 (
    start "" cmd /c "timeout /t 2 /nobreak >nul && start %URL%"
    npx --yes serve -l %PORT% .
    goto :eof
)

echo.
echo [提示] 未检测到 Python 或 Node.js。
echo 请先安装 Python（https://www.python.org/downloads/），勾选 Add Python to PATH，
echo 安装完成后重新双击本文件即可打开小屋！
pause
