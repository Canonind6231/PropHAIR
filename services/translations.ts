
import { Language } from '../types';

export const translations = {
  th: {
    app_name: 'PropHAIR',
    footer_text: '© 2026 PropHAIR. Powered by Kittipong Ruksa.',
    privacy_policy: 'นโยบายความเป็นส่วนตัว',
    mode_select_title: 'ค้นพบสไตล์ที่ใช่สำหรับคุณ',
    mode_select_subtitle: 'เลือกวิธีที่คุณต้องการให้ PropHAIR ช่วยเหลือ',
    mode_recommend_title: 'แนะนำทรงผม (AI Recommendation)',
    mode_recommend_desc: 'ให้ AI วิเคราะห์โครงหน้าและโหงวเฮ้ง เพื่อค้นหาทรงผมที่เหมาะสมที่สุดอย่างมืออาชีพ',
    mode_match_title: 'ลองทรงผม (Style Match)',
    mode_match_desc: 'มีทรงผมในใจ? อัปโหลดรูปอ้างอิงเพื่อดูว่าเมื่ออยู่บนหน้าคุณจะเป็นอย่างไร',
    
    upload_step1_title: 'ขั้นตอนที่ 1: อัปโหลดรูปหน้าของคุณ',
    upload_step1_desc: 'AI จะใช้ใบหน้าจากรูปนี้เป็นต้นแบบ',
    upload_btn: 'อัปโหลดรูปภาพ',
    upload_drag: 'ลากและวางหรือคลิก',
    camera_btn: 'ถ่ายภาพ',
    camera_desc: 'เปิดกล้อง',
    or: 'หรือ',

    upload_ref_title: 'ขั้นตอนที่ 2: อัปโหลดทรงผมตัวอย่าง',
    upload_ref_desc: 'AI จะจำลองทรงผมจากรูปนี้ไปใส่บนใบหน้าของคุณ',
    your_face: 'ใบหน้าของคุณ',
    ref_hairstyle: 'ทรงผมตัวอย่าง',
    choose_file: 'เลือกไฟล์',

    loading_processing: 'กำลังประมวลผล...',
    loading_analyzing: 'กำลังวิเคราะห์โครงหน้าและสัดส่วน...',
    loading_generating: 'กำลังสร้างภาพจำลองทรงผม (AI Generation)...',
    loading_match: 'กำลังปรับแต่งทรงผมให้เข้ากับใบหน้า...',
    loading_upload_ref: 'กำลังอัปโหลด...',
    loading_upload_face: 'กำลังอัปโหลด...',
    loading_barbers: 'กำลังค้นหาช่างผมมืออาชีพใกล้คุณ...',
    loading_barber_view: 'กำลังสร้างแบบร่าง 4 มุมมองสำหรับช่างตัดผม...',
    loading_color: 'กำลังเปลี่ยนสีผม...',
    loading_fortune: 'PropHAIR กำลังวิเคราะห์ศาสตร์แห่งโหงวเฮ้ง...',

    result_your_face_label: 'ผลการวิเคราะห์ใบหน้า',
    result_intro: 'PropHAIR ได้คัดเลือกทรงผมที่เหมาะสมกับคุณที่สุด คุณสามารถปรับแต่งเพิ่มเติมได้ด้านล่าง',
    physiognomy_title: 'การวิเคราะห์เชิงลึก & โหงวเฮ้ง',
    generate_more: 'ดูตัวเลือกเพิ่มเติม:',
    select_count: 'เลือกจำนวน...',
    generate_to_rank: 'แสดงถึงลำดับที่',
    customize_title: 'ปรับแต่งสไตล์ (Customization)',
    customize_desc: 'ปรับเปลี่ยนรายละเอียด สี หรือบรรยากาศ เพื่อให้ได้ผลลัพธ์ที่ตรงใจที่สุด',
    btn_generate_custom: 'สร้างสไตล์ใหม่',
    btn_select_style: 'เลือกทรงผมนี้',
    
    // Hairstyle Card
    badge_custom: 'ปรับแต่งพิเศษ',
    badge_best_match: 'แนะนำสูงสุด',
    card_physiognomy_perspective: 'มุมมองด้านภาพลักษณ์ & โหงวเฮ้ง',
    card_placeholder: 'เลือกเมนูด้านบนเพื่อสร้างภาพ',

    // Analysis Result Dropdowns
    label_hair_color: 'สีผม (Hair Color)',
    label_style_tweaks: 'การจัดทรง (Styling)',
    label_creative: 'บรรยากาศ (Scene)',
    
    // Customization Options
    opt_default_color: 'สีธรรมชาติ',
    opt_jet_black: 'สีดำสนิท (Jet Black)',
    opt_brown: 'สีน้ำตาลเข้ม (Dark Brown)',
    opt_blonde: 'สีบลอนด์ (Platinum Blonde)',
    opt_silver: 'สีเทาเงิน (Silver)',
    opt_red: 'สีแดง (Auburn Red)',
    opt_ash_grey: 'สีเทาหม่น (Ash Grey)',
    opt_honey_blonde: 'สีบลอนด์น้ำผึ้ง (Honey Blonde)',
    opt_pastel_pink: 'สีชมพูพาสเทล (Pastel Pink)',
    opt_deep_blue: 'สีน้ำเงินเข้ม (Deep Blue)',
    
    opt_default_style: 'ทรงมาตรฐาน',
    opt_default_scene: 'ฉากหลังเดิม',
    opt_add_glasses: 'สวมแว่นตา',
    opt_pro_headshot: 'ภาพถ่ายบุคคล (Professional)',
    opt_outdoor: 'แสงธรรมชาติ (Outdoor)',
    
    group_tweaks: 'การปรับแต่งทรง',
    opt_shorter: 'สั้นลงเล็กน้อย',
    opt_longer: 'ยาวขึ้นเล็กน้อย',
    opt_more_volume: 'เพิ่มวอลลุ่ม',
    opt_slicked_back: 'เสยไปด้านหลัง (Slicked Back)',
    
    group_short_hair: 'ผมสั้น',
    group_medium_hair: 'ผมยาวปานกลาง',
    group_long_hair: 'ผมยาว',
    group_korean_style: 'สไตล์เกาหลี',
    group_fade_undercut: 'Fade & Undercut',
    group_styled_textured: 'จัดทรง & Texture',
    group_curly_permed: 'ผมดัดลอน',

    match_result_title: 'ผลลัพธ์การจำลองทรงผม',
    match_result_desc: 'ภาพจำลองการปรับใช้ทรงผมตัวอย่างกับใบหน้าของคุณ',
    match_result_label: 'ผลลัพธ์',
    match_adjust_length: 'ปรับระดับความยาว',
    shorter: 'สั้นลง',
    longer: 'ยาวขึ้น',
    btn_adjust: 'ปรับปรุงและสร้างใหม่',
    match_suitability: 'ความเหมาะสมกับโครงหน้า:',
    match_physiognomy: 'ผลต่อภาพลักษณ์/โหงวเฮ้ง:',
    ai_analysis_title: 'บทวิเคราะห์โดย AI',

    action_final_style: 'ทรงผมที่คุณเลือก:',
    btn_fortune: 'เช็คดวงจากทรงผม',
    btn_color: 'สีผมเสริมมงคล',
    btn_show_barber: 'แบบร่างสำหรับช่าง (4 มุมมอง)',
    btn_find_barbers: 'ค้นหาร้านตัดผมใกล้ฉัน',
    btn_save: 'บันทึกรูปภาพ',
    btn_share: 'แชร์ผลลัพธ์',
    btn_back: 'ย้อนกลับ',
    btn_start_over: 'เริ่มต้นใหม่',
    btn_back_to_style: 'กลับไปหน้าเลือกทรง',
    btn_finish_start_over: 'เสร็จสิ้น & เริ่มใหม่',
    
    barber_list_title: 'ร้านตัดผมแนะนำใกล้คุณ',
    barber_finding_for: 'ค้นหาผู้เชี่ยวชาญสำหรับ:',
    barber_no_result: 'ไม่พบร้านตัดผมในบริเวณใกล้เคียง',
    barber_try_again: 'ลองเปลี่ยนตำแหน่งหรือค้นหาใหม่อีกครั้ง',
    barber_try_search_again: 'ค้นหาใหม่',
    barber_rank: 'อันดับ',
    barber_reviews: 'รีวิว',
    barber_no_reviews: 'ไม่มีรีวิว',
    barber_why_match: '💡 ทำไมร้านนี้ถึงเหมาะ:',
    barber_customer_reviews: '💬 ความเห็นลูกค้า:',
    barber_view_maps: 'ดูใน Google Maps',
    barber_call: 'โทร',
    barber_add_line: 'แอด LINE',
    
    barber_view_title: 'แบบร่างสำหรับช่างตัดผม',
    barber_view_desc: 'ภาพอ้างอิง 4 มุมมอง เพื่อให้ช่างเข้าใจทรงผมที่คุณต้องการอย่างถูกต้อง',
    barber_front: 'ด้านหน้า',
    barber_left: 'ด้านซ้าย',
    barber_right: 'ด้านขวา',
    barber_back: 'ด้านหลัง',

    feedback_title: 'ความคิดเห็นของคุณสำคัญ',
    feedback_desc: 'ประสบการณ์การใช้งาน PropHAIR เป็นอย่างไรบ้าง?',
    feedback_placeholder: 'ข้อเสนอแนะเพิ่มเติม... (ไม่บังคับ)',
    btn_submit_feedback: 'ส่งความคิดเห็น',
    
    // Modals
    birth_modal_title: 'ข้อมูลวันเกิด',
    birth_modal_desc: 'AI จะใช้ข้อมูลนี้เพื่อ{featureName}',
    birth_day: 'วัน (DD)',
    birth_month: 'เดือน (MM)',
    birth_year: 'ปี ค.ศ. (YYYY)',
    btn_confirm: 'ยืนยันข้อมูล',
    
    fortune_error: 'ไม่สามารถสร้างคำทำนายได้ในขณะนี้',
    
    color_modal_title: 'สีผมเสริมดวง & บุคลิกภาพ',
    color_modal_desc: 'วิเคราะห์จากวันเกิดและโหงวเฮ้ง เพื่อแนะนำสีที่ช่วยเสริมพลังและความมั่นใจ',
    color_error: 'เกิดข้อผิดพลาดในการวิเคราะห์สีผม',
    
    consent_title: 'นโยบายความเป็นส่วนตัวและข้อมูล',
    consent_desc: 'เพื่อให้เราพัฒนา PropHAIR ให้ดียิ่งขึ้น เราขออนุญาตเก็บข้อมูลการใช้งานแบบไม่ระบุตัวตน',
    consent_features: 'ข้อมูลที่เรานำไปวิเคราะห์:',
    consent_features_list1: 'สถิติการใช้งานฟีเจอร์ต่างๆ',
    consent_features_list2: 'ผลลัพธ์การวิเคราะห์ (เช่น รูปหน้า, เพศ)',
    consent_features_list3: 'พื้นที่การใช้งานคร่าวๆ (ระดับจังหวัด)',
    consent_not_collect: 'สิ่งที่เรา "ไม่" เก็บรักษา:',
    consent_not_collect_list1: '**รูปภาพใบหน้าของคุณ** (ประมวลผลแล้วลบทิ้งทันที)',
    consent_not_collect_list2: 'พิกัดตำแหน่งที่เจาะจง',
    consent_read_more: 'อ่านรายละเอียดเพิ่มเติมได้ที่',
    btn_accept: 'ยอมรับ',
    btn_deny: 'ปฏิเสธ',

    privacy_title: 'นโยบายความเป็นส่วนตัว',
    privacy_lead: 'PropHAIR ให้ความสำคัญสูงสุดกับความเป็นส่วนตัวของคุณ นโยบายนี้อธิบายวิธีการที่เราดูแลข้อมูลของคุณ',
    privacy_content: `
1. ข้อมูลที่เราเก็บรวบรวม
เราเก็บรวบรวมข้อมูลที่คุณให้โดยตรง เช่น Feedback และข้อมูลทางเทคนิคเพื่อการพัฒนาแอปพลิเคชัน (ผ่าน Analytics) โดยไม่มีการระบุตัวตน

2. การจัดการกับรูปภาพใบหน้า
รูปภาพที่คุณอัปโหลดจะถูกส่งไปยังระบบ AI ของ Google เพื่อทำการวิเคราะห์และสร้างภาพจำลอง **รูปภาพเหล่านี้จะไม่ถูกบันทึกหรือจัดเก็บไว้ในเซิร์ฟเวอร์ของเรา** และจะถูกลบออกจากหน่วยความจำทันทีหลังจากการประมวลผลเสร็จสิ้น

3. การใช้งานข้อมูล
เราใช้ข้อมูลเพื่อ:
- ให้บริการแนะนำทรงผม
- ค้นหาร้านตัดผมในบริเวณใกล้เคียง (ใช้ตำแหน่งปัจจุบันเมื่อได้รับอนุญาต)
- ปรับปรุงประสิทธิภาพของแอปพลิเคชัน

4. การเปิดเผยข้อมูล
เราจะไม่เปิดเผยข้อมูลส่วนบุคคลของคุณต่อบุคคลภายนอก ยกเว้นกรณีที่จำเป็นตามกฎหมาย หรือเพื่อการทำงานของระบบ (เช่น Google Maps API)

5. ความปลอดภัย
เราใช้มาตรฐานความปลอดภัยระดับสากลในการดูแลข้อมูล

6. ติดต่อเรา
หากมีข้อสงสัย สามารถติดต่อทีมผู้พัฒนา (Kittipong Ruksa)
`,
    
    error_generic: 'เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง',
    error_quota: 'ขออภัย คุณใช้งานเกินโควต้าชั่วคราว กรุณารอสักครู่ (1-2 นาที) แล้วลองใหม่',
    error_location: 'กรุณาเปิดใช้งานตำแหน่งเพื่อค้นหาร้านตัดผม',
  },
  en: {
    app_name: 'PropHAIR',
    footer_text: '© 2026 PropHAIR. Powered by Kittipong Ruksa.',
    privacy_policy: 'Privacy Policy',
    mode_select_title: 'Discover Your Proper Style',
    mode_select_subtitle: 'How can PropHAIR help you today?',
    mode_recommend_title: 'Smart Recommendation',
    mode_recommend_desc: 'Let AI analyze your features to find the most suitable hairstyles professionally.',
    mode_match_title: 'Style Match & Try-On',
    mode_match_desc: 'Visualize any specific hairstyle on your own face instantly.',
    
    upload_step1_title: 'Step 1: Upload Your Photo',
    upload_step1_desc: 'AI will use this as the base for analysis.',
    upload_btn: 'Upload Image',
    upload_drag: 'Drag & Drop or Click',
    camera_btn: 'Camera',
    camera_desc: 'Take a photo',
    or: 'OR',

    upload_ref_title: 'Step 2: Upload Reference Style',
    upload_ref_desc: 'AI will simulate this hairstyle on your face.',
    your_face: 'Your Face',
    ref_hairstyle: 'Reference Style',
    choose_file: 'Choose File',

    loading_processing: 'Processing...',
    loading_analyzing: 'Analyzing facial structure...',
    loading_generating: 'Generating optimal hairstyles...',
    loading_match: 'Adapting hairstyle to your face...',
    loading_upload_ref: 'Uploading...',
    loading_upload_face: 'Uploading...',
    loading_barbers: 'Locating professional barbers nearby...',
    loading_barber_view: 'Generating technical 4-view draft for barbers...',
    loading_color: 'Applying hair color...',
    loading_fortune: 'Analyzing physiognomy & fortune...',

    result_your_face_label: 'Facial Analysis',
    result_intro: 'PropHAIR has selected these styles for you. Customize them below to fit your preference.',
    physiognomy_title: 'Physiognomy & Analysis',
    generate_more: 'Generate More:',
    select_count: 'Select count...',
    generate_to_rank: 'Generate up to rank',
    customize_title: 'Customize Style',
    customize_desc: 'Refine the look, color, or setting to create your unique style.',
    btn_generate_custom: 'Generate Custom Look',
    btn_select_style: 'Select This Style',

    // Hairstyle Card
    badge_custom: 'Customized',
    badge_best_match: 'Top Pick',
    card_physiognomy_perspective: 'Professional Insight',
    card_placeholder: 'Select options to generate',

    // Analysis Result Dropdowns
    label_hair_color: 'Hair Color',
    label_style_tweaks: 'Styling Adjustments',
    label_creative: 'Atmosphere',
    
    // Customization Options
    opt_default_color: 'Natural Color',
    opt_jet_black: 'Jet Black',
    opt_brown: 'Dark Brown',
    opt_blonde: 'Platinum Blonde',
    opt_silver: 'Silver',
    opt_red: 'Auburn Red',
    opt_ash_grey: 'Ash Grey',
    opt_honey_blonde: 'Honey Blonde',
    opt_pastel_pink: 'Pastel Pink',
    opt_deep_blue: 'Deep Blue',

    opt_default_style: 'Standard Style',
    opt_default_scene: 'Original Background',
    opt_add_glasses: 'Add Glasses',
    opt_pro_headshot: 'Professional Headshot',
    opt_outdoor: 'Natural Light',

    group_tweaks: 'Tweaks',
    opt_shorter: 'Slightly Shorter',
    opt_longer: 'Slightly Longer',
    opt_more_volume: 'Add Volume',
    opt_slicked_back: 'Slicked Back',

    group_short_hair: 'Short Hair',
    group_medium_hair: 'Medium Hair',
    group_long_hair: 'Long Hair',
    group_korean_style: 'Korean Style',
    group_fade_undercut: 'Fade & Undercut',
    group_styled_textured: 'Styled & Textured',
    group_curly_permed: 'Curly & Permed',

    match_result_title: 'Try-On Result',
    match_result_desc: 'Simulation of the reference style adapted to your facial structure.',
    match_result_label: 'Simulation',
    match_adjust_length: 'Adjust Length',
    shorter: 'Shorter',
    longer: 'Longer',
    btn_adjust: 'Refine & Regenerate',
    match_suitability: 'Suitability Analysis:',
    match_physiognomy: 'Physiognomy Impact:',
    ai_analysis_title: 'AI Insight',

    action_final_style: 'Selected Style:',
    btn_fortune: 'Fortune Analysis',
    btn_color: 'Lucky Hair Colors',
    btn_show_barber: 'Barber Reference (4-View)',
    btn_find_barbers: 'Find Nearby Barbers',
    btn_save: 'Save Image',
    btn_share: 'Share Result',
    btn_back: 'Back',
    btn_start_over: 'Start Over',
    btn_back_to_style: 'Back to Selection',
    btn_finish_start_over: 'Finish',
    
    barber_list_title: 'Nearby Professionals',
    barber_finding_for: 'Finding experts for:',
    barber_no_result: 'No barbers found in this area.',
    barber_try_again: 'Try a different location or search again.',
    barber_try_search_again: 'Search Again',
    barber_rank: 'Rank',
    barber_reviews: 'reviews',
    barber_no_reviews: 'No reviews',
    barber_why_match: '💡 Expert Match:',
    barber_customer_reviews: '💬 Feedback:',
    barber_view_maps: 'Open in Maps',
    barber_call: 'Call',
    barber_add_line: 'Add LINE',

    barber_view_title: 'Barber Reference Draft',
    barber_view_desc: 'Technical 4-view reference to help your barber understand the cut.',
    barber_front: 'Front',
    barber_left: 'Left',
    barber_right: 'Right',
    barber_back: 'Back',
    
    feedback_title: 'We value your feedback',
    feedback_desc: 'How was your experience with PropHAIR?',
    feedback_placeholder: 'Additional comments... (optional)',
    btn_submit_feedback: 'Submit',

    // Modals
    birth_modal_title: 'Birth Date Info',
    birth_modal_desc: 'Used for {featureName} analysis',
    birth_day: 'Day',
    birth_month: 'Month',
    birth_year: 'Year',
    btn_confirm: 'Confirm',

    fortune_error: 'Unable to generate reading at this time.',
    
    color_modal_title: 'Lucky Colors',
    color_modal_desc: 'Colors recommended based on your physiognomy to enhance confidence and luck.',
    color_error: 'Error generating recommendations.',

    consent_title: 'Privacy & Data',
    consent_desc: 'To improve PropHAIR, we request consent to collect anonymous usage data.',
    consent_features: 'What we analyze:',
    consent_features_list1: 'Feature usage statistics',
    consent_features_list2: 'Analysis results (e.g., face shape)',
    consent_features_list3: 'General location (City level)',
    consent_not_collect: 'What we DO NOT store:',
    consent_not_collect_list1: '**Your photos** (deleted immediately after processing)',
    consent_not_collect_list2: 'Exact GPS coordinates',
    consent_read_more: 'Read more in our',
    btn_accept: 'Accept',
    btn_deny: 'Deny',

    privacy_title: 'Privacy Policy',
    privacy_lead: 'PropHAIR values your privacy. This policy explains how we handle your data.',
    privacy_content: `
1. Data Collection
We collect direct feedback and anonymous technical usage data to improve our service.

2. Face Image Processing
Uploaded images are processed by Google AI solely for analysis and generation. **They are NOT stored on our servers** and are purged from memory immediately after processing.

3. Data Usage
Used to:
- Provide hairstyle recommendations.
- Locate nearby barbers (using current location with permission).
- Enhance app performance.

4. Disclosure
We do not share personal data with third parties unless required by law or for essential service operation (e.g., Google Maps).

5. Security
We employ industry-standard security measures.

6. Contact
For questions, please contact the developer (Kittipong Ruksa).
`,
    
    error_generic: 'Unexpected error. Please try again.',
    error_quota: 'Temporary quota exceeded. Please wait 1-2 minutes.',
    error_location: 'Location access required to find barbers.',
  }
};
