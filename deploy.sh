#!/bin/bash

# ==============================================================================
#  สคริปต์สำหรับ Deploy ระบบ Feedback Backend (บันทึกลง Google Sheets)
# ==============================================================================
#
#  สคริปต์นี้จะ Deploy Cloud Function ที่ทำหน้าที่บันทึก Feedback
#  ลงใน Google Sheet ที่คุณกำหนด
#
#  **สิ่งที่คุณต้องทำก่อนรัน:**
#  1. สร้าง Google Sheet และตั้งชื่อคอลัมน์ (Timestamp, Rating, Comment)
#  2. สร้าง Service Account, ให้สิทธิ์ "Editor", และคัดลอกอีเมลไว้
#  3. แชร์ Google Sheet ของคุณให้ "Editor" กับอีเมลของ Service Account
#
#  วิธีใช้งาน:
#  1. ตั้งค่าโปรเจกต์: gcloud config set project YOUR_PROJECT_ID
#  2. รันสคริปต์: ./deploy.sh
#
# ==============================================================================

set -e # Exit immediately if a command exits with a non-zero status.

# --- การตั้งค่าตัวแปร ---
echo "================================================="
echo "  Backend Deployment Script for AI Hair Stylist (Sheets Mode)"
echo "================================================="
echo

# รับค่า Project ID จาก gcloud config หรือถามผู้ใช้
PROJECT_ID=$(gcloud config get-value project)
read -p "Enter your Google Cloud Project ID [$PROJECT_ID]: " input_project_id
PROJECT_ID=${input_project_id:-$PROJECT_ID}

if [ -z "$PROJECT_ID" ]; then
    echo "Error: Project ID is required."
    exit 1
fi

DEFAULT_REGION="asia-southeast1"
read -p "Enter the region for deployment [$DEFAULT_REGION]: " REGION
REGION=${REGION:-$DEFAULT_REGION}

DEFAULT_FUNCTION_NAME="handle-feedback-sheets"
read -p "Enter the name for the Cloud Function [$DEFAULT_FUNCTION_NAME]: " FUNCTION_NAME
FUNCTION_NAME=${DEFAULT_FUNCTION_NAME:-$DEFAULT_FUNCTION_NAME}

echo
read -p "Enter your Google Sheet ID (from the URL): " GOOGLE_SHEET_ID
if [ -z "$GOOGLE_SHEET_ID" ]; then
    echo "Error: Google Sheet ID is required."
    exit 1
fi

DEFAULT_SHEET_NAME="Sheet1"
read -p "Enter the name of the sheet (tab name) to save data to [$DEFAULT_SHEET_NAME]: " SHEET_NAME
SHEET_NAME=${SHEET_NAME:-$DEFAULT_SHEET_NAME}


echo
echo "--- Configuration Summary ---"
echo "Project ID:      $PROJECT_ID"
echo "Region:          $REGION"
echo "Cloud Function:  $FUNCTION_NAME"
echo "Google Sheet ID: $GOOGLE_SHEET_ID"
echo "Sheet Name:      $SHEET_NAME"
echo "---------------------------"
echo

read -p "Continue with the deployment? (y/N): " confirm
if [[ ! "$confirm" =~ ^[yY](es)*$ ]]; then
    echo "Deployment cancelled."
    exit 0
fi

# --- 1. เปิดใช้งาน APIs ที่จำเป็น ---
echo
echo "--> Enabling required Google Cloud APIs..."
gcloud services enable \
    cloudfunctions.googleapis.com \
    cloudbuild.googleapis.com \
    iam.googleapis.com \
    run.googleapis.com \
    sheets.googleapis.com --project=$PROJECT_ID

echo "APIs enabled successfully."

# --- 2. Deploy Cloud Function ---
echo
echo "--> Deploying Cloud Function '$FUNCTION_NAME'..."
echo "This may take a few minutes..."

gcloud functions deploy $FUNCTION_NAME \
    --gen2 \
    --runtime=nodejs20 \
    --region=$REGION \
    --source=./functions \
    --entry-point=handleFeedback \
    --trigger-http \
    --allow-unauthenticated \
    --set-env-vars="GOOGLE_SHEET_ID=${GOOGLE_SHEET_ID},SHEET_NAME=${SHEET_NAME}" \
    --project=$PROJECT_ID

echo "Cloud Function deployed successfully."

# --- 3. แสดงผลลัพธ์ ---
echo
echo "================================================="
echo "✅  Deployment Complete!"
echo "================================================="
echo
echo "Your feedback backend is now live."
echo "Feedback will be saved to your Google Sheet."
echo
echo "‼️  IMPORTANT: Copy the URL below and paste it into your frontend code."
echo "File: services/feedbackService.ts"
echo "Variable: FEEDBACK_API_ENDPOINT"
echo
echo "Function URL:"
gcloud functions describe $FUNCTION_NAME --region=$REGION --gen2 --format='value(serviceConfig.uri)' --project=$PROJECT_ID
echo
echo "================================================="