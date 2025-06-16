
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

  // Fixed image URL function to match how teams and sponsors work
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
    
    // If it starts with /public, construct backend URL like teams do
    if (imagePath.startsWith('/public')) {
      const backendUrl = 'http://localhost:5000';
      const fullUrl = `${backendUrl}${imagePath}`;
      console.log('✅ Carousel - Backend URL:', fullUrl);
      return fullUrl;
    }
    
    // For just filename, construct the full backend path
    const backendUrl = 'http://localhost:5000';
    const fullUrl = `${backendUrl}/public/news-images/${imagePath}`;
    console.log('✅ Carousel - Constructed backend URL:', fullUrl);
    
    return fullUrl;
  };

  if (newsItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="h-96 bg-gray-200 rounded-xl flex items-center justify-center">
          <p className="text-gray-500">No news items available</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="relative max-w-4xl mx-auto">
        <div className="relative h-96 overflow-hidden rounded-xl shadow-2xl">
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                  <p className="text-lg mb-4 line-clamp-2">{item.content}</p>
                  <div className="flex items-center gap-4 text-sm opacity-90">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      <span>{item.author}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(item.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs bg-white/20 rounded px-2 py-1 inline-block">
                    Click to read more
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/30 transition-all duration-200"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/30 transition-all duration-200"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Dots Indicator */}
        <div className="flex justify-center mt-6 space-x-2">
          {newsItems.map((_: any, index: number) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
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
