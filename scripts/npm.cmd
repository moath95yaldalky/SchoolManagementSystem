@echo off
set "NODE_ROOT=%~dp0..\.tools\node-v24.14.0-win-x64"
set "PATH=%NODE_ROOT%;%PATH%"
"%NODE_ROOT%\npm.cmd" %*
