@echo off
echo Installing core dependencies...
npm install react react-dom @types/react @types/react-dom typescript lucide-react axios --no-audit --no-fund --loglevel info
if %ERRORLEVEL% NEQ 0 (
    echo Install failed with code %ERRORLEVEL%
    exit /b %ERRORLEVEL%
)
echo Install succeeded!
