import { useState } from "react";
import { X, Download, Share, Heart } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Gif } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface GifPreviewModalProps {
  gif: Gif;
  isOpen: boolean;
  onClose: () => void;
}

export default function GifPreviewModal({ gif, isOpen, onClose }: GifPreviewModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const { toast } = useToast();

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(`/api/gifs/${gif.id}/download`);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = gif.originalName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Download started",
        description: `Downloading ${gif.originalName}`,
      });
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "Download failed",
        description: "There was an error downloading the file.",
        variant: "destructive",
      });
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/api/gifs/${gif.filename}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: gif.originalName,
          text: `Check out this GIF: ${gif.originalName}`,
          url: url,
        });
      } catch (error) {
        // User cancelled the share
      }
    } else {
      // Fallback to copying URL to clipboard
      try {
        await navigator.clipboard.writeText(url);
        toast({
          title: "Link copied",
          description: "GIF link has been copied to clipboard.",
        });
      } catch (error) {
        toast({
          title: "Share failed",
          description: "Could not copy link to clipboard.",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h3 className="text-lg font-semibold">{gif.originalName}</h3>
            <p className="text-sm text-muted-foreground">
              {gif.width && gif.height && `${gif.width}×${gif.height} • `}
              {formatFileSize(gif.fileSize)}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <div className="flex items-center justify-center bg-muted rounded-xl min-h-96 relative">
            {!hasError ? (
              <img
                src={`/api/gifs/${gif.filename}`}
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
        <div className="flex items-center justify-between p-6 border-t bg-muted/50">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="ghost" size="sm">
              <Heart className="h-4 w-4 mr-2" />
              Add to Favorites
            </Button>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
