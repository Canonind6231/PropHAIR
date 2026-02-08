
import React, { useState, useCallback, useEffect } from 'react';
import { analyzeFace, generateHairstyleImage, findNearbyBarbers, generateMatchedHairstyle, getFortuneReading, getHairColorRecommendations } from './services/geminiService';
import { submitFeedback } from './services/feedbackService';
import { attemptAction } from './services/rateLimiter';
import { logEvent, logSessionStartWithLocation, setAnalyticsConsent } from './services/analyticsService';
import { type FaceAnalysis, type ImageFile, type AppView, type HairstyleRecommendation, type BarberShop, type FeedbackData, type MatchAnalysis, type BarberViewImages, type FortuneReading, type HairColorRecommendation } from './types';
import { useLanguage } from './contexts/LanguageContext'; // Import context hook
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import AnalysisResult from './components/AnalysisResult';
import LoadingSpinner from './components/LoadingSpinner';
import ActionScreen from './components/ActionScreen';
import BarberList from './components/BarberList';
import FeedbackModal from './components/FeedbackModal';
import FeedbackButton from './components/FeedbackButton';
import Footer from './components/Footer';
import ModeSelector from './components/ModeSelector';
import MatchResult from './components/MatchResult';
import BarberView from './components/BarberView';
import ReferenceUpload from './components/ReferenceUpload';
import BirthDateModal from './components/BirthDateModal';
import FortuneResultModal from './components/FortuneResultModal';
import HairColorModal from './components/HairColorModal';
import ConsentModal from './components/ConsentModal';
import PrivacyPolicy from './components/PrivacyPolicy';


const MAX_DIMENSION = 1024;

function resizeImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > height) {
          if (width > MAX_DIMENSION) {
            height = Math.round((height * MAX_DIMENSION) / width);
            width = MAX_DIMENSION;
          }
        } else {
          if (height > MAX_DIMENSION) {
            width = Math.round((width * MAX_DIMENSION) / height);
            height = MAX_DIMENSION;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Could not get canvas context.'));
        }
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return reject(new Error('Canvas to Blob conversion failed.'));
            }
            const resizedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now(),
            });
            resolve(resizedFile);
          },
          file.type,
          0.9
        );
      };
      img.onerror = (err) => reject(new Error(`Image load error: ${err}`));
    };
    reader.onerror = (err) => reject(new Error(`File reader error: ${err}`));
  });
}

