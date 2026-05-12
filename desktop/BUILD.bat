@echo off
setlocal EnableDelayedExpansion
title Sports Overlap Finder - Auto Builder
color 0A

echo.
echo  =====================================================
echo    Sports Overlap Finder - Windows EXE Builder
echo  =====================================================
echo.

:: Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo  [!] Node.js not found. Installing Node.js automatically...
    echo.
    powershell -ExecutionPolicy Bypass -Command ^
      "& { $url='https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi'; $out='%TEMP%\node_installer.msi'; Write-Host '  Downloading Node.js...'; Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing; Write-Host '  Installing Node.js (this takes ~1 minute)...'; Start-Process msiexec.exe -Wait -ArgumentList '/I',$out,'/quiet','/norestart'; Remove-Item $out -Force }"
    
    :: Refresh PATH
    for /f "tokens=2*" %%a in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v Path 2^>nul') do set "SysPath=%%b"
    for /f "tokens=2*" %%a in ('reg query "HKCU\Environment" /v Path 2^>nul') do set "UserPath=%%b"
    set "PATH=%SysPath%;%UserPath%"
    
    where node >nul 2>nul
    if !errorlevel! neq 0 (
        echo.
        echo  [ERROR] Node.js install failed. Please install manually:
        echo  https://nodejs.org/en/download
        echo.
        pause
        exit /b 1
    )
    echo  [OK] Node.js installed successfully!
    echo.
) else (
    for /f "tokens=*" %%v in ('node --version') do echo  [OK] Node.js %%v found
)

:: Check Node version >= 18
for /f "tokens=1 delims=." %%v in ('node -e "process.stdout.write(process.versions.node)"') do set nodeMajor=%%v
if %nodeMajor% LSS 18 (
    echo.
    echo  [!] Node.js v%nodeMajor% is too old. Version 18+ required.
    echo  Please update at https://nodejs.org
    pause
    exit /b 1
)

echo.
echo  [1/4] Installing dependencies (first time takes 3-5 min)...
echo        Please wait while Electron downloads...
echo.
call npm install --prefer-offline 2>&1
if %errorlevel% neq 0 (
    echo.
    echo  [!] npm install failed. Retrying with --legacy-peer-deps...
    call npm install --legacy-peer-deps 2>&1
    if !errorlevel! neq 0 (
        echo  [ERROR] Dependency installation failed.
        pause
        exit /b 1
    )
)
echo  [OK] Dependencies installed.

echo.
echo  [2/4] Generating app icons...
python generate-icons.py 2>nul || python3 generate-icons.py 2>nul || echo  [!] Python not found, using existing icons.

echo.
echo  [3/4] Building Windows installer EXE...
echo        This may take 2-3 minutes...
echo.
call npm run dist:win 2>&1
if %errorlevel% neq 0 (
    echo.
    echo  [ERROR] Build failed. Check output above for details.
    pause
    exit /b 1
)

echo.
echo  [4/4] Done!
echo.
echo  =====================================================
echo    Your EXE installer is in the  dist\  folder
echo  =====================================================
echo.
echo  File: dist\Sports Overlap Finder Setup.exe
echo.
echo  Double-click that file to install the app.
echo.

:: Open the dist folder
if exist "dist\" (
    explorer dist\
)
pause
