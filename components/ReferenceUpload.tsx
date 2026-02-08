
import React, { useState, useCallback, useRef } from 'react';
import { type ImageFile } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface ReferenceUploadProps {
  onImageUpload: (file: File) => void;
  userImage: ImageFile;
}

const ImageIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
    <circle cx="8.5" cy="8.5" r="1.5"></circle>
    <polyline points="21 15 16 10 5 21"></polyline>
  </svg>
);

const ReferenceUpload: React.FC<ReferenceUploadProps> = ({ onImageUpload, userImage }) => {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  }, [onImageUpload]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onImageUpload(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-5xl animate-fade-in">
        <div className="text-center mb-10">
            <h2 className="text-3xl font-serif font-bold tracking-tight text-gray-900 sm:text-4xl">{t('upload_ref_title')}</h2>
            <p className="mt-4 text-lg leading-8 text-gray-600">{t('upload_ref_desc')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* User Image Preview */}
            <div className="flex flex-col items-center">
                <div className="relative w-full max-w-xs mx-auto">
                    <div className="aspect-square rounded-xl overflow-hidden shadow-lg border-2 border-white">
                        <img src={userImage.objectURL} alt="Your face" className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -bottom-4 w-full flex justify-center">
                        <span className="bg-gray-800 text-white text-sm font-semibold px-4 py-1.5 rounded-full shadow-md">{t('your_face')}</span>
                    </div>
                </div>
            </div>

            {/* Reference Upload Area */}
            <div
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`w-full h-full flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors duration-300 ${
                isDragging ? 'border-gray-500 bg-gray-100' : 'border-gray-300 bg-white'
                }`}
            >
                <ImageIcon className="h-12 w-12 text-gray-400 mb-4" />
                <p className="text-lg font-semibold text-gray-700">{t('ref_hairstyle')}</p>
                <p className="text-gray-500 mb-6 text-center">{t('upload_drag')}</p>
                
                <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs">
                     <button onClick={() => fileInputRef.current?.click()} className="flex-1 bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 px-4 rounded-lg transition-colors duration-300 border border-gray-300">
                        {t('choose_file')}
                    </button>
                    <button onClick={() => cameraInputRef.current?.click()} className="flex-1 bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 px-4 rounded-lg transition-colors duration-300 border border-gray-300">
                        {t('camera_btn')}
                    </button>
                </div>
            </div>
        </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
       <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};

export default ReferenceUpload;
