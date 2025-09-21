import { useState } from "react";
import { X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Gif } from "@shared/schema";
import { getAttachedAssetUrl } from "@/lib/asset-utils";

interface GifPreviewModalProps {
  gif: Gif;
  isOpen: boolean;
  onClose: () => void;
}

export default function GifPreviewModal({ gif, isOpen, onClose }: GifPreviewModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b">
          <div>
            <h3 className="text-lg font-semibold">{gif.originalName}</h3>
            <p className="text-sm text-muted-foreground">
              {gif.width && gif.height && `${gif.width}×${gif.height} • `}
              {formatFileSize(gif.fileSize)}
            </p>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <div className="flex items-center justify-center bg-muted rounded-xl min-h-96 relative">
            {!hasError ? (
              <img
                src={gif.tokenId ? `/api/scraped/gifs/${gif.filename}` : getAttachedAssetUrl(gif.filename)}
                alt={gif.originalName}
                className="max-w-full max-h-96 object-contain rounded-xl"
                onLoad={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
              />
            ) : (
              <div className="text-center">
                <div className="text-6xl mb-4">🖼️</div>
                <p className="text-muted-foreground">Failed to load GIF</p>
              </div>
            )}
            
            {isLoading && (
              <div className="absolute inset-0 bg-muted rounded-xl animate-pulse" />
            )}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex justify-end p-6 border-t bg-muted/50">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
