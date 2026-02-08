
import { GoogleGenAI, Type } from "@google/genai";
import { type FaceAnalysis, type BarberShop, type MatchAnalysis, type FortuneReading, type HairColorRecommendation, type Language } from '../types';

// Helper to get a fresh client instance with the latest API key
const getAi = () => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY is missing from environment variables.");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// USER REQUEST: Use 'gemini-3-pro-preview' for high-quality analysis.
const analysisModel = 'gemini-3-pro-preview';

// USER REQUEST: Use 'gemini-3-pro-image-preview' for high-quality image generation.
// OPTIMIZATION: We enforce '1K' resolution for the best balance of Pro quality and speed.
const imageGenModel = 'gemini-3-pro-image-preview'; 

// Maps grounding is currently only supported in Gemini 2.5 series.
const mapsModel = 'gemini-2.5-flash';

// --- Retry Logic Helper ---
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function withRetry<T>(operation: () => Promise<T>, retries = 3, initialDelay = 2000): Promise<T> {
  try {
    return await operation();
  } catch (error: any) {
    // Check for 429 or Resource Exhausted errors
    const isQuotaError = 
      error?.status === 429 || 
      error?.code === 429 || 
      error?.status === 'RESOURCE_EXHAUSTED' ||
      (typeof error?.message === 'string' && (
        error.message.includes('429') || 
        error.message.includes('quota') || 
        error.message.includes('RESOURCE_EXHAUSTED')
      ));

    if (isQuotaError && retries > 0) {
      console.warn(`API Quota/Rate limit hit. Retrying in ${initialDelay}ms... (${retries} attempts remaining)`);
      await delay(initialDelay);
      // Exponential backoff: wait longer for the next retry (2s -> 4s -> 8s)
      return withRetry(operation, retries - 1, initialDelay * 2);
    }
    
    // If it's not a quota error or we ran out of retries, throw the error
    throw error;
  }
}
// ---------------------------

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    gender: {
      type: Type.STRING,
      description: "Identified gender (e.g., 'Male', 'Female' or Thai equivalent)."
    },
    faceShape: {
      type: Type.STRING,
      description: "Identified face shape."
    },
    physiognomyAnalysis: {
        type: Type.STRING,
        description: "Physiognomy analysis based on face features."
    },
    recommendations: {
      type: Type.ARRAY,
      description: "4 hairstyle recommendations ranked by suitability.",
      items: {
        type: Type.OBJECT,
        properties: {
          rank: { type: Type.NUMBER, description: "Rank (1 is best)." },
          name: { type: Type.STRING, description: "Name of the hairstyle." },
          description: { type: Type.STRING, description: "Short description of why it fits." },
          personDescription: { type: Type.STRING, description: "English prompt describing the person (excluding hair)." },
          hairstyleDescription: { type: Type.STRING, description: "Detailed English prompt describing the hairstyle." },
          physiognomyReasoning: { type: Type.STRING, description: "Physiognomy reasoning for this style." }
        },
        required: ['rank', 'name', 'description', 'personDescription', 'hairstyleDescription', 'physiognomyReasoning']
      }
    }
  },
  required: ['gender', 'faceShape', 'physiognomyAnalysis', 'recommendations']
};

const physiognomySchema = {
  type: Type.OBJECT,
  properties: {
    description: { type: Type.STRING, description: "Short description of the style." },
    physiognomyReasoning: { type: Type.STRING, description: "Physiognomy reasoning." }
  },
  required: ['description', 'physiognomyReasoning']
};

const matchAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        suitabilityAnalysis: { type: Type.STRING, description: "Analysis of how well the style fits the face." },
        physiognomyReasoning: { type: Type.STRING, description: "Physiognomy impact of the new style." }
    },
    required: ['suitabilityAnalysis', 'physiognomyReasoning']
};

const fortuneReadingSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "Creative title for the fortune reading." },
        overallReading: { type: Type.STRING, description: "Overall fortune reading." },
        workReading: { type: Type.STRING, description: "Work/Career fortune." },
        financeReading: { type: Type.STRING, description: "Finance fortune." },
        loveReading: { type: Type.STRING, description: "Love fortune." }
    },
    required: ["title", "overallReading", "workReading", "financeReading", "loveReading"]
};

const hairColorSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            name: { type: Type.STRING, description: "Name of the hair color." },
            description: { type: Type.STRING, description: "Description of why this color fits." },
            hex: { type: Type.STRING, description: "HEX color code." },
            englishPrompt: { type: Type.STRING, description: "English prompt for the color." }
        },
        required: ["name", "description", "hex", "englishPrompt"]
    }
};


export async function analyzeFace(base64Image: string, mimeType: string, lang: Language = 'en'): Promise<FaceAnalysis> {
    const ai = getAi();
    const maleHairstyles = `- **Short:** Buzz Cut, Crew Cut, Butch Cut, High and Tight, Flat Top, Short Caesar Cut, Induction Cut
- **Fade & Undercut:** Undercut, Low Fade, Mid Fade, High Fade, Skin Fade, Taper Fade, Disconnected Undercut
- **Styled:** Pompadour, Quiff, Side Part, Slicked Back, Combover, French Crop, Fringe, Spiky Hair
- **Medium/Long:** Two Block, Comma Hair, Mullet, Wolf Cut, Man Bun, Top Knot, Shaggy Cut
- **Curly:** Permed Hair, Afro, Dreadlocks, Messy Curls`;

    const femaleHairstyles = `- **Short:** Pixie Cut, Blunt Bob, Assymetrical Bob, Short Bob
- **Medium:** Wolf Cut, Hush Cut, Wendy Cut, Long Bob/Lob
- **Long:** Layered Haircut, Mermaid Waves, Curly/Spiral Curls
- **Korean:** See Through Bangs, Soft Mullet, Hime Cut`;

    const instructions = lang === 'th' 
    ? `ตอบเป็นภาษาไทย.
       1. ระบุเพศ (ผู้ชาย/ผู้หญิง)
       2. ระบุรูปหน้า
       3. วิเคราะห์โหงวเฮ้งละเอียด (หน้าผาก, คิ้ว, ตา, จมูก, คาง)
       4. แนะนำ 4 ทรงผมที่เหมาะที่สุด จัดลำดับ 1-4. ชื่อทรงผมรูปแบบ 'English Name (Thai Name)'.
       5. อธิบายว่าแต่ละทรงช่วยเสริมโหงวเฮ้งอย่างไร
       สำคัญ: 'personDescription' และ 'hairstyleDescription' ต้องเป็นภาษาอังกฤษเสมอ.`
    : `Respond in English.
       1. Identify gender (Male/Female).
       2. Identify face shape.
       3. Analyze physiognomy details (forehead, brows, eyes, nose, chin).
       4. Recommend 4 best hairstyles, ranked 1-4. Name format: 'English Name'.
       5. Explain how each style improves physiognomy.
       Important: 'personDescription' and 'hairstyleDescription' must always be in English.`;

    const prompt = `As a style expert and physiognomy master, analyze this face.
    
    Target Gender Hairstyles:
    Male: ${maleHairstyles}
    Female: ${femaleHairstyles}
    
    ${instructions}
    
    Ensure distinct 'hairstyleDescription' for each recommendation.
    Respond in JSON format only.`;

    return withRetry(async () => {
        const response = await ai.models.generateContent({
          model: analysisModel,
          contents: [{ parts: [{ text: prompt }, { inlineData: { data: base64Image, mimeType: mimeType } }] }],
          config: { 
              responseMimeType: "application/json", 
              responseSchema: analysisSchema,
          },
        });
        const parsedJson = JSON.parse(response.text.trim());
        if (!parsedJson.gender || !parsedJson.faceShape || !parsedJson.physiognomyAnalysis || !Array.isArray(parsedJson.recommendations) || parsedJson.recommendations.length !== 4) {
            throw new Error("Invalid JSON structure received from API.");
        }
        parsedJson.recommendations.sort((a: {rank: number}, b: {rank: number}) => a.rank - b.rank);
        return parsedJson as FaceAnalysis;
    });
}

