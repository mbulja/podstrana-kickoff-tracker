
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

  // Enhanced helper function to get the correct image URL
  const getImageUrl = (imagePath: string) => {
    if (!imagePath) {
      console.log('No image path provided, using fallback');
      return 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=400&fit=crop';
    }
    
    console.log('Original image path from backend:', imagePath);
    
    // If it's already a full URL (http/https), use it as is
    if (imagePath.startsWith('http')) {
      console.log('Using external URL:', imagePath);
      return imagePath;
    }
    
    let cleanPath = imagePath.trim();
    
    // Remove "public/" prefix if it exists anywhere in the path
    if (cleanPath.includes('public/')) {
      cleanPath = cleanPath.replace(/^public\//, '').replace(/\/public\//, '/');
      console.log('Cleaned public prefix, result:', cleanPath);
    }
    
    // Remove leading slash if present, we'll add our own
    if (cleanPath.startsWith('/')) {
      cleanPath = cleanPath.substring(1);
      console.log('Removed leading slash:', cleanPath);
    }
    
    // If the path doesn't start with news-images/, add it
    if (!cleanPath.startsWith('news-images/')) {
      cleanPath = 'news-images/' + cleanPath;
      console.log('Added news-images prefix:', cleanPath);
    }
    
    // Add leading slash for absolute path
    const finalPath = '/' + cleanPath;
    console.log('Final image URL:', finalPath);
    return finalPath;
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
                onError={(e) => {
                  console.error('Image failed to load:', news.image);
                  console.error('Attempted URL:', e.currentTarget.src);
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
                <span>{new Date(news.date).toLocaleDateString()}</span>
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
