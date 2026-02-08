#!/bin/bash

# ==============================================================================
#  Deployment Script for PropHAIR Analytics (BigQuery)
# ==============================================================================

set -e

echo "================================================="
echo "  Analytics Backend Deployment (BigQuery)"
echo "================================================="
echo

# 0. Check prerequisites
if ! command -v bq &> /dev/null; then
    echo "Error: 'bq' command (BigQuery CLI) is not found."
    echo "Please install or update Google Cloud SDK components."
    exit 1
fi

# 1. Project Setup
PROJECT_ID=$(gcloud config get-value project)
read -p "Enter Google Cloud Project ID [$PROJECT_ID]: " input_project_id
PROJECT_ID=${input_project_id:-$PROJECT_ID}

if [ -z "$PROJECT_ID" ]; then
    echo "Error: Project ID is required."
    exit 1
fi

DEFAULT_REGION="asia-southeast1"
read -p "Enter Region [$DEFAULT_REGION]: " REGION
REGION=${REGION:-$DEFAULT_REGION}

FUNCTION_NAME="log-user-activity"

# 2. BigQuery Configuration
echo
echo "--- BigQuery Configuration ---"
DEFAULT_DATASET="prophair_analytics"
read -p "Enter BigQuery Dataset ID [$DEFAULT_DATASET]: " BQ_DATASET
BQ_DATASET=${BQ_DATASET:-$DEFAULT_DATASET}

DEFAULT_TABLE="user_activity_log"
read -p "Enter BigQuery Table ID [$DEFAULT_TABLE]: " BQ_TABLE
BQ_TABLE=${BQ_TABLE:-$DEFAULT_TABLE}

# 3. Automate BigQuery Setup
echo
echo "--> Checking BigQuery Resources..."

# Create Dataset if it doesn't exist
if ! bq show --project_id="$PROJECT_ID" --location="$REGION" "$BQ_DATASET" >/dev/null 2>&1; then
    echo "Creating dataset '$BQ_DATASET' in region $REGION..."
    bq --project_id="$PROJECT_ID" --location="$REGION" mk --dataset "$BQ_DATASET"
else
    echo "Dataset '$BQ_DATASET' already exists."
fi

# Create Table if it doesn't exist
if ! bq show --project_id="$PROJECT_ID" "$BQ_DATASET.$BQ_TABLE" >/dev/null 2>&1; then
    echo "Creating table '$BQ_TABLE' using schema..."
    bq --project_id="$PROJECT_ID" mk --table "${BQ_DATASET}.${BQ_TABLE}" ./bigquery-schema.json
else
    echo "Table '$BQ_TABLE' already exists."
fi

# 4. Enable APIs
echo
echo "--> Enabling required APIs..."
gcloud services enable \
    cloudfunctions.googleapis.com \
    run.googleapis.com \
    bigquery.googleapis.com \
    --project=$PROJECT_ID

# 5. Deploy Cloud Function
echo
echo "--> Deploying Cloud Function..."
gcloud functions deploy $FUNCTION_NAME \
    --gen2 \
    --runtime=nodejs20 \
    --region=$REGION \
    --source=./analytics-function \
    --entry-point=logUserActivity \
    --trigger-http \
    --allow-unauthenticated \
    --set-env-vars="BIGQUERY_DATASET_ID=${BQ_DATASET},BIGQUERY_TABLE_ID=${BQ_TABLE}" \
    --project=$PROJECT_ID

# 6. Result
echo
echo "================================================="
echo "✅  Analytics Function Deployed!"
echo "================================================="
echo
echo "ACTION REQUIRED: Copy the URL below and paste it into 'services/analyticsService.ts'"
echo
gcloud functions describe $FUNCTION_NAME --region=$REGION --gen2 --format='value(serviceConfig.uri)' --project=$PROJECT_ID
echo
