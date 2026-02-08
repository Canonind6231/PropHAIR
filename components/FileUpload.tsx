
import React, { useState, useCallback, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface FileUploadProps {
  onImageUpload: (file: File) => void;
  title: string;
  description: string;
}

const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="17 8 12 3 7 8"></polyline>
    <line x1="12" y1="3" x2="12" y2="15"></line>
  </svg>
);

const CameraIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
        <circle cx="12" cy="13" r="4"></circle>
    </svg>
);


const FileUpload: React.FC<FileUploadProps> = ({ onImageUpload, title, description }) => {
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
    <div className="w-full max-w-2xl text-center animate-fade-in">
        <h2 className="text-3xl font-serif font-bold tracking-tight text-gray-900 sm:text-4xl">{title}</h2>
        <p className="mt-4 text-lg leading-8 text-gray-600">{description}</p>
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`mt-10 w-full rounded-xl border-2 border-dashed  p-8 transition-colors duration-300 ${
          isDragging ? 'border-gray-400 bg-gray-100' : 'border-gray-300 bg-white'
        }`}
      >
        <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
            <button onClick={() => fileInputRef.current?.click()} className="flex-1 w-full flex flex-col items-center justify-center p-6 bg-white hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">
                 <UploadIcon className="h-10 w-10 text-gray-500" />
                 <p className="mt-4 font-semibold text-gray-700">{t('upload_btn')}</p>
                 <p className="text-sm text-gray-500">{t('upload_drag')}</p>
            </button>
            <div className="text-gray-400 font-bold">{t('or')}</div>
             <button onClick={() => cameraInputRef.current?.click()} className="flex-1 w-full flex flex-col items-center justify-center p-6 bg-white hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">
                 <CameraIcon className="h-10 w-10 text-gray-500" />
                 <p className="mt-4 font-semibold text-gray-700">{t('camera_btn')}</p>
                 <p className="text-sm text-gray-500">{t('camera_desc')}</p>
            </button>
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

export default FileUpload;
