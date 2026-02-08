
# ==============================================================================
#  Deployment Script for PropHAIR Analytics (BigQuery) - Windows PowerShell
# ==============================================================================

Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "  Analytics Backend Deployment (BigQuery)" -ForegroundColor Cyan
Write-Host "================================================="
Write-Host ""

# 0. Check prerequisites
if (-not (Get-Command "bq" -ErrorAction SilentlyContinue)) {
    Write-Error "Error: 'bq' command (BigQuery CLI) is not found."
    Write-Host "Please install Google Cloud SDK and run 'gcloud components install bq'." -ForegroundColor Yellow
    exit 1
}

# 1. Project Setup
$currentProject = gcloud config get-value project 2>$null
$inputProject = Read-Host "Enter Google Cloud Project ID [$currentProject]"
$ProjectId = if ([string]::IsNullOrWhiteSpace($inputProject)) { $currentProject } else { $inputProject }

if ([string]::IsNullOrWhiteSpace($ProjectId)) {
    Write-Error "Error: Project ID is required."
    exit 1
}

$defaultRegion = "asia-southeast1"
$inputRegion = Read-Host "Enter Region [$defaultRegion]"
$Region = if ([string]::IsNullOrWhiteSpace($inputRegion)) { $defaultRegion } else { $inputRegion }

$FunctionName = "log-user-activity"

# 2. BigQuery Configuration
Write-Host ""
Write-Host "--- BigQuery Configuration ---" -ForegroundColor Green
$defaultDataset = "prophair_analytics"
$inputDataset = Read-Host "Enter BigQuery Dataset ID [$defaultDataset]"
$DatasetId = if ([string]::IsNullOrWhiteSpace($inputDataset)) { $defaultDataset } else { $inputDataset }

$defaultTable = "user_activity_log"
$inputTable = Read-Host "Enter BigQuery Table ID [$defaultTable]"
$TableId = if ([string]::IsNullOrWhiteSpace($inputTable)) { $defaultTable } else { $inputTable }

# 3. Automate BigQuery Setup
Write-Host ""
Write-Host "--> Checking BigQuery Resources..." -ForegroundColor Green

# Create Dataset if it doesn't exist
Write-Host "Checking dataset '$DatasetId'..."
bq show --project_id="$ProjectId" --location="$Region" "$DatasetId" > $null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Creating dataset '$DatasetId' in region $Region..." -ForegroundColor Yellow
    bq --project_id="$ProjectId" --location="$Region" mk --dataset "$DatasetId"
} else {
    Write-Host "Dataset '$DatasetId' already exists." -ForegroundColor Gray
}

# Create Table if it doesn't exist
Write-Host "Checking table '$TableId'..."
bq show --project_id="$ProjectId" "$DatasetId.$TableId" > $null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Creating table '$TableId' using schema..." -ForegroundColor Yellow
    bq --project_id="$ProjectId" mk --table "${DatasetId}.${TableId}" ./bigquery-schema.json
} else {
    Write-Host "Table '$TableId' already exists." -ForegroundColor Gray
}

# 4. Enable APIs
Write-Host ""
Write-Host "--> Enabling required APIs..." -ForegroundColor Green
gcloud services enable cloudfunctions.googleapis.com run.googleapis.com bigquery.googleapis.com --project=$ProjectId

# 5. Deploy Cloud Function
Write-Host ""
Write-Host "--> Deploying Cloud Function..." -ForegroundColor Green

# Prepare Environment Variables string
$EnvVars = "BIGQUERY_DATASET_ID=${DatasetId},BIGQUERY_TABLE_ID=${TableId}"

gcloud functions deploy $FunctionName `
    --gen2 `
    --runtime=nodejs20 `
    --region=$Region `
    --source=./analytics-function `
    --entry-point=logUserActivity `
    --trigger-http `
    --allow-unauthenticated `
    --set-env-vars=$EnvVars `
    --project=$ProjectId

# 6. Result
Write-Host ""
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "✅  Analytics Function Deployed!" -ForegroundColor Cyan
Write-Host "================================================="
Write-Host ""
Write-Host "ACTION REQUIRED: Copy the URL below and paste it into 'services/analyticsService.ts'" -ForegroundColor Yellow
Write-Host ""

$ServiceUrl = gcloud functions describe $FunctionName --region=$Region --gen2 --format='value(serviceConfig.uri)' --project=$ProjectId
Write-Host $ServiceUrl -ForegroundColor White -BackgroundColor Black
Write-Host ""