const App: React.FC = () => {
  const { language, t } = useLanguage(); // Use Language Context
  const [mode, setMode] = useState<'recommend' | 'match' | null>(null);
  const [image, setImage] = useState<ImageFile | null>(null);
  const [referenceImage, setReferenceImage] = useState<ImageFile | null>(null);
  const [analysis, setAnalysis] = useState<FaceAnalysis | null>(null);
  const [matchResult, setMatchResult] = useState<MatchAnalysis | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<HairstyleRecommendation | null>(null);
  const [barbers, setBarbers] = useState<BarberShop[]>([]);
  const [barberViewImages, setBarberViewImages] = useState<BarberViewImages | null>(null);
  const [view, setView] = useState<AppView>('modeSelection');
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  
  // State for new features
  const [birthDate, setBirthDate] = useState<string | null>(null);
  const [isBirthDateModalOpen, setIsBirthDateModalOpen] = useState(false);
  const [featureRequest, setFeatureRequest] = useState<{ type: 'fortune' | 'hairColor' | null, name: string }>({ type: null, name: '' });
  const [fortuneResult, setFortuneResult] = useState<FortuneReading | null>(null);
  const [isFortuneModalOpen, setIsFortuneModalOpen] = useState(false);
  const [hairColorResult, setHairColorResult] = useState<HairColorRecommendation[] | null>(null);
  const [isHairColorModalOpen, setIsHairColorModalOpen] = useState(false);
  const [isFetchingFeature, setIsFetchingFeature] = useState(false);

  // PDPA Consent State
  const [isConsentModalOpen, setIsConsentModalOpen] = useState(false);
  
  useEffect(() => {
    console.log("AI Hair Stylist: Gemini 3 Mode Active");
    // Check for user consent on initial load
    const consent = localStorage.getItem('userConsent');
    if (!consent) {
        setIsConsentModalOpen(true);
    } else {
        const hasConsented = consent === 'true';
        setAnalyticsConsent(hasConsented);
        if (hasConsented) {
            logSessionStartWithLocation();
        }
    }
  }, []);
  
  const handleConsent = (hasConsented: boolean) => {
    localStorage.setItem('userConsent', hasConsented.toString());
    setAnalyticsConsent(hasConsented);
    setIsConsentModalOpen(false);
    if (hasConsented) {
        logSessionStartWithLocation();
    }
  };

  const processFile = async (file: File): Promise<ImageFile> => {
      const resizedFile = await resizeImage(file);
      const base64String = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(resizedFile);
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.onerror = (error) => reject(error);
      });
       if (!base64String) {
        throw new Error('Could not process the image file.');
      }
      return {
        file: resizedFile,
        base64: base64String,
        objectURL: URL.createObjectURL(resizedFile),
      };
  }

  const handleModeSelect = (selectedMode: 'recommend' | 'match') => {
    setMode(selectedMode);
    setView('upload');
    logEvent('mode_selected', { mode: selectedMode });
  }

  const handleRecommendFlow = async (file: File) => {
    setView('loading');
    setLoadingMessage(t('loading_processing'));
    try {
        const uploadedImage = await processFile(file);
        setImage(uploadedImage);

        setLoadingMessage(t('loading_analyzing'));
        const analysisResult = await analyzeFace(uploadedImage.base64, uploadedImage.file.type, language); // Pass language
        
        setLoadingMessage(t('loading_generating'));
        const recommendations = analysisResult.recommendations;
        const bestMatchRec = recommendations.find(r => r.rank === 1);
        
        if (bestMatchRec) {
            const generatedImage = await generateHairstyleImage(uploadedImage.base64, uploadedImage.file.type, bestMatchRec.personDescription, bestMatchRec.hairstyleDescription);
            bestMatchRec.generatedImage = generatedImage;
        }
        
        setAnalysis({ ...analysisResult, recommendations: recommendations });
        setView('results');
        logEvent('recommend_analysis_success', { 
          mode: 'recommend',
          gender: analysisResult.gender,
          faceShape: analysisResult.faceShape 
        });
    } catch (err) {
        handleError(err);
    }
  }
  
  const handleMatchFlow = async () => {
    if (!image || !referenceImage) return;

    setView('loading');
    setLoadingMessage(t('loading_match'));
    try {
        const result = await generateMatchedHairstyle(
            image.base64, image.file.type,
            referenceImage.base64, referenceImage.file.type,
            language // Pass language
        );
        setMatchResult(result);
        setView('matchResult');
        logEvent('match_analysis_success', { mode: 'match' });
    } catch (err) {
        handleError(err);
    }
  }
  
  const handleReferenceUpload = async (file: File) => {
      if (!attemptAction('upload')) {
        setError(t('error_quota'));
        return;
      }
      setLoadingMessage(t('loading_upload_ref'));
      setView('loading');
      try {
        const uploadedRefImage = await processFile(file);
        setReferenceImage(uploadedRefImage);
      } catch (err) {
          handleError(err);
      }
  }

  React.useEffect(() => {
    if (view === 'loading' && mode === 'match' && image && referenceImage && !matchResult) {
        handleMatchFlow();
    }
  }, [referenceImage, view, mode, image, matchResult]);


  const handleImageUpload = useCallback(async (file: File) => {
    setError(null);
    if (!attemptAction('upload')) {
        setError(t('error_quota'));
        setView('upload');
        return;
    }
    
    if (mode === 'recommend') {
        handleRecommendFlow(file);
    } else if (mode === 'match') {
        setLoadingMessage(t('loading_upload_face'));
        setView('loading');
        try {
            const uploadedImage = await processFile(file);
            setImage(uploadedImage);
            setView('uploadReference');
        } catch (err) {
            handleError(err);
        }
    }
  }, [mode, language]);

  const handleError = (err: unknown) => {
    console.error("An error occurred:", err);
    logEvent('error_occurred', { error: err instanceof Error ? err.message : String(err) });
    const rawErrorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
    let displayError = t('error_generic');

    try {
        const parsedError = JSON.parse(rawErrorMessage);
        const errorDetails = parsedError.error || {};
        const errorCode = errorDetails.code;
        const errorStatus = errorDetails.status;

        if (errorCode === 429 || errorStatus === 'RESOURCE_EXHAUSTED') {
            displayError = t('error_quota');
        } 
    } catch (e) {
        if (rawErrorMessage.includes('429') || rawErrorMessage.includes('RESOURCE_EXHAUSTED')) {
            displayError = t('error_quota');
        }
    }
    
    setError(displayError);
    setView(mode ? 'upload' : 'modeSelection');
};

  const handleSelectStyle = (style: HairstyleRecommendation) => {
    setSelectedStyle(style);
    setView('action');
    logEvent('style_selected', { 
        mode: 'recommend',
        styleRank: style.rank,
        styleName: style.name
    });
  };

  const handleUpdateAnalysis = (newAnalysis: FaceAnalysis) => {
    setAnalysis(newAnalysis);
  };

  const handleFindBarbers = useCallback(() => {
      setView('loading');
      setLoadingMessage(t('loading_barbers'));
      
      let targetHairstyle = '';
      let gender = 'neutral';

      if (mode === 'recommend' && selectedStyle) {
          targetHairstyle = selectedStyle.name;
          if (analysis?.gender) {
              gender = analysis.gender;
          }
      } else if (mode === 'match' && matchResult) {
          targetHairstyle = 'Custom Style';
          // In match mode, we don't always have explicit gender, but we can infer from person description or default to neutral
          if (matchResult.personDescription.toLowerCase().includes('woman') || matchResult.personDescription.toLowerCase().includes('female')) {
              gender = 'Female';
          } else if (matchResult.personDescription.toLowerCase().includes('man') || matchResult.personDescription.toLowerCase().includes('male')) {
               gender = 'Male';
          }
      }

      logEvent('find_barbers_clicked', { mode, targetStyle: targetHairstyle, gender });
      
      setTimeout(() => {
          navigator.geolocation.getCurrentPosition(
              async (position) => {
                  try {
                      const { latitude, longitude } = position.coords;
                      const barberShops = await findNearbyBarbers(latitude, longitude, targetHairstyle, language, gender); // Pass gender
                      if (barberShops.length > 0) {
                          setBarbers(barberShops);
                          setView('barbers');
                      } else {
                          setError(t('barber_no_result'));
                          setView(mode === 'recommend' ? 'action' : 'matchResult');
                      }
                  } catch (err) {
                      setError(t('error_generic'));
                      setView(mode === 'recommend' ? 'action' : 'matchResult');
                  }
              },
              (error) => {
                  setError(t('error_location'));
                  setView(mode === 'recommend' ? 'action' : 'matchResult');
              },
              { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
          );
      }, 50);
  }, [mode, selectedStyle, matchResult, language, analysis]);

    const generateBarberView = useCallback(async (
        frontImage: string,
        personDescription: string,
        hairstyleDescription: string
    ) => {
        if (!image) {
            handleError(new Error("Original image is missing, cannot generate barber view."));
            return;
        }

        setView('loading');
        setLoadingMessage(t('loading_barber_view'));
        logEvent('barber_view_generated', { mode });

        try {
            const [left, right, back] = await Promise.all([
                generateHairstyleImage(
                    image.base64, image.file.type,
                    personDescription, hairstyleDescription,
                    'left side', true
                ),
                generateHairstyleImage(
                    image.base64, image.file.type,
                    personDescription, hairstyleDescription,
                    'right side', true
                ),
                generateHairstyleImage(
                    image.base64, image.file.type,
                    personDescription, hairstyleDescription,
                    'back', true
                )
            ]);
            
            setBarberViewImages({ front: frontImage, left, right, back });
            setView('barberView');

        } catch (err) {
            handleError(err);
        }
    }, [image, mode, language]);

  const handleReset = useCallback(() => {
    setMode(null);
    setImage(null);
    setReferenceImage(null);
    setAnalysis(null);
    setMatchResult(null);
    setSelectedStyle(null);
    setBarbers([]);
    setBarberViewImages(null);
    setError(null);
    setView('modeSelection');
    logEvent('start_over');
  }, []);

  const handleFeedbackSubmit = async (data: FeedbackData) => {
    setIsFeedbackModalOpen(false);
    setIsSubmittingFeedback(true);
    setFeedbackMessage(t('loading_processing'));
    try {
        await submitFeedback(data);
        logEvent('feedback_submitted', { rating: data.rating });
        setFeedbackMessage('Thanks for your feedback!');
    } catch (err) {
        console.error("Failed to submit feedback:", err);
        setFeedbackMessage('Failed to submit. Try again later.');
    } finally {
        setTimeout(() => {
            setIsSubmittingFeedback(false);
            setFeedbackMessage('');
            if (view !== 'modeSelection' && view !== 'upload') {
                handleReset();
            }
        }, 2000); 
    }
  };
  
  const handleAdjustHairstyleLength = async (lengthModifier: string) => {
    if (!matchResult || !image) return;
    const { personDescription, originalHairstyleDescription } = matchResult; 
    const newHairstyleDescription = originalHairstyleDescription + lengthModifier;
    
    logEvent('hairstyle_adjusted', { mode: 'match', modifier: lengthModifier });

    try {
        const newGeneratedImage = await generateHairstyleImage(
            image.base64,
            image.file.type,
            personDescription,
            newHairstyleDescription
        );
        setMatchResult(prev => prev ? { 
            ...prev, 
            generatedImage: newGeneratedImage, 
            hairstyleDescription: newHairstyleDescription 
        } : null);
    } catch (err) {
        handleError(err);
    }
  };

  const handleRequestFeature = (feature: 'fortune' | 'hairColor') => {
    logEvent('feature_requested', { mode, feature });
    const featureName = feature === 'fortune' ? t('btn_fortune') : t('btn_color');
    setFeatureRequest({ type: feature, name: featureName });
    setIsBirthDateModalOpen(true);
  };

  const handleBirthDateSubmit = (date: string) => {
    setBirthDate(date);
    setIsBirthDateModalOpen(false);
    if (featureRequest.type) {
        runFeature(featureRequest.type, date);
    }
  };
  
  const runFeature = async (featureType: 'fortune' | 'hairColor', date: string) => {
    const physiognomy = analysis?.physiognomyAnalysis || matchResult?.physiognomyReasoning || '';
    const hairstylePhysiognomy = selectedStyle?.physiognomyReasoning || matchResult?.physiognomyReasoning || '';
    if (!physiognomy) return;

    setIsFetchingFeature(true);
    if (featureType === 'fortune') {
        setIsFortuneModalOpen(true);
        try {
            const result = await getFortuneReading(physiognomy, hairstylePhysiognomy, date, language); // Pass language
            setFortuneResult(result);
        } catch (err) {
            handleError(err);
            setIsFortuneModalOpen(false);
        } finally {
            setIsFetchingFeature(false);
        }
    } else if (featureType === 'hairColor') {
        setIsHairColorModalOpen(true);
        try {
            const result = await getHairColorRecommendations(physiognomy, date, language); // Pass language
            setHairColorResult(result);
        } catch (err) {
            handleError(err);
            setIsHairColorModalOpen(false);
        } finally {
            setIsFetchingFeature(false);
        }
    }
  };

  const handleApplyHairColor = async (colorRec: HairColorRecommendation) => {
    setIsHairColorModalOpen(false);
    setView('loading');
    setLoadingMessage(t('loading_color'));
    
    logEvent('hair_color_applied', { 
        mode, 
        colorName: colorRec.name,
        colorHex: colorRec.hex
    });

    try {
      const baseStyle = selectedStyle || matchResult;
      if (!baseStyle || !image) return;

      const personDesc = baseStyle.personDescription;
      const hairstyleDesc = matchResult 
        ? matchResult.originalHairstyleDescription 
        : baseStyle.hairstyleDescription;

      const newHairstyleDescription = `${hairstyleDesc} ${colorRec.englishPrompt}`;

      const newGeneratedImage = await generateHairstyleImage(
        image.base64,
        image.file.type,
        personDesc,
        newHairstyleDescription
      );

      if (selectedStyle) {
        setSelectedStyle(prev => prev ? { ...prev, generatedImage: newGeneratedImage, hairstyleDescription: newHairstyleDescription } : null);
        setView('action');
      } else if (matchResult) {
        setMatchResult(prev => prev ? { ...prev, generatedImage: newGeneratedImage, hairstyleDescription: newHairstyleDescription } : null);
        setView('matchResult');
      }

    } catch (err) {
      handleError(err);
    }
  };

  const renderContent = () => {
    if (error) {
        return (
            <div className="text-center">
                 <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-8 max-w-lg mx-auto">
                    <p className="text-red-700">{error}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button onClick={() => { setError(null); setView(mode ? 'upload' : 'modeSelection'); }} className="bg-white text-gray-800 border border-gray-300 font-bold py-2 px-6 rounded-lg hover:bg-gray-100 transition-colors">
                        {t('btn_back')}
                    </button>
                    <button onClick={handleReset} className="bg-gray-800 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-700 transition-colors">
                        {t('btn_start_over')}
                    </button>
                </div>
            </div>
        )
    }

    switch (view) {
      case 'privacyPolicy':
        return <PrivacyPolicy onBack={() => setView('modeSelection')} />;
      case 'loading':
        let imageUrl = image?.objectURL;
        if (selectedStyle) {
            imageUrl = selectedStyle.generatedImage;
        } else if (matchResult) {
            imageUrl = matchResult.generatedImage;
        }
        return (
          <div className="text-center">
            {imageUrl && <img src={imageUrl} alt="Processing..." className="mx-auto mb-6 rounded-lg shadow-md w-48 h-48 object-cover border-4 border-gray-200"/>}
            <LoadingSpinner />
            <p className="text-xl text-gray-600 mt-4">{loadingMessage}</p>
          </div>
        );
      case 'results':
        return analysis && image && (
          <AnalysisResult 
            analysis={analysis} 
            image={image}
            onSelectStyle={handleSelectStyle} 
            onUpdateAnalysis={handleUpdateAnalysis}
          />
        );
      case 'action':
        return selectedStyle && (
            <ActionScreen
                style={selectedStyle}
                onFindBarbers={handleFindBarbers}
                onBack={() => setView('results')}
                onShowToBarber={() => selectedStyle.generatedImage && generateBarberView(
                    selectedStyle.generatedImage,
                    selectedStyle.personDescription,
                    selectedStyle.hairstyleDescription
                )}
                onRequestFeature={handleRequestFeature}
            />
        );
       case 'matchResult':
        return image && referenceImage && matchResult && (
            <MatchResult
                originalImage={image}
                referenceImage={referenceImage}
                result={matchResult}
                onFindBarbers={handleFindBarbers}
                onStartOver={handleReset}
                onShowToBarber={() => generateBarberView(
                    matchResult.generatedImage,
                    matchResult.personDescription,
                    matchResult.hairstyleDescription
                )}
                onAdjustHairstyle={handleAdjustHairstyleLength}
                onRequestFeature={handleRequestFeature}
            />
        );
      case 'barbers':
        return (
            <BarberList
                barbers={barbers}
                selectedStyleName={mode === 'recommend' ? selectedStyle?.name : 'Custom Style'}
                onBack={() => setView(mode === 'recommend' ? 'action' : 'matchResult')}
                onFinish={handleReset}
            />
        );
      case 'barberView':
        return barberViewImages && (
            <BarberView
                images={barberViewImages}
                onBack={() => {
                    setBarberViewImages(null);
                     setView(mode === 'recommend' ? 'action' : 'matchResult');
                }}
            />
        );
       case 'upload':
         return <FileUpload onImageUpload={handleImageUpload} title={t('upload_step1_title')} description={t('upload_step1_desc')} />;
      case 'uploadReference':
        return image && <ReferenceUpload onImageUpload={handleReferenceUpload} userImage={image} />;
      case 'modeSelection':
      default:
        return <ModeSelector onSelect={handleModeSelect} />;
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 flex flex-col font-sans">
      <Header onHomeClick={handleReset} />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12 flex flex-col items-center justify-center">
        {renderContent()}
      </main>
      <Footer onPrivacyClick={() => setView('privacyPolicy')} />
      <FeedbackButton onClick={() => setIsFeedbackModalOpen(true)} />
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        onSubmit={handleFeedbackSubmit}
      />
      {isSubmittingFeedback && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex flex-col items-center justify-center p-4 animate-fade-in">
             <LoadingSpinner />
             <p className="text-xl text-white mt-4">{feedbackMessage}</p>
        </div>
      )}
      <BirthDateModal 
        isOpen={isBirthDateModalOpen}
        onClose={() => setIsBirthDateModalOpen(false)}
        onSubmit={handleBirthDateSubmit}
        featureName={featureRequest.name}
        initialDate={birthDate}
      />
      <FortuneResultModal
        isOpen={isFortuneModalOpen}
        onClose={() => setIsFortuneModalOpen(false)}
        isLoading={isFetchingFeature}
        reading={fortuneResult}
      />
      <HairColorModal
        isOpen={isHairColorModalOpen}
        onClose={() => setIsHairColorModalOpen(false)}
        isLoading={isFetchingFeature}
        recommendations={hairColorResult}
        onSelectColor={handleApplyHairColor}
      />
       <ConsentModal 
        isOpen={isConsentModalOpen}
        onConsent={handleConsent}
        onPrivacyClick={() => {
            setIsConsentModalOpen(false);
            setView('privacyPolicy');
        }}
      />
    </div>
  );
};

export default App;