export async function getPhysiognomyForStyle(
    originalAnalysis: string,
    faceShape: string,
    newHairstyleName: string,
    lang: Language = 'en'
): Promise<{ description: string, physiognomyReasoning: string }> {
    const ai = getAi();
    const instructions = lang === 'th'
        ? "ตอบเป็นภาษาไทย. อธิบายว่าทำไมทรงผมนี้เข้ากับหน้าและเสริมโหงวเฮ้งอย่างไร."
        : "Respond in English. Explain why this style fits the face and improves physiognomy.";

    const prompt = `Context: Face Shape '${faceShape}', Original Analysis: "${originalAnalysis}".
    New Hairstyle: '${newHairstyleName}'.
    
    ${instructions}
    
    Return JSON: { "description": string, "physiognomyReasoning": string }`;

    return withRetry(async () => {
        const response = await ai.models.generateContent({
            model: analysisModel,
            contents: [{ parts: [{ text: prompt }] }],
            config: { 
                responseMimeType: "application/json", 
                responseSchema: physiognomySchema,
            },
        });
        
        const parsedJson = JSON.parse(response.text.trim());
        return parsedJson;
    });
}

export async function generateHairstyleImage(
    base64OriginalImage: string, 
    mimeType: string, 
    personDescription: string, 
    hairstyleDescription: string,
    view: 'front' | 'left side' | 'right side' | 'back' = 'front',
    useStudioBackground: boolean = false
): Promise<string> {
    const ai = getAi();
    
    let viewInstruction: string;
    let hairstyleModification = ''; 

    if (view === 'front') {
        viewInstruction = 'Keep the person facing forward, exactly matching the original photo.';
    } else if (view === 'back') {
        viewInstruction = "Show the person from the BACK. We need to see the back of the hairstyle.";
    } else { 
        if (view === 'left side') {
            viewInstruction = "Show the LEFT side profile.";
        } else {
            viewInstruction = "Show the RIGHT side profile.";
        }
        
        const isAsymmetrical = /side part|แสกข้าง|combover|asymmetrical|quiff/i.test(hairstyleDescription);
        if (isAsymmetrical) {
            let partSide: 'left' | 'right' = 'left';
            if (/parted on the right/i.test(hairstyleDescription)) partSide = 'right';

            if (view === `${partSide} side`) {
                hairstyleModification = ` IMPORTANT: From this ${partSide} view, the hair part line MUST be clearly visible.`;
            } else {
                hairstyleModification = ` IMPORTANT: From this view, the hair part line MUST NOT be visible.`;
            }
        }
    }

    const backgroundInstruction = useStudioBackground
        ? 'Use a neutral studio background.'
        : "Keep the original background exactly as it is.";

    // UPDATED PROMPT: Strict instructions for facial consistency
    const finalPrompt = `Task: Photo Editing / In-painting.
    Target: Change ONLY the hairstyle of the person.

    **Subject Context:** ${personDescription}
    **New Hairstyle:** ${hairstyleDescription} ${hairstyleModification}

    **Strict Constraints:**
    1.  **IDENTITY PRESERVATION IS CRITICAL.** Do NOT generate a new person. The face (eyes, nose, mouth, unique features) MUST remain exactly identical to the input image.
    2.  **Modification Area:** Modify only the hair pixels and the area immediately surrounding the head to fit the new volume.
    3.  **Viewpoint:** ${viewInstruction}
    4.  **Lighting/Tone:** Match the original image's lighting and color grading perfectly.
    5.  **Background:** ${backgroundInstruction}
    
    Output a high-quality photorealistic edit.`;

    return withRetry(async () => {
        const response = await ai.models.generateContent({
            model: imageGenModel,
            contents: {
                parts: [
                    { inlineData: { data: base64OriginalImage, mimeType: mimeType } },
                    { text: finalPrompt },
                ],
            },
            config: {
                imageConfig: {
                    aspectRatio: "1:1",
                    imageSize: "1K" // OPTIMIZATION: Force 1K to ensure speed with Pro model
                }
            }
        });

        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
            for (const part of parts) {
                if (part.inlineData) {
                    return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                }
            }
        }
        throw new Error("Image generation failed, no image part in response.");
    });
}

