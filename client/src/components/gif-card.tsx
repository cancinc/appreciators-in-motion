import { useState } from "react";
import { Play, Eye, Check, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import type { Gif } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { getAttachedAssetUrl, getStaticAssetUrl } from "@/lib/asset-utils";

interface GifCardProps {
  gif: Gif;
  isSelected: boolean;
  onToggleSelection: () => void;
  onPreview: () => void;
  showStatic?: boolean;
}

export default function GifCard({ gif, isSelected, onToggleSelection, onPreview, showStatic = false }: GifCardProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [localShowStatic, setLocalShowStatic] = useState(showStatic);
  const { toast } = useToast();

  // Determine correct API paths based on gif category
  const isScraped = false; // Remove category check since it doesn't exist in schema
  const hasStaticVersion = gif.staticFilename !== null || gif.staticImagePath !== null;
  
  // For GitHub Pages static deployment - use base-aware URLs
  const gifSrc = gif.tokenId ? `/api/scraped/gifs/${gif.filename}` : getAttachedAssetUrl(gif.filename);
  const staticSrc = gif.staticImagePath || 
    (gif.tokenId ? `/api/scraped/pngs/${gif.filename.replace('.gif', '.png')}` : 
     getStaticAssetUrl(gif.staticFilename || gif.filename.replace('.gif', '.png')));
  
  const currentImageSrc = (localShowStatic && hasStaticVersion) ? staticSrc : gifSrc;
  const currentImageType = (localShowStatic && hasStaticVersion) ? 'static' : 'animated';

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };



  const handleCardClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onToggleSelection();
  };

  return (
    <Card 
      className={`group relative overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer ${
        isSelected ? 'ring-2 ring-primary' : 'hover:border-primary/50'
      }`}
      onClick={handleCardClick}
    >
      {/* Selection Checkbox */}
      <div className="absolute top-2 left-2 z-10">
        <div className={`transition-opacity duration-200 ${
          isSelected || 'group-hover:opacity-100 opacity-0'
        }`}>
          <Checkbox
            checked={isSelected}
            className="bg-background/80 border-2"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      </div>

      {/* Image Preview */}
      <div className="aspect-square bg-muted relative overflow-hidden w-full max-w-[800px] max-h-[800px]">
        {/* Bouncing Toggle Button with Appreciator Logo */}
        {hasStaticVersion && (
          <div className="absolute top-2 right-2 z-20">
            <button
              className="h-10 w-10 p-0 bg-transparent hover:bg-background/20 rounded-lg transition-all duration-200"
              style={{
                animation: 'float 1s ease-in-out infinite'
              }}
              onClick={(e) => {
                e.stopPropagation();
                setLocalShowStatic(!localShowStatic);
                setIsLoading(true);
                setHasError(false);
              }}
            >
              <img 
                src={getAttachedAssetUrl("logo.png")} 
                alt="Toggle Static/GIF" 
                className="w-8 h-8 object-contain mx-auto" 
              />
            </button>
          </div>
        )}

        {!hasError ? (
          <img
            src={currentImageSrc}
            alt={`${gif.originalName} (${currentImageType})`}
            className="w-full h-full object-cover"
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setHasError(true);
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <div className="text-center">
              <div className="text-4xl mb-2">🖼️</div>
              <p className="text-sm text-muted-foreground">Failed to load</p>
            </div>
          </div>
        )}
        
        {isLoading && (
          <div className="absolute inset-0 bg-muted animate-pulse" />
        )}

        {/* Play overlay - only show for GIF mode */}
        {!localShowStatic && (
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-all duration-200">
            <div className="w-12 h-12 bg-background/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-200">
              <Play className="h-5 w-5 text-foreground ml-0.5" />
            </div>
          </div>
        )}

        {/* Static indicator 
        {localShowStatic && hasStaticVersion && (
          <div className="absolute bottom-2 left-2 z-10">
            <div className="bg-background/80 text-xs px-2 py-1 rounded-md text-muted-foreground">
              Static
            </div>
          </div>
        )}
        */}

        {/*}  --this needs to be commented out if below added back "Toggle available indicator" 
        {hasStaticVersion && !localShowStatic && (
          <div className="absolute bottom-2 left-2 z-10">
            <div className="bg-primary/80 text-xs px-2 py-1 rounded-md text-primary-foreground">
              Toggle Available
            </div>
          </div>
        )} 
        */}
        
        {/* Selection indicator */}
        {isSelected && (
          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <Check className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
        )}
      </div>

      {/* Card Info */}
      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground truncate pr-2">
            {gif.originalName}
          </span>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {formatFileSize(gif.fileSize)}
          </span>
        </div>
        
        {/* Action Button */}
        <div className="flex items-center space-x-2">
          <Button
            variant="secondary"
            size="sm"
            className="w-full text-xs"
            onClick={(e) => {
              e.stopPropagation();
              onPreview();
            }}
          >
            <Eye className="h-3 w-3 mr-2" />
            Large Preview
          </Button>
        </div>
      </div>
    </Card>
  );
}
