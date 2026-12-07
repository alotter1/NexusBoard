@echo off
chcp 65001 >nul
title NexusBoard 本地服务
cd /d "%~dp0"

rem 排障入口：保留控制台以便看到报错，同样打开应用窗口；关闭本窗口即停止服务。
rem 本机未安装 Node.js 时，依次尝试常见安装位置与随工具分发的版本，最后退回 Python。

set "NB_NODE="
where node >nul 2>nul
if not errorlevel 1 set "NB_NODE=node"
if not defined NB_NODE if exist "%ProgramFiles%\nodejs\node.exe" set "NB_NODE=%ProgramFiles%\nodejs\node.exe"
if not defined NB_NODE if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "NB_NODE=%LOCALAPPDATA%\Programs\nodejs\node.exe"
if not defined NB_NODE for /d %%d in ("%USERPROFILE%\.workbuddy\binaries\node\versions\*") do if exist "%%d\node.exe" set "NB_NODE=%%d\node.exe"

if defined NB_NODE goto run_node
goto try_python

:run_node
echo 使用 Node：%NB_NODE%
"%NB_NODE%" scripts\serve.mjs --app
if errorlevel 1 pause
exit /b

:try_python
echo 未找到 Node.js，改用 Python 启动。
where py >nul 2>nul
if errorlevel 1 goto no_runtime
echo 服务启动后请在浏览器访问：http://127.0.0.1:8017/index.html
echo 关闭本窗口即停止服务。
py -m http.server 8017 --bind 127.0.0.1 --directory .
pause
exit /b

:no_runtime
echo 未安装 Node.js，也未找到 Python，无法启动本地服务。
echo 请安装 Node.js 后重试：https://nodejs.org/
pause
exit /b 1