export async function generateMatchedHairstyle(
    base64OriginalImage: string, 
    mimeTypeOriginal: string, 
    base64ReferenceImage: string, 
    mimeTypeReference: string,
    lang: Language = 'en'
): Promise<MatchAnalysis> {
    const ai = getAi();
    return withRetry(async () => {
        // OPTIMIZATION: Run analysis tasks in parallel (Promise.all)
        // This significantly reduces the wait time before image generation starts.
        
        const hairstyleAnalysisTask = (async () => {
             const hairstyleDescriptionPrompt = `Analyze the hairstyle in the provided image. Describe it in detail in English.`;
             const response = await ai.models.generateContent({
                model: analysisModel,
                contents: [{ parts: [{ text: hairstyleDescriptionPrompt }, { inlineData: { data: base64ReferenceImage, mimeType: mimeTypeReference } }] }],
             });
             return response.text.trim();
        })();

        const personAnalysisTask = (async () => {
            const personDescriptionPrompt = "Describe the person in this image in English, focusing on features/face/gender/expression, DO NOT mention hair.";
            const response = await ai.models.generateContent({
                model: analysisModel,
                contents: [{ parts: [{ text: personDescriptionPrompt }, { inlineData: { data: base64OriginalImage, mimeType: mimeTypeOriginal } }] }],
            });
            return response.text.trim();
        })();

        // Wait for both descriptions
        const [hairstyleDescription, personDescription] = await Promise.all([hairstyleAnalysisTask, personAnalysisTask]);

        // Generate Image (The heaviest task)
        const generatedImageUrl = await generateHairstyleImage(
            base64OriginalImage,
            mimeTypeOriginal,
            personDescription,
            hairstyleDescription
        );
        
        const imageParts = generatedImageUrl.split(',');
        const mimeTypeAndEncoding = imageParts[0].split(';')[0].split(':')[1];
        const generatedImageBase64 = imageParts[1];

        // Analyze suitability
        const instructions = lang === 'th'
            ? "ตอบเป็นภาษาไทย. วิเคราะห์ความเหมาะสม (suitabilityAnalysis) และผลทางโหงวเฮ้ง (physiognomyReasoning)."
            : "Respond in English. Analyze suitability (suitabilityAnalysis) and physiognomy impact (physiognomyReasoning).";

        const analysisPrompt = `Analyze this image with the new hairstyle.
        ${instructions}
        Return JSON: { "suitabilityAnalysis": string, "physiognomyReasoning": string }`;

        const analysisResponse = await ai.models.generateContent({
            model: analysisModel,
            contents: [{ parts: [{ text: analysisPrompt }, { inlineData: { data: generatedImageBase64, mimeType: mimeTypeAndEncoding } }] }],
            config: { 
                responseMimeType: "application/json", 
                responseSchema: matchAnalysisSchema,
            },
        });

        const parsedAnalysis = JSON.parse(analysisResponse.text.trim());

        return {
            ...parsedAnalysis,
            generatedImage: generatedImageUrl,
            personDescription: personDescription,
            hairstyleDescription: hairstyleDescription,
            originalHairstyleDescription: hairstyleDescription,
        };
    });
}


