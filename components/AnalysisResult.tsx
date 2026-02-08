
import React, { useState, useMemo } from 'react';
import { type FaceAnalysis, type HairstyleRecommendation, type ImageFile } from '../types';
import HairstyleCard from './HairstyleCard';
import { generateHairstyleImage, getPhysiognomyForStyle } from '../services/geminiService';
import { attemptAction } from '../services/rateLimiter';
import { logEvent } from '../services/analyticsService';
import LoadingSpinner from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

interface AnalysisResultProps {
  analysis: FaceAnalysis;
  image: ImageFile;
  onSelectStyle: (style: HairstyleRecommendation) => void;
  onUpdateAnalysis: (newAnalysis: FaceAnalysis) => void;
}

interface CustomizationMods {
  color: string;
  style: string;
  creative: string;
}

type Option = { label: string; prompt: string; };
type OptionGroup = { group: string; options: Option[]; };
type SelectOption = Option | OptionGroup;

const CustomizationSelect: React.FC<{ label: string, options: SelectOption[], value: string, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, disabled: boolean }> = ({ label, options, value, onChange, disabled }) => (
    <div className="flex-1 min-w-[200px]">
        <label className="text-sm font-medium text-gray-600 block mb-2">{label}</label>
        <select
            value={value}
            onChange={onChange}
            disabled={disabled}
            className="w-full bg-gray-50 border border-gray-300 rounded-md py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-800 transition-colors disabled:opacity-50"
        >
             {options.map((item, index) => {
                const groupItem = item as OptionGroup;
                if (groupItem.group) {
                    return (
                        <optgroup key={`${groupItem.group}-${index}`} label={groupItem.group}>
                            {groupItem.options.map(opt => <option key={opt.label} value={opt.prompt}>{opt.label}</option>)}
                        </optgroup>
                    );
                }
                const singleItem = item as Option;
                return <option key={singleItem.label} value={singleItem.prompt}>{singleItem.label}</option>;
            })}
        </select>
    </div>
);

