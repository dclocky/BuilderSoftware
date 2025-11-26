@echo off
echo ============================================
echo   Starting Builders Portal (Frontend + Backend)
echo ============================================

REM ---- Start Backend ----
echo Starting FastAPI backend...
start cmd /k "cd backend && uvicorn main:app --reload --port 8000"

REM ---- Start Frontend ----
echo Starting React frontend...
start cmd /k "cd frontend && npm run dev"

echo ============================================
echo   Both services are now running!
echo   Backend:  http://127.0.0.1:8000
echo   Frontend: http://127.0.0.1:5173
echo ============================================
pause