export async function findNearbyBarbers(
    latitude: number, 
    longitude: number, 
    targetHairstyle: string = '', 
    lang: Language = 'en',
    gender: string = 'neutral' // Added gender parameter
): Promise<BarberShop[]> {
    const ai = getAi();
    const langInstruction = lang === 'th' ? 'Thai' : 'English';

    // Determine keywords based on gender to find the most appropriate venue
    const isFemale = gender.toLowerCase().includes('female') || gender.includes('ผู้หญิง');
    const isMale = gender.toLowerCase().includes('male') || gender.includes('ผู้ชาย');
    
    let venueType = "Barber Shops or Hair Salons";
    if (isFemale) {
        venueType = "Beauty Salons, Hair Salons, or Women's Hairdressers";
    } else if (isMale) {
        venueType = "Barber Shops or Men's Grooming Salons";
    }

    const prompt = `Find nearby ${venueType} using Google Maps around ${latitude}, ${longitude}.
    User wants: "${targetHairstyle}".
    
    Analyze reviews to ensure they are good for ${isFemale ? 'Women' : 'Men'}.
    Output in ${langInstruction}.
    ReviewSummary must be in ${langInstruction}.
    MatchReasoning must be in ${langInstruction}.

    Format for each shop (separate by '---'):
    [Name]: <Name>
    [Address]: <Address>
    [Phone]: <Phone or N/A>
    [Latitude]: <Lat>
    [Longitude]: <Lng>
    [MapURL]: <URL>
    [Rating]: <Number or N/A>
    [ReviewCount]: <Number or 0>
    [Specialty]: <Inferred Specialty>
    [ReviewSummary]: <Summary in ${langInstruction}>
    [MatchScore]: <0-100>
    [MatchReasoning]: <Reasoning in ${langInstruction}>
    `;

    return withRetry(async () => {
        const response = await ai.models.generateContent({
            model: mapsModel,
            contents: prompt,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: { latLng: { latitude, longitude } }
                },
            },
        });
        
        const barbers: BarberShop[] = [];
        const addedNames = new Set<string>();

        if (!response.text) return [];
        
        const shopsData = response.text.split('---');
        
        for (const shop of shopsData) {
            if (shop.trim().length === 0) continue;

            const nameMatch = shop.match(/\[Name\]:\s*(.*)/);
            const addressMatch = shop.match(/\[Address\]:\s*(.*)/);
            const phoneMatch = shop.match(/\[Phone\]:\s*(.*)/);
            const mapMatch = shop.match(/\[MapURL\]:\s*(.*)/);
            const latMatch = shop.match(/\[Latitude\]:\s*(-?\d+\.?\d*)/);
            const lngMatch = shop.match(/\[Longitude\]:\s*(-?\d+\.?\d*)/);
            const ratingMatch = shop.match(/\[Rating\]:\s*(.*)/);
            const reviewCountMatch = shop.match(/\[ReviewCount\]:\s*(.*)/);
            const specialtyMatch = shop.match(/\[Specialty\]:\s*(.*)/);
            const reviewSummaryMatch = shop.match(/\[ReviewSummary\]:\s*(.*)/);
            const matchScoreMatch = shop.match(/\[MatchScore\]:\s*(.*)/);
            const matchReasoningMatch = shop.match(/\[MatchReasoning\]:\s*(.*)/);

            if (nameMatch && nameMatch[1]) {
                const name = nameMatch[1].trim();
                if (!addedNames.has(name)) {
                    const newBarber: BarberShop = { 
                        name, 
                        address: addressMatch ? addressMatch[1].trim() : 'N/A' 
                    };

                    if (phoneMatch) newBarber.phone = phoneMatch[1].trim();
                    if (mapMatch && mapMatch[1].startsWith('http')) newBarber.mapsUri = mapMatch[1].trim();
                    if (latMatch && lngMatch) {
                        newBarber.lat = parseFloat(latMatch[1]);
                        newBarber.lng = parseFloat(lngMatch[1]);
                    }
                    if (ratingMatch) newBarber.rating = parseFloat(ratingMatch[1].trim());
                    if (reviewCountMatch) newBarber.reviewCount = parseInt(reviewCountMatch[1].replace(/,/g, ''), 10);
                    if (specialtyMatch) newBarber.specialty = specialtyMatch[1].trim();
                    if (reviewSummaryMatch) newBarber.reviewSummary = reviewSummaryMatch[1].trim();
                    if (matchScoreMatch) newBarber.matchScore = parseFloat(matchScoreMatch[1].trim());
                    if (matchReasoningMatch) newBarber.matchReasoning = matchReasoningMatch[1].trim();

                    barbers.push(newBarber);
                    addedNames.add(name);
                }
            }
        }
        
        barbers.sort((a, b) => {
            const scoreA = a.matchScore || 0;
            const scoreB = b.matchScore || 0;
            if (Math.abs(scoreA - scoreB) > 10) return scoreB - scoreA;
            return (b.rating || 0) - (a.rating || 0);
        });
      
        return barbers;
    });
}

