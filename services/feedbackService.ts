import { type FeedbackData } from '../types';

/**
 * =================================================================================
 *  Feedback Service - Google Apps Script Implementation
 * =================================================================================
 *
 *  นี่คือ Service สำหรับการส่งข้อมูล Feedback ไปยัง Google Apps Script Web App
 *  ซึ่งจะบันทึกข้อมูลลงใน Google Sheet โดยตรง
 *
 *  **วิธีการตั้งค่า:**
 *  1. สร้าง Google Sheet ที่จะใช้เก็บข้อมูล
 *  2. ไปที่เมนู Extensions > Apps Script
 *  3. ในหน้าต่าง Apps Script editor, ให้ลบโค้ดที่มีอยู่ทั้งหมดออก
 *  4. คัดลอกโค้ดทั้งหมดจากไฟล์ `apps_script/feedback.gs` มาวางแทน
 *  5. กด "Deploy" > "New deployment"
 *  6. ในหน้าต่างที่เปิดขึ้นมา:
 *     - ที่ช่อง "Description", ตั้งชื่อ (เช่น "Feedback API v1")
 *     - ที่ช่อง "Who has access", เลือกเป็น "Anyone" <-- สำคัญมาก!
 *  7. กด "Deploy", และกด "Authorize access" เพื่อให้สิทธิ์สคริปต์ทำงาน
 *  8. คัดลอก "Web app URL" ที่แสดงขึ้นมา
 *  9. นำ URL ที่คัดลอกมาวางในตัวแปร `APPS_SCRIPT_WEB_APP_URL` ด้านล่างนี้
 *
 * ---------------------------------------------------------------------------------
 *  TROUBLESHOOTING "Failed to fetch" ERRORS:
 * ---------------------------------------------------------------------------------
 *  หากคุณยังคงพบข้อผิดพลาด "Failed to fetch" หรือ CORS error ใน console ของเบราว์เซอร์
 *  ปัญหานี้มักจะเกิดจาก **การตั้งค่าการ Deploy ของ Apps Script ไม่ถูกต้อง** ไม่ใช่จากโค้ดด้านล่างนี้
 *
 *  กรุณาตรวจสอบการตั้งค่าการ Deploy ของคุณอีกครั้งตามขั้นตอนต่อไปนี้:
 *
 *  1.  **สำคัญที่สุด:** ในหน้าต่าง "Deploy", การตั้งค่า "Who has access"
 *      **จะต้อง** ถูกตั้งค่าเป็น "Anyone" เท่านั้น หากตั้งเป็นค่าอื่น
 *      (เช่น "Anyone (with Google account)" หรือ "Only myself") คำขอจะถูกบล็อก
 *
 *  2.  **Deploy ใหม่ทุกครั้งที่แก้ไข:** หากคุณแก้ไขโค้ดใน `feedback.gs`
 *      คุณ **จะต้อง** ทำการ Deploy ใหม่ทุกครั้ง โดยไปที่ "Deploy" > "Manage deployments",
 *      เลือก deployment ของคุณ, กดรูปดินสอ (Edit) แล้วเลือก Version ใหม่เป็น "New version"
 *      การกด Save เพียงอย่างเดียวไม่เพียงพอ
 *
 *  3.  **URL ถูกต้อง:** ตรวจสอบให้แน่ใจว่า URL ที่คัดลอกมาหลังจากการ Deploy เป็น URL ที่ถูกต้อง
 *      และนำมาวางในตัวแปร `APPS_SCRIPT_WEB_APP_URL` ด้านล่าง (URL ควรจะลงท้ายด้วย /exec)
 * =================================================================================
 */

// TODO: ใส่ URL ของ Google Apps Script Web App ที่ได้จากการ Deploy ที่นี่
const APPS_SCRIPT_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbymB78McKi6DvyoQjvnvfzs1OtUr5r4RRCHscjXSN6pUn5VElKJLRrMsywTH6GWQwph/exec'; // ตัวอย่าง: 'https://script.google.com/macros/s/AKf.../exec'

export async function submitFeedback(data: FeedbackData): Promise<void> {
    if (!APPS_SCRIPT_WEB_APP_URL) {
        console.error('APPS_SCRIPT_WEB_APP_URL is not configured in services/feedbackService.ts');
        // Prevent app from crashing if URL isn't set.
        console.log('Feedback submission skipped because backend URL is not set.');
        return;
    }

    try {
        // We send the request in 'no-cors' mode. This allows us to send data to the
        // Google Apps Script URL from a different origin without being blocked by CORS.
        // The trade-off is that we cannot read the response from the server.
        // We will "fire and forget" the request, assuming it succeeds if no network error occurs.
        await fetch(APPS_SCRIPT_WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors', // FIX: This prevents the browser from blocking the request due to CORS.
            headers: {
                'Content-Type': 'text/plain;charset=utf-8',
            },
            body: JSON.stringify(data),
        });

        // Since we are in 'no-cors' mode, we cannot check `response.ok`.
        // We optimistically assume the submission was successful.
        console.log('Feedback submission attempted successfully.');

    } catch (error) {
        console.error('Failed to submit feedback:', error);
        throw new Error('An unexpected error occurred while submitting feedback.');
    }
}