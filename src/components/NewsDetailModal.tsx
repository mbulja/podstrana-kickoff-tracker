
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Calendar, User, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NewsDetailModalProps {
  news: any;
  isOpen: boolean;
  onClose: () => void;
}

const NewsDetailModal: React.FC<NewsDetailModalProps> = ({ news, isOpen, onClose }) => {
  if (!news) return null;

  // Fixed image URL function to match other components
  const getImageUrl = (imagePath: string) => {
    console.log('🔍 Modal - Processing image path:', imagePath);
    
    if (!imagePath) {
      console.log('❌ Modal - No image path provided, using fallback');
      return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';
    }
    
    // If it's already a full URL, use it
    if (imagePath.startsWith('http')) {
      console.log('✅ Modal - Using full URL:', imagePath);
      return imagePath;
    }
    
    // If it starts with /, it's the new format from backend
    if (imagePath.startsWith('/')) {
      const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const fullUrl = `${backendUrl}/public${imagePath}`;
      console.log('✅ Modal - Constructed backend URL:', fullUrl);
      return fullUrl;
    }
    
    // Fallback for old format - just filename
    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const fullUrl = `${backendUrl}/public/news-images/${imagePath}`;
    console.log('✅ Modal - Constructed fallback URL:', fullUrl);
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0" hideCloseButton>
        <DialogHeader className="p-6 pb-0">
          <div className="flex justify-between items-start">
            <DialogTitle className="text-2xl font-bold pr-8">
              {news.title}
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="shrink-0"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-100px)]">
          <div className="p-6 pt-0">
            {/* News Image */}
            <div className="relative w-full h-64 md:h-80 mb-6 rounded-lg overflow-hidden">
              <img
                src={getImageUrl(news.image)}
                alt={news.title}
                className="w-full h-full object-cover"
                onLoad={() => {
                  console.log('✅ Modal - Image loaded successfully:', news.image);
                }}
                onError={(e) => {
                  console.error('❌ Modal - Image failed to load:', news.image);
                  console.error('🔗 Modal - Attempted URL:', e.currentTarget.src);
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';
                }}
              />
            </div>

            {/* News Meta Information */}
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-6">
              <div className="flex items-center gap-1">
                <User className="w-4 h-4" />
                <span>{news.author}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{formatCroatianDate(news.date)}</span>
              </div>
            </div>

            {/* News Content */}
            <div className="prose prose-lg max-w-none">
              <p className="text-lg leading-relaxed text-gray-800 mb-4">
                {news.content}
              </p>
              
              {/* Additional Description if available */}
              {news.description && news.description !== news.content && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Additional Details:</h4>
                  <p className="text-gray-700">
                    {news.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default NewsDetailModal;
