@echo off
echo Sports Overlap Finder - Build Script
echo =====================================
echo.
echo Installing dependencies...
call npm install
if errorlevel 1 goto error

echo.
echo Building Windows installer...
call npm run dist:win
if errorlevel 1 goto error

echo.
echo Done! Your installer is in the dist\ folder.
explorer dist
goto end

:error
echo.
echo Build failed. Check the output above for errors.
pause
exit /b 1

:end
pause
