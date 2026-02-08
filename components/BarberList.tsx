
import React, { useMemo, useState } from 'react';
// FIX: Replace AdvancedMarker and Pin with Marker, as they are not exported from @react-google-maps/api.
import { GoogleMap, useJsApiLoader, Marker, InfoWindowF } from '@react-google-maps/api';
import { type BarberShop } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

const ArrowLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </svg>
);

const MapPinIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3"></circle>
    </svg>
);

const PhoneIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
    </svg>
);

const MessageSquareIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
);

const StarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

interface BarberListProps {
  barbers: BarberShop[];
  onBack: () => void;
  onFinish: () => void;
  selectedStyleName?: string;
}

const BarberList: React.FC<BarberListProps> = ({ barbers, onBack, onFinish, selectedStyleName }) => {
  const { t } = useLanguage();
  const [selectedBarber, setSelectedBarber] = useState<BarberShop | null>(null);
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: '',
  });

  const mapCenter = useMemo(() => {
    const shopsWithCoords = barbers.filter(b => b.lat && b.lng);
    if (shopsWithCoords.length === 0) {
        return { lat: 13.7563, lng: 100.5018 }; // Default to Bangkok
    }
    const avgLat = shopsWithCoords.reduce((sum, b) => sum + b.lat!, 0) / shopsWithCoords.length;
    const avgLng = shopsWithCoords.reduce((sum, b) => sum + b.lng!, 0) / shopsWithCoords.length;
    return { lat: avgLat, lng: avgLng };
  }, [barbers]);

  const renderRating = (rating?: number) => {
    if (!rating) return null;
    return (
        <div className="flex items-center gap-1">
            <span className="font-bold text-gray-900">{rating.toFixed(1)}</span>
            <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon 
                        key={star} 
                        className={`w-4 h-4 ${star <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'}`} 
                    />
                ))}
            </div>
        </div>
    );
  };

  const renderMapContent = () => {
    if (loadError) {
      return (
        <div className="w-full h-full bg-yellow-50 flex flex-col items-center justify-center p-6 text-center border border-yellow-200 rounded-xl">
            <h3 className="text-xl font-bold text-yellow-900">Map Configuration Error</h3>
            <p className="text-yellow-800 mt-2">Please check your API key and billing settings.</p>
        </div>
      );
    }

    if (!isLoaded) {
      return (
        <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center rounded-xl">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Loading map...</p>
        </div>
      );
    }

    return (
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={mapCenter}
        zoom={14}
        onClick={() => setSelectedBarber(null)}
      >
        {barbers.map((barber) => (
          barber.lat && barber.lng && (
            <Marker
              key={barber.name}
              position={{ lat: barber.lat, lng: barber.lng }}
              title={barber.name}
              onClick={() => setSelectedBarber(barber)}
            />
          )
        ))}

        {selectedBarber && selectedBarber.lat && selectedBarber.lng && (
            <InfoWindowF
                position={{ lat: selectedBarber.lat, lng: selectedBarber.lng }}
                onCloseClick={() => setSelectedBarber(null)}
                options={{ pixelOffset: new (window as any).google.maps.Size(0, -40) }}
            >
                <div className="p-1 max-w-[200px]">
                    <h4 className="font-bold text-gray-900 text-base">{selectedBarber.name}</h4>
                    {selectedBarber.rating && (
                         <div className="flex items-center gap-1 mt-1 mb-1">
                            <StarIcon className="w-3 h-3 text-yellow-500"/>
                            <span className="text-xs font-bold">{selectedBarber.rating}</span>
                            <span className="text-xs text-gray-500">({selectedBarber.reviewCount})</span>
                         </div>
                    )}
                    <p className="text-xs text-gray-600 line-clamp-2">{selectedBarber.address}</p>
                    {selectedBarber.mapsUri && (
                        <a 
                            href={selectedBarber.mapsUri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline text-xs font-semibold mt-1 block"
                        >
                            {t('barber_view_maps')}
                        </a>
                    )}
                </div>
            </InfoWindowF>
        )}
      </GoogleMap>
    );
  };

  return (
    <div className="w-full max-w-4xl animate-fade-in">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6">
            <ArrowLeftIcon className="w-6 h-6" />
            {t('btn_back')}
        </button>
        <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900">{t('barber_list_title')}</h2>
            {selectedStyleName && (
                <p className="mt-2 text-lg text-gray-700">
                    {t('barber_finding_for')} <span className="font-bold text-gray-900 bg-yellow-100 px-2 py-0.5 rounded">{selectedStyleName}</span>
                </p>
            )}
        </div>
        
        <div className="mb-10 h-80 w-full rounded-xl shadow-md overflow-hidden border border-gray-200">
            {renderMapContent()}
        </div>

        {barbers.length > 0 ? (
            <div className="space-y-6">
                {barbers.map((barber, index) => {
                    const isFirst = index === 0;
                    return (
                        <div key={index} className={`bg-white border rounded-xl shadow-sm p-6 relative overflow-hidden transition-all hover:shadow-md ${isFirst ? 'border-yellow-400 ring-1 ring-yellow-100' : 'border-gray-200'}`}>
                            {/* Ranking/Best Match Badge */}
                            {isFirst ? (
                                <div className="absolute top-0 right-0 bg-yellow-400 text-gray-900 font-bold px-3 py-1 rounded-bl-lg text-sm border-l border-b border-yellow-500 shadow-sm flex items-center gap-1">
                                    <StarIcon className="w-4 h-4" />
                                    {t('badge_best_match')}
                                </div>
                            ) : (
                                <div className="absolute top-0 right-0 bg-gray-100 text-gray-500 font-bold px-3 py-1 rounded-bl-lg text-sm border-l border-b border-gray-200">
                                    {t('barber_rank')} #{index + 1}
                                </div>
                            )}

                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mt-4 md:mt-0">
                                <div className="flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                        <h3 className="font-bold text-xl text-gray-900">{barber.name}</h3>
                                        {barber.specialty && (
                                            <span className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium border border-blue-100">
                                                {barber.specialty}
                                            </span>
                                        )}
                                    </div>
                                    
                                    <div className="flex items-center gap-2 mb-3">
                                        {renderRating(barber.rating)}
                                        {barber.reviewCount ? (
                                            <span className="text-sm text-gray-500">({barber.reviewCount} {t('barber_reviews')})</span>
                                        ) : (
                                            <span className="text-sm text-gray-400 italic">{t('barber_no_reviews')}</span>
                                        )}
                                    </div>

                                    <p className="text-gray-600 text-sm mb-3 flex items-start gap-1.5">
                                        <MapPinIcon className="w-4 h-4 mt-0.5 flex-shrink-0 text-gray-400" />
                                        {barber.address}
                                    </p>
                                    
                                    <div className="space-y-2 mt-4">
                                        {barber.matchReasoning && (
                                            <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                                                <p className="text-sm text-green-800">
                                                    <span className="font-bold mr-1">{t('barber_why_match')}</span>
                                                    {barber.matchReasoning}
                                                </p>
                                            </div>
                                        )}

                                        {barber.reviewSummary && (
                                            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                                <p className="text-sm text-gray-700 italic">
                                                    <span className="font-semibold text-gray-500 not-italic mr-1">{t('barber_customer_reviews')}</span>
                                                    "{barber.reviewSummary}"
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-row md:flex-col gap-2 mt-4 md:mt-8 flex-shrink-0">
                                    {barber.mapsUri && (
                                        <a href={barber.mapsUri} target="_blank" rel="noopener noreferrer" className="flex-1 md:w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors text-sm border border-gray-300">
                                            <MapPinIcon className="w-4 h-4" /> {t('barber_view_maps')}
                                        </a>
                                    )}
                                    {barber.phone && (
                                        <a href={`tel:${barber.phone}`} className="flex-1 md:w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                                            <PhoneIcon className="w-4 h-4" /> {t('barber_call')}
                                        </a>
                                    )}
                                    {barber.lineId && (
                                        <a href={`https://line.me/ti/p/~${barber.lineId}`} target="_blank" rel="noopener noreferrer" className="flex-1 md:w-full flex items-center justify-center gap-2 bg-[#06C755] hover:bg-[#05b64d] text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                                            <MessageSquareIcon className="w-4 h-4" /> {t('barber_add_line')}
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        ) : (
            !loadError && (
                <div className="text-center py-10 bg-gray-50 rounded-xl border border-gray-200">
                    <p className="text-gray-500 text-lg">{t('barber_no_result')}</p>
                    <p className="text-gray-400 text-sm mt-2">{t('barber_try_again')}</p>
                    <button onClick={onBack} className="mt-4 text-blue-600 font-semibold hover:underline">
                        {t('barber_try_search_again')}
                    </button>
                </div>
            )
        )}

        <div className="text-center mt-12">
            <button
                onClick={onFinish}
                className="bg-white hover:bg-gray-100 text-gray-800 font-bold py-3 px-8 rounded-lg transition-colors duration-300 text-lg border border-gray-300"
            >
                {t('btn_finish_start_over')}
            </button>
      </div>
    </div>
  );
};

export default BarberList;
