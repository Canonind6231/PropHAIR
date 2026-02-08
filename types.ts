
export type Language = 'th' | 'en';

export interface HairstyleRecommendation {
  rank: number;
  name: string;
  description: string;
  personDescription: string;
  hairstyleDescription: string;
  physiognomyReasoning: string;
  generatedImage?: string; // To store the base64 URL of the generated image
}

export interface FaceAnalysis {
  gender: string;
  faceShape: string;
  physiognomyAnalysis: string;
  recommendations: HairstyleRecommendation[];
}

export interface MatchAnalysis {
  suitabilityAnalysis: string;
  physiognomyReasoning: string;
  generatedImage: string;
  personDescription: string;
  hairstyleDescription: string; // The currently active description
  originalHairstyleDescription: string; // The pristine description from the reference image
}

export interface ImageFile {
  file: File;
  base64: string;
  objectURL: string;
}

export interface BarberShop {
    name: string;
    address: string;
    phone?: string;
    mapsUri?: string;
    photoUrl?: string;
    lineId?: string;
    lat?: number;
    lng?: number;
    rating?: number;
    reviewCount?: number;
    specialty?: string;
    reviewSummary?: string;
    // New fields for style matching
    matchScore?: number; // 0-100 score indicating how well this shop fits the requested style
    matchReasoning?: string; // Explanation of why this shop is good for the specific style
}

export interface FeedbackData {
    rating: number;
    comment: string;
}

export interface BarberViewImages {
  front: string;
  left: string;
  right: string;
  back: string;
}

export interface FortuneReading {
    title: string;
    overallReading: string;
    workReading: string;
    financeReading: string;
    loveReading: string;
}

export interface HairColorRecommendation {
    name: string;
    description: string;
    hex: string;
    englishPrompt: string;
}

export type AppView = 
  | 'modeSelection'
  | 'upload'
  | 'uploadReference'
  | 'loading'
  | 'results'
  | 'matchResult'
  | 'action'
  | 'barbers'
  | 'barberView'
  | 'privacyPolicy';