export async function getFortuneReading(physiognomyAnalysis: string, hairstylePhysiognomy: string, birthDate: string, lang: Language = 'en'): Promise<FortuneReading> {
    const ai = getAi();
    const instructions = lang === 'th' 
        ? "ตอบเป็นภาษาไทย. สร้างคำทำนายดวงชะตา."
        : "Respond in English. Create a fortune reading.";
        
    const prompt = `Role: Astrologer.
    Data: Physiognomy "${physiognomyAnalysis}", Hairstyle Impact "${hairstylePhysiognomy}", Birthdate "${birthDate}".
    ${instructions}
    Return JSON with title, overallReading, workReading, financeReading, loveReading.`;

    return withRetry(async () => {
        const response = await ai.models.generateContent({
            model: analysisModel,
            contents: [{ parts: [{ text: prompt }] }],
            config: { 
                responseMimeType: "application/json", 
                responseSchema: fortuneReadingSchema,
            },
        });

        const parsedJson = JSON.parse(response.text.trim());
        return parsedJson as FortuneReading;
    });
}


export async function getHairColorRecommendations(physiognomyAnalysis: string, birthDate: string, lang: Language = 'en'): Promise<HairColorRecommendation[]> {
    const ai = getAi();
    const instructions = lang === 'th'
        ? "ตอบเป็นภาษาไทย. แนะนำ 3-4 สีผมเสริมดวง."
        : "Respond in English. Recommend 3-4 lucky hair colors.";

    const prompt = `Role: Hair Colorist & Astrologer.
    Data: Physiognomy "${physiognomyAnalysis}", Birthdate "${birthDate}".
    ${instructions}
    Return JSON Array: {name, description, hex, englishPrompt}`;

    return withRetry(async () => {
        const response = await ai.models.generateContent({
            model: analysisModel,
            contents: [{ parts: [{ text: prompt }] }],
            config: { 
                responseMimeType: "application/json", 
                responseSchema: hairColorSchema,
            },
        });
        
        const parsedJson = JSON.parse(response.text.trim());
        return parsedJson as HairColorRecommendation[];
    });
}

export async function getAnonymizedLocation(latitude: number, longitude: number, lang: Language = 'en'): Promise<string> {
    const ai = getAi();
    try {
        const prompt = `From lat ${latitude}, lng ${longitude}, identify the general region (district/city) in ${lang === 'th' ? 'Thai' : 'English'}. Concise. Return 'Unknown' if failed.`;

        return withRetry(async () => {
            const response = await ai.models.generateContent({
                model: analysisModel,
                contents: prompt,
            });
            return response.text.trim() || 'Unknown';
        }, 1, 1000);
    } catch (error) {
        return 'Unknown';
    }
}
