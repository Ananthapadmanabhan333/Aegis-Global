@echo off
echo ==============================================
echo Building and Starting Aegis Global API Server...
echo ==============================================

cd backend

IF NOT EXIST venv (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing dependencies...
pip install -r requirements.txt

echo Starting server...
cd app
uvicorn main:app --reload --port 8000
