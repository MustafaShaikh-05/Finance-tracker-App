@echo off
REM Navigate to your project folder
 cd /d "D:\Spring Boot Project\finance-tracker-ml"


  set FLASK_APP=ml_service.py
  set FLASK_ENV=development

REM Run the Python Flask service
REM "C:\ProgramData\anaconda3\python.exe" -u ml_service.py
 "C:\ProgramData\anaconda3\python.exe" -m flask run --port=5000 --debugger




REM Keep the window open
pause
