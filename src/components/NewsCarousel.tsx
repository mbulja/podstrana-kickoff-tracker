
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, User } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '@/lib/api';
import NewsDetailModal from './NewsDetailModal';

const NewsCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedNews, setSelectedNews] = useState<any>(null);

  const { data: newsItems = [] } = useQuery({
    queryKey: ['news'],
    queryFn: () => apiClient.get(api.public.getNews()),
    refetchInterval: 30000 // Refetch every 30 seconds
  });

  // Fixed image URL function to match teams and sponsors pattern
  const getImageUrl = (imagePath: string) => {
    console.log('🔍 Carousel - Processing image path:', imagePath);
    
    if (!imagePath) {
      console.log('❌ Carousel - No image path provided, using fallback');
      return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';
    }
    
    // If it's already a full URL, use it
    if (imagePath.startsWith('http')) {
      console.log('✅ Carousel - Using full URL:', imagePath);
      return imagePath;
    }
    
    // If it starts with /, it's the new format from backend
    if (imagePath.startsWith('/')) {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const fullUrl = `${backendUrl}/public${imagePath}`;
      console.log('✅ Carousel - Constructed backend URL:', fullUrl);
      return fullUrl;
    }
    
    // Fallback for old format - just filename
    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const fullUrl = `${backendUrl}/public/news-images/${imagePath}`;
    console.log('✅ Carousel - Constructed fallback URL:', fullUrl);
    return fullUrl;
  };

  // Croatian date formatting function
  const formatCroatianDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('hr-HR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  useEffect(() => {
    if (newsItems.length === 0) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % newsItems.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [newsItems.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % newsItems.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + newsItems.length) % newsItems.length);
  };

  const handleNewsClick = (newsItem: any) => {
    setSelectedNews(newsItem);
  };

  if (newsItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="h-64 md:h-96 bg-gray-200 rounded-xl flex items-center justify-center">
          <p className="text-gray-500">No news items available</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="relative max-w-4xl mx-auto">
        <div className="relative h-64 md:h-96 overflow-hidden rounded-xl shadow-2xl">
          {newsItems.map((item: any, index: number) => (
            <div
              key={item.id}
              className={`absolute inset-0 transition-transform duration-500 ease-in-out cursor-pointer ${
                index === currentSlide ? 'translate-x-0' : 
                index < currentSlide ? '-translate-x-full' : 'translate-x-full'
              }`}
              onClick={() => handleNewsClick(item)}
            >
              <div className="relative h-full">
                <img
                  src={getImageUrl(item.image)}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onLoad={() => {
                    console.log('✅ Carousel - Image loaded successfully:', item.image);
                  }}
                  onError={(e) => {
                    console.error('❌ Carousel - Image failed to load:', item.image);
                    console.error('🔗 Carousel - Attempted URL:', e.currentTarget.src);
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                
                {/* Mobile-optimized content overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 text-white">
                  <h3 className="text-lg md:text-2xl font-bold mb-2 md:mb-3 leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm md:text-lg mb-3 md:mb-4 line-clamp-2 leading-relaxed opacity-90">
                    {item.content}
                  </p>
                  
                  {/* Mobile-friendly meta information */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs md:text-sm opacity-90 mb-2 md:mb-0">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                      <span className="truncate">{item.author}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                      <span>{formatCroatianDate(item.date)}</span>
                    </div>
                  </div>
                  
                  {/* Mobile-optimized read more indicator */}
                  <div className="text-xs bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 inline-block mt-2">
                    Kliknite za više
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons - smaller on mobile */}
        <button
          onClick={prevSlide}
          className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-1.5 md:p-2 rounded-full hover:bg-white/30 transition-all duration-200"
        >
          <ChevronLeft className="w-4 h-4 md:w-6 md:h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-1.5 md:p-2 rounded-full hover:bg-white/30 transition-all duration-200"
        >
          <ChevronRight className="w-4 h-4 md:w-6 md:h-6" />
        </button>

        {/* Dots Indicator - smaller on mobile */}
        <div className="flex justify-center mt-4 md:mt-6 space-x-2">
          {newsItems.map((_: any, index: number) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-200 ${
                index === currentSlide ? 'bg-blue-600' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>

      {/* News Detail Modal */}
      <NewsDetailModal 
        news={selectedNews} 
        isOpen={!!selectedNews} 
        onClose={() => setSelectedNews(null)} 
      />
    </>
  );
};

export default NewsCarousel;