const ColorSwatchSelector: React.FC<{
  label: string;
  options: { label: string; prompt: string; hex: string }[];
  value: string;
  onChange: (prompt: string) => void;
  disabled: boolean;
}> = ({ label, options, value, onChange, disabled }) => (
  <div className="flex-1 min-w-[200px]">
    <label className="text-sm font-medium text-gray-600 block mb-2">{label}</label>
    <div className="flex flex-wrap gap-3 items-center">
      {options.map((opt) => (
        <button
          key={opt.label}
          type="button"
          onClick={() => onChange(opt.prompt)}
          disabled={disabled}
          className={`w-10 h-10 rounded-full border-2 transition-transform transform hover:scale-110 focus:outline-none ${
            value === opt.prompt
              ? 'border-gray-900 ring-2 ring-offset-2 ring-gray-800'
              : 'border-gray-300 hover:border-gray-400'
          } disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
          style={{ background: opt.hex }}
          aria-label={opt.label}
          title={opt.label}
        >
          {opt.prompt === '' && (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6" />
            </svg>
          )}
        </button>
      ))}
    </div>
  </div>
);

const findStyleLabel = (prompt: string, styleOptions: SelectOption[]): string => {
    for (const item of styleOptions) {
        const groupItem = item as OptionGroup;
        if (groupItem.group) {
            const foundOption = groupItem.options.find(opt => opt.prompt === prompt);
            if (foundOption) return foundOption.label;
        } else {
            const singleItem = item as Option;
            if (singleItem.prompt === prompt) {
                return singleItem.label;
            }
        }
    }
    return 'Custom Style';
};


const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis, image, onSelectStyle, onUpdateAnalysis }) => {
  const { t, language } = useLanguage();
  const [mods, setMods] = useState<CustomizationMods>({ color: '', style: '', creative: '' });
  const [isRegenerating, setIsRegenerating] = useState<boolean>(false);
  const [generatingRanks, setGeneratingRanks] = useState<number[]>([]);
  const [regenerationMessage, setRegenerationMessage] = useState<string>('Applying your customizations...');
  const [rateLimitError, setRateLimitError] = useState<string | null>(null);

  // Define options using translations
  const options = useMemo(() => {
    const commonCustomizations = {
        color: [
            { label: t('opt_default_color'), prompt: '', hex: 'linear-gradient(135deg, #f5f5f5, #cccccc)' },
            { label: t('opt_jet_black'), prompt: ', with jet black hair', hex: '#0A0A0A' },
            { label: t('opt_brown'), prompt: ', with dark brown hair', hex: '#5C4033' },
            { label: t('opt_blonde'), prompt: ', with platinum blonde hair', hex: '#FAF0BE' },
            { label: t('opt_silver'), prompt: ', with stylish silver hair', hex: '#C0C0C0' },
            { label: t('opt_red'), prompt: ', with auburn red hair', hex: '#A52A2A' },
            { label: t('opt_ash_grey'), prompt: ', with ash grey hair', hex: '#B2BEB5' },
            { label: t('opt_honey_blonde'), prompt: ', with honey blonde highlights', hex: '#F0D47D' },
            { label: t('opt_pastel_pink'), prompt: ', with pastel pink hair', hex: '#FFD1DC' },
            { label: t('opt_deep_blue'), prompt: ', with deep blue hair', hex: '#00008B' },
        ],
        creative: [
            { label: t('opt_default_scene'), prompt: '' },
            { label: t('opt_add_glasses'), prompt: ', wearing modern, stylish eyeglasses' },
            { label: t('opt_pro_headshot'), prompt: ', as a professional headshot with a blurred office background' },
            { label: t('opt_outdoor'), prompt: ', in an outdoor setting with natural light' },
        ],
        tweaks: {
            group: t('group_tweaks'),
            options: [
                { label: t('opt_shorter'), prompt: ', but make the hair slightly shorter' },
                { label: t('opt_longer'), prompt: ', but make the hair slightly longer' },
                { label: t('opt_more_volume'), prompt: ', with more texture and volume' },
                { label: t('opt_slicked_back'), prompt: ', styled to be slicked back neatly' },
            ]
        }
    };

    const femaleCustomizationOptions = {
        style: [
            { label: t('opt_default_style'), prompt: '' },
            { 
                group: t('group_short_hair'), 
                options: [
                    { label: 'Pixie Cut', prompt: 'a modern and chic pixie cut' },
                    { label: 'Blunt Bob', prompt: 'a sharp blunt bob hairstyle' },
                    { label: 'Assymetrical Bob', prompt: 'a trendy asymmetrical bob hairstyle' },
                    { label: 'Short Bob', prompt: 'a classic short bob hairstyle' },
                ]
            },
            {
                group: t('group_medium_hair'),
                options: [
                    { label: 'Wolf Cut', prompt: 'a stylish wolf cut hairstyle with shaggy layers' },
                    { label: 'Hush Cut', prompt: 'a soft hush cut with light and feathered ends' },
                    { label: 'Wendy Cut', prompt: 'a Wendy cut, a shoulder-length layered cut with see-through bangs' },
                    { label: 'Long Bob', prompt: 'a youthful long bob (lob) hairstyle' },
                ]
            },
            {
                group: t('group_long_hair'),
                options: [
                    { label: 'Layered Haircut', prompt: 'a long layered haircut with volume' },
                    { label: 'Mermaid Waves', prompt: 'long hair styled in large mermaid waves' },
                    { label: 'Curly/Spiral Curls', prompt: 'long hair with tight spiral curls' },
                ]
            },
            {
                group: t('group_korean_style'),
                options: [
                    { label: 'See Through Bangs', prompt: 'long straight hair with soft, see-through bangs' },
                    { label: 'Soft Mullet', prompt: 'a Korean-style soft mullet hairstyle' },
                    { label: 'Hime Cut', prompt: 'a Japanese hime cut with cheek-length sidelocks' },
                ]
            },
            commonCustomizations.tweaks,
        ]
    };

    const maleCustomizationOptions = {
        style: [
            { label: t('opt_default_style'), prompt: '' },
            {
                group: t('group_short_hair'),
                options: [
                    { label: 'Buzz Cut', prompt: 'a clean buzz cut' },
                    { label: 'Crew Cut', prompt: 'a classic crew cut' },
                    { label: 'Butch Cut', prompt: 'a butch cut hairstyle, slightly longer than a buzz cut' },
                    { label: 'High and Tight', prompt: 'a military-style high and tight haircut' },
                    { label: 'Flat Top', prompt: 'a flat top haircut with a level surface' },
                    { label: 'Short Caesar Cut', prompt: 'a short Caesar cut with a straight fringe' },
                    { label: 'Induction Cut', prompt: 'an induction cut, the shortest possible haircut without shaving' },
                ]
            },
            {
                group: t('group_fade_undercut'),
                options: [
                    { label: 'Undercut', prompt: 'a stylish undercut hairstyle' },
                    { label: 'Low Fade', prompt: 'a low fade haircut' },
                    { label: 'Mid Fade', prompt: 'a mid fade haircut' },
                    { label: 'High Fade', prompt: 'a high fade haircut' },
                    { label: 'Skin Fade', prompt: 'a skin fade haircut' },
                    { label: 'Taper Fade', prompt: 'a taper fade haircut' },
                    { label: 'Disconnected Undercut', prompt: 'a disconnected undercut hairstyle with a sharp contrast' },
                ]
            },
            {
                group: t('group_styled_textured'),
                options: [
                    { label: 'Pompadour', prompt: 'a classic pompadour hairstyle with high volume' },
                    { label: 'Quiff', prompt: 'a modern quiff hairstyle' },
                    { label: 'Side Part', prompt: 'a classic side part hairstyle' },
                    { label: 'Slicked Back', prompt: 'a slicked back hairstyle' },
                    { label: 'Combover', prompt: 'a combover hairstyle' },
                    { label: 'French Crop', prompt: 'a textured French crop hairstyle' },
                    { label: 'Fringe', prompt: 'a hairstyle with a fringe' },
                    { label: 'Spiky Hair', prompt: 'a spiky hair hairstyle' },
                ]
            },
            {
                group: t('group_medium_hair'),
                options: [
                    { label: 'Two Block', prompt: 'a trendy Korean two-block haircut' },
                    { label: 'Comma Hair', prompt: 'a Korean comma hairstyle with a curved fringe' },
                    { label: 'Mullet', prompt: 'a modern mullet hairstyle' },
                    { label: 'Wolf Cut', prompt: 'a stylish wolf cut with shaggy layers' },
                    { label: 'Man Bun', prompt: 'a casual man bun hairstyle' },
                    { label: 'Top Knot', prompt: 'a top knot with undercut sides' },
                    { label: 'Shaggy Cut', prompt: 'a shaggy layered haircut' },
                ]
            },
            {
                group: t('group_curly_permed'),
                options: [
                    { label: 'Permed Hair', prompt: 'a modern permed hairstyle' },
                    { label: 'Afro', prompt: 'an afro hairstyle' },
                    { label: 'Dreadlocks', prompt: 'a hairstyle with dreadlocks' },
                    { label: 'Messy Curls', prompt: 'a hairstyle with messy curls' },
                ]
            },
            commonCustomizations.tweaks,
        ]
    };
    return { commonCustomizations, femaleCustomizationOptions, maleCustomizationOptions };
  }, [t]);


  const handleModChange = (type: keyof CustomizationMods, value: string) => {
    setMods(prev => ({ ...prev, [type]: value }));
  };
  
  // Choose options based on detected gender (string matching depends on API response)
  const isMale = analysis.gender.toLowerCase().includes('male') || analysis.gender.includes('ผู้ชาย');
  const currentStyleOptions = isMale ? options.maleCustomizationOptions.style : options.femaleCustomizationOptions.style;
  
  const generatedCount = analysis.recommendations.filter(r => !!r.generatedImage && r.rank <= 4).length;

  const handleGenerateMoreStyles = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const targetRank = parseInt(e.target.value, 10);
    if (isNaN(targetRank) || targetRank <= generatedCount) return;

    if (!attemptAction('regenerate')) {
        setRateLimitError(t('error_quota'));
        setTimeout(() => setRateLimitError(null), 3000);
        return;
    }

    const stylesToGenerate = analysis.recommendations.filter(rec =>
        !rec.generatedImage && rec.rank > generatedCount && rec.rank <= targetRank
    );

    if (stylesToGenerate.length === 0) return;

    const ranksBeingGenerated = stylesToGenerate.map(r => r.rank);
    setGeneratingRanks(ranksBeingGenerated);
    logEvent('generate_more_styles', { 
        mode: 'recommend',
        currentCount: generatedCount,
        targetCount: targetRank
    });

    try {
        const updatedRecommendations = [...analysis.recommendations];
        
        await Promise.all(stylesToGenerate.map(async (rec) => {
            const generatedImage = await generateHairstyleImage(image.base64, image.file.type, rec.personDescription, rec.hairstyleDescription);
            const index = updatedRecommendations.findIndex(r => r.rank === rec.rank);
            if (index !== -1) {
                updatedRecommendations[index] = { ...rec, generatedImage };
            }
        }));

        onUpdateAnalysis({ ...analysis, recommendations: updatedRecommendations });
    } catch (error) {
      console.error("Failed to generate more styles:", error);
      setRateLimitError(t('error_generic'));
      setTimeout(() => setRateLimitError(null), 5000);
    } finally {
      setGeneratingRanks([]);
    }
  };


  const handleRegenerateAll = async () => {
    if (!attemptAction('regenerate')) {
        setRateLimitError(t('error_quota'));
        setTimeout(() => setRateLimitError(null), 3000);
        return;
    }
      
    setIsRegenerating(true);
    window.scrollTo(0, 0);

    logEvent('custom_style_generated', {
        mode: 'recommend',
        customizations: {
            color: options.commonCustomizations.color.find(c => c.prompt === mods.color)?.label || 'Default',
            style: findStyleLabel(mods.style, currentStyleOptions),
            creative: options.commonCustomizations.creative.find(c => c.prompt === mods.creative)?.label || 'Default',
        }
    });

    try {
        const baseRec = analysis.recommendations.find(r => r.rank === 1);
        const personPrompt = analysis.recommendations[0]?.personDescription;

        if (!baseRec || !personPrompt) {
            throw new Error("Base recommendation or person description not found for customization.");
        }

        const isNewStyleSelected = mods.style && !mods.style.startsWith(',');

        let hairstyleToGenerate;
        let styleNameForAnalysis;

        if (isNewStyleSelected) {
            // A new base style is chosen from the dropdown
            hairstyleToGenerate = mods.style;
            styleNameForAnalysis = findStyleLabel(mods.style, currentStyleOptions);
        } else {
            // Tweaking the "Best Match" style
            hairstyleToGenerate = baseRec.hairstyleDescription + (mods.style || ''); // Append tweaks like 'shorter'
            styleNameForAnalysis = baseRec.name; // Use the base name for analysis
        }

        // Apply universal modifiers like color and creative scene
        const finalHairstyleDescription = `${hairstyleToGenerate}${mods.color}${mods.creative}`.trim();
        
        setRegenerationMessage(t('loading_generating'));
        const newGeneratedImage = await generateHairstyleImage(image.base64, image.file.type, personPrompt, finalHairstyleDescription);
        
        setRegenerationMessage(t('loading_analyzing'));
        const newTexts = await getPhysiognomyForStyle(
            analysis.physiognomyAnalysis,
            analysis.faceShape,
            styleNameForAnalysis,
            language
        );
        
        const customRecommendation: HairstyleRecommendation = {
            rank: 5, // Custom styles are always rank 5
            name: styleNameForAnalysis,
            description: newTexts.description,
            physiognomyReasoning: newTexts.physiognomyReasoning,
            personDescription: personPrompt,
            hairstyleDescription: finalHairstyleDescription,
            generatedImage: newGeneratedImage,
        };

        // Preserve the original 4 recommendations and add/replace the 5th one.
        // We filter out any previous custom style (rank 5) first.
        const originalFour = analysis.recommendations.filter(r => r.rank <= 4);
        const newRecommendationsList = [...originalFour, customRecommendation];

        onUpdateAnalysis({ ...analysis, recommendations: newRecommendationsList });
        setMods({ color: '', style: '', creative: '' }); // Reset mods after generation

    } catch (error) {
      console.error("Failed to regenerate styles:", error);
      const rawErrorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      if (rawErrorMessage.includes('429') || rawErrorMessage.includes('RESOURCE_EXHAUSTED')) {
          setRateLimitError(t('error_quota'));
      } else {
          setRateLimitError(t('error_generic'));
      }
      setTimeout(() => setRateLimitError(null), 5000);
    } finally {
      setIsRegenerating(false);
    }
  };

  const noModsSelected = !mods.color && !mods.style && !mods.creative;
  
  // FIX: Explicitly include Rank 5 (Custom Style) if it has an image, regardless of generatedCount filter.
  const recommendationsToDisplay = analysis.recommendations.filter(
    (rec) => rec.generatedImage || generatingRanks.includes(rec.rank)
  );
  
  // Sort recommendations so Rank 5 always appears last if present
  recommendationsToDisplay.sort((a, b) => a.rank - b.rank);

  return (
    <div className="w-full max-w-6xl animate-fade-in">
      <div className="text-center mb-10">
        <img 
          src={image.objectURL} 
          alt="Your face" 
          className="mx-auto mb-6 rounded-full shadow-lg w-32 h-32 md:w-40 md:h-40 object-cover border-4 border-white"
        />
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mt-1">
          {t('result_your_face_label')} ({analysis.gender}): <span className="text-gray-700">{analysis.faceShape}</span>
        </h2>
        <p className="mt-4 max-w-2xl mx-auto text-gray-600 text-lg">
          {t('result_intro')}
        </p>
      </div>

      <div className="mt-6 mb-10 max-w-3xl mx-auto bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-xl font-serif font-semibold text-gray-800 text-center">{t('physiognomy_title')}</h3>
        <p className="mt-3 text-gray-600 whitespace-pre-line text-center md:text-left">{analysis.physiognomyAnalysis}</p>
      </div>

      {generatedCount < 4 && (
        <div className="flex justify-center items-center gap-3 mb-8 bg-gray-50 p-4 rounded-lg border border-gray-200 max-w-md mx-auto">
            <label htmlFor="generate-count-select" className="text-gray-700 font-medium">
                {t('generate_more')}
            </label>
            <select
                id="generate-count-select"
                onChange={handleGenerateMoreStyles}
                disabled={generatingRanks.length > 0}
                className="bg-white border border-gray-300 rounded-md py-2 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-800 transition-colors disabled:opacity-50"
                value={generatedCount}
            >
                <option value={generatedCount} disabled>{t('select_count')}</option>
                {[2, 3, 4].map(num => (
                    num > generatedCount && <option key={num} value={num}>{t('generate_to_rank')} {num}</option>
                ))}
            </select>
        </div>
      )}

      <div className="relative">
        {(isRegenerating || generatingRanks.length > 0) && (
            <div className="absolute inset-0 bg-white/80 z-50 flex flex-col items-center justify-center rounded-xl backdrop-blur-sm">
                <LoadingSpinner />
                <p className="mt-4 text-gray-800 font-semibold text-lg">{isRegenerating ? regenerationMessage : t('loading_generating')}</p>
            </div>
        )}
        <div className={recommendationsToDisplay.length === 1 ? "flex justify-center" : "grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8"}>
            {recommendationsToDisplay.map((rec) => (
            <div key={`${rec.rank}-${rec.name}`} className={recommendationsToDisplay.length === 1 ? "w-full max-w-lg" : "w-full"}>
                <HairstyleCard 
                    recommendation={rec} 
                    onSelect={() => onSelectStyle(rec)}
                    isGenerating={generatingRanks.includes(rec.rank)}
                />
            </div>
            ))}
        </div>
      </div>

      {/* Force re-render of this section when language changes to update dropdown options */}
      <div key={language} className="mt-12 p-6 bg-white border border-gray-200 rounded-xl w-full">
        <h3 className="text-2xl font-serif font-bold text-gray-900 mb-6 text-center">{t('customize_title')}</h3>
        <p className="text-center text-gray-600 -mt-4 mb-6">{t('customize_desc')}</p>
        <div className="flex flex-wrap gap-6 items-end">
            <ColorSwatchSelector
                label={t('label_hair_color')}
                options={options.commonCustomizations.color}
                value={mods.color}
                onChange={(prompt) => handleModChange('color', prompt)}
                disabled={isRegenerating}
            />
            <CustomizationSelect
                label={t('label_style_tweaks')}
                options={currentStyleOptions}
                value={mods.style}
                onChange={(e) => handleModChange('style', e.target.value)}
                disabled={isRegenerating}
            />
            <CustomizationSelect
                label={t('label_creative')}
                options={options.commonCustomizations.creative}
                value={mods.creative}
                onChange={(e) => handleModChange('creative', e.target.value)}
                disabled={isRegenerating}
            />
        </div>
         <button
            onClick={handleRegenerateAll}
            disabled={isRegenerating || noModsSelected}
            className="mt-6 w-full bg-gray-900 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-lg flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
            {t('btn_generate_custom')}
        </button>
         {rateLimitError && <p className="text-red-600 text-sm mt-2 text-center">{rateLimitError}</p>}
      </div>
    </div>
  );
};

export default AnalysisResult;
