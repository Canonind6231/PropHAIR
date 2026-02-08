@echo off
setlocal enabledelayedexpansion

echo =================================================
echo   Analytics Backend Deployment (BigQuery) - Windows
echo =================================================
echo.

:: 0. Check prerequisites
where bq >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: 'bq' command is not found.
    echo Please run 'gcloud components install bq'
    exit /b 1
)

:: 1. Project Setup
for /f "tokens=*" %%i in ('gcloud config get-value project 2^>nul') do set CURRENT_PROJECT=%%i
set /p PROJECT_ID="Enter Google Cloud Project ID [%CURRENT_PROJECT%]: "
if "%PROJECT_ID%"=="" set PROJECT_ID=%CURRENT_PROJECT%

if "%PROJECT_ID%"=="" (
    echo Error: Project ID is required.
    exit /b 1
)

set DEFAULT_REGION=asia-southeast1
set /p REGION="Enter Region [%DEFAULT_REGION%]: "
if "%REGION%"=="" set REGION=%DEFAULT_REGION%

set FUNCTION_NAME=log-user-activity

:: 2. BigQuery Configuration
echo.
echo --- BigQuery Configuration ---
set DEFAULT_DATASET=prophair_analytics
set /p BQ_DATASET="Enter BigQuery Dataset ID [%DEFAULT_DATASET%]: "
if "%BQ_DATASET%"=="" set BQ_DATASET=%DEFAULT_DATASET%

set DEFAULT_TABLE=user_activity_log
set /p BQ_TABLE="Enter BigQuery Table ID [%DEFAULT_TABLE%]: "
if "%BQ_TABLE%"=="" set BQ_TABLE=%DEFAULT_TABLE%

:: 3. Automate BigQuery Setup
echo.
echo --^> Checking BigQuery Resources...

:: Check Dataset
call bq show --project_id=%PROJECT_ID% --location=%REGION% %BQ_DATASET% >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Creating dataset '%BQ_DATASET%' in region %REGION%...
    call bq --project_id=%PROJECT_ID% --location=%REGION% mk --dataset %BQ_DATASET%
) else (
    echo Dataset '%BQ_DATASET%' already exists.
)

:: Check Table
call bq show --project_id=%PROJECT_ID% %BQ_DATASET%.%BQ_TABLE% >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Creating table '%BQ_TABLE%' using schema...
    call bq --project_id=%PROJECT_ID% mk --table %BQ_DATASET%.%BQ_TABLE% ./bigquery-schema.json
) else (
    echo Table '%BQ_TABLE%' already exists.
)

:: 4. Enable APIs
echo.
echo --^> Enabling required APIs...
call gcloud services enable cloudfunctions.googleapis.com run.googleapis.com bigquery.googleapis.com --project=%PROJECT_ID%

:: 5. Deploy Cloud Function
echo.
echo --^> Deploying Cloud Function...
set ENV_VARS=BIGQUERY_DATASET_ID=%BQ_DATASET%,BIGQUERY_TABLE_ID=%BQ_TABLE%

call gcloud functions deploy %FUNCTION_NAME% ^
    --gen2 ^
    --runtime=nodejs20 ^
    --region=%REGION% ^
    --source=./analytics-function ^
    --entry-point=logUserActivity ^
    --trigger-http ^
    --allow-unauthenticated ^
    --set-env-vars=%ENV_VARS% ^
    --project=%PROJECT_ID%

:: 6. Result
echo.
echo =================================================
echo    Analytics Function Deployed!
echo =================================================
echo.
echo ACTION REQUIRED: Copy the URL below and paste it into 'services/analyticsService.ts'
echo.
call gcloud functions describe %FUNCTION_NAME% --region=%REGION% --gen2 --format="value(serviceConfig.uri)" --project=%PROJECT_ID%
echo.
pause
