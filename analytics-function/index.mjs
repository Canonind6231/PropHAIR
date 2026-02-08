import functions from '@google-cloud/functions-framework';
import { BigQuery } from '@google-cloud/bigquery';

// ดึงค่า ID ของ Dataset และ Table มาจาก Environment Variables
const BIGQUERY_DATASET_ID = process.env.BIGQUERY_DATASET_ID;
const BIGQUERY_TABLE_ID = process.env.BIGQUERY_TABLE_ID;

const bigquery = new BigQuery();

/**
 * Cloud Function ที่รับ HTTP request เพื่อบันทึกข้อมูลพฤติกรรมผู้ใช้
 * @param {any} req
 * @param {any} res
 */
const logUserActivity = async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  if (!BIGQUERY_DATASET_ID || !BIGQUERY_TABLE_ID) {
    console.error('BigQuery Dataset or Table ID is not configured.');
    res.status(500).json({ success: false, message: 'Server configuration error.' });
    return;
  }

  try {
    const payload = req.body;

    // ตรวจสอบข้อมูลเบื้องต้น
    if (!payload.anonymous_user_id || !payload.session_id || !payload.event_name) {
      res.status(400).json({ success: false, message: 'Missing required fields.' });
      return;
    }
    
    // เตรียมข้อมูลสำหรับบันทึกลง BigQuery ตาม Schema ใหม่
    const row = {
      anonymous_user_id: payload.anonymous_user_id,
      session_id: payload.session_id,
      event_name: payload.event_name,
      // BigQuery ต้องการ timestamp ในรูปแบบที่เฉพาะเจาะจง
      timestamp: payload.timestamp ? new Date(payload.timestamp).toISOString() : new Date().toISOString(),
      url: payload.url || null,
      user_agent: payload.user_agent || null,
      gender: payload.gender || null,
      face_shape: payload.face_shape || null,
      mode: payload.mode || null,
      anonymized_location: payload.anonymized_location || null, // Updated field
      // The payload.event_data is now a pre-stringified JSON string from the client.
      event_data: payload.event_data || '{}',
    };

    await bigquery
      .dataset(BIGQUERY_DATASET_ID)
      .table(BIGQUERY_TABLE_ID)
      .insert([row]);

    res.status(200).json({ success: true });

  } catch (error) {
    console.error('Error inserting data into BigQuery:', error);
    // ให้ข้อมูล error ที่ละเอียดขึ้นใน log
    if (error.response && error.response.insertErrors) {
        error.response.insertErrors.forEach((err) => {
            console.error('BigQuery Insert Error:', JSON.stringify(err.errors));
        });
    }
    res.status(500).json({ success: false, message: 'Failed to log event.' });
  }
};

functions.http('logUserActivity', logUserActivity);