
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface HeaderProps {
  onHomeClick?: () => void;
}

// Custom PropHAIR Logo Icon based on the provided image
// Abstract swirl representing hair flow with Green and Blue accents
const PropHairIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 100 100" fill="none" {...props}>
    {/* Black outer swirl / Circle hint */}
    <path 
        d="M50 10 C 20 10 5 35 15 60 C 20 75 35 90 60 90 C 80 90 95 75 90 55" 
        stroke="currentColor" 
        strokeWidth="6" 
        strokeLinecap="round"
        className="text-gray-900"
    />
    
    {/* Blue/Cyan inner wave (Water/Flow) */}
    <path 
        d="M25 60 Q 40 40 60 50 T 85 45" 
        stroke="#06b6d4" 
        strokeWidth="6" 
        strokeLinecap="round"
        fill="none"
    />
    
    {/* Green upper wave (Nature/Growth/Style) */}
    <path 
        d="M55 25 Q 75 25 80 45" 
        stroke="#84cc16" 
        strokeWidth="6" 
        strokeLinecap="round"
        fill="none"
    />
    
    {/* Decorative dots/droplets */}
    <circle cx="85" cy="35" r="3" fill="#84cc16" />
    <circle cx="20" cy="50" r="2" fill="#06b6d4" />
  </svg>
);

const Header: React.FC<HeaderProps> = ({ onHomeClick }) => {
  const { language, setLanguage } = useLanguage();

  return (
    <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <button 
            onClick={onHomeClick}
            className="flex items-center gap-3 focus:outline-none hover:opacity-80 transition-opacity group"
            aria-label="Go to Home"
        >
            <PropHairIcon className="w-10 h-10 md:w-12 md:h-12" />
            <div className="flex flex-col items-start leading-none">
                <h1 className="text-2xl md:text-3xl font-sans font-black tracking-tight text-gray-900 group-hover:text-gray-700 transition-colors">
                    Prop<span className="text-black">HAIR</span>
                </h1>
            </div>
        </button>

        <div className="flex items-center gap-2">
            <button 
                onClick={() => setLanguage('th')} 
                className={`px-3 py-1 rounded-md text-sm font-bold transition-colors ${language === 'th' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-900'}`}
            >
                ไทย
            </button>
            <span className="text-gray-300">|</span>
            <button 
                onClick={() => setLanguage('en')} 
                className={`px-3 py-1 rounded-md text-sm font-bold transition-colors ${language === 'en' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-900'}`}
            >
                EN
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
