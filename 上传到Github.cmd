@echo off
chcp 65001 >nul
title 上传 NexusBoard 到 GitHub
cd /d "%~dp0"

echo.
echo  ============================================================
echo    把 NexusBoard 传到 GitHub
echo  ============================================================
echo.
echo  第 1 步：马上会打开 GitHub 的「新建仓库」页面，请照着做——
echo.
echo    1) Repository name 填：NexusBoard        （大写 N，大写 B）
echo    2) 选 Public                             （老师要公开可访问）
echo    3) 下面三个勾（Add README / .gitignore / license）一个都别勾
echo    4) 点绿色的 Create repository 按钮
echo.
start "" "https://github.com/new?name=NexusBoard"
echo  建好之后回到这个黑窗口，按任意键继续……
pause >nul

echo.
set "GHUSER="
set /p GHUSER=  第 2 步：输入你的 GitHub 用户名（就是 github.com/ 后面那一段）:
if "%GHUSER%"=="" goto :nouser

set "REPO=NexusBoard"
git remote remove origin >nul 2>nul
git remote add origin "https://github.com/%GHUSER%/%REPO%.git"

echo.
echo  第 3 步：开始推送（共 469 个文件，约 21 MB，一般 30 秒内完成）。
echo.
echo    如果弹出 GitHub 登录窗口，点「Sign in with your browser」，
echo    在浏览器里登录并点 Authorize 授权一次，然后回到黑窗口等它跑完。
echo.
git push -u origin master
if errorlevel 1 goto :failed

echo.
echo  ============================================================
echo    上传成功
echo  ============================================================
echo.
echo    仓库地址（填进老师表格的「04 git 仓库地址」）：
echo      https://github.com/%GHUSER%/%REPO%
echo.
echo    项目名称：NexusBoard 看板式项目管理工作台
echo.
start "" "https://github.com/%GHUSER%/%REPO%"
pause
exit /b 0

:failed
echo.
echo  ------------------------------------------------------------
echo    推送失败。三种最常见的原因：
echo.
echo    1. 用户名打错了 —— 用浏览器打开 https://github.com/ 看看右上角头像
echo       菜单里的用户名，或者直接看你刚建好的仓库网址
echo    2. 仓库名不是 NexusBoard —— 大小写必须完全一致
echo    3. 建仓库时勾了 Add README —— 远端已经有一个提交，直接推会被拒
echo       解决：删掉仓库重建（不勾任何选项），再重跑这个脚本
echo.
echo    如果弹出的是网络错误（Failed to connect / timeout），
echo    说明连不上 github.com，把报错整段截图发给我。
echo  ------------------------------------------------------------
pause
exit /b 1

:nouser
echo.
echo  没有输入用户名，已退出。
pause
exit /b 1
