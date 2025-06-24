import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Gif } from "@shared/schema";
import Header from "@/components/header";
import FilterBar from "@/components/filter-bar";
import GifCard from "@/components/gif-card";
import GifPreviewModal from "@/components/gif-preview-modal";
import { useGifSelection } from "@/hooks/use-gif-selection";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { downloadBulkGifs } from "@/lib/download-utils";
import { useToast } from "@/hooks/use-toast";

export default function Gallery() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [previewGif, setPreviewGif] = useState<Gif | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const { selectedGifs, toggleGifSelection, selectAllGifs, clearSelection, isSelected } = useGifSelection();

  const { data: gifs = [], isLoading, error } = useQuery<Gif[]>({
    queryKey: ['/api/gifs', { search: searchQuery, category: selectedCategory }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      
      const response = await fetch(`/api/gifs?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch GIFs');
      }
      return response.json();
    },
  });

  const handleBulkDownload = async () => {
    if (selectedGifs.size === 0) {
      toast({
        title: "No GIFs selected",
        description: "Please select at least one GIF to download.",
        variant: "destructive",
      });
      return;
    }

    setIsDownloading(true);
    try {
      await downloadBulkGifs(Array.from(selectedGifs));
      toast({
        title: "Download started",
        description: `Downloading ${selectedGifs.size} GIFs as a ZIP file.`,
      });
      clearSelection();
    } catch (error) {
      console.error('Bulk download error:', error);
      toast({
        title: "Download failed",
        description: "There was an error creating the download. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSelectAll = () => {
    selectAllGifs(gifs);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive mb-2">Error Loading GIFs</h2>
          <p className="text-muted-foreground">Failed to load the GIF gallery. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCount={selectedGifs.size}
      />
      
      <FilterBar 
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        resultsCount={gifs.length}
        selectedCount={selectedGifs.size}
        onSelectAll={handleSelectAll}
        onBulkDownload={handleBulkDownload}
        isDownloading={isDownloading}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="gif-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-card rounded-xl border">
                <div className="aspect-square loading-skeleton rounded-t-xl" />
                <div className="p-3 space-y-2">
                  <div className="h-4 loading-skeleton rounded" />
                  <div className="h-3 loading-skeleton rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : gifs.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🖼️</div>
            <h3 className="text-xl font-semibold mb-2">No GIFs found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? `No GIFs match "${searchQuery}"` : "No GIFs available in this category"}
            </p>
          </div>
        ) : (
          <div className="gif-grid">
            {gifs.map((gif) => (
              <GifCard
                key={gif.id}
                gif={gif}
                isSelected={isSelected(gif.id)}
                onToggleSelection={() => toggleGifSelection(gif.id)}
                onPreview={() => setPreviewGif(gif)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button for Bulk Download */}
      {selectedGifs.size > 0 && (
        <div className="fixed bottom-6 right-6 z-40">
          <div className="flex flex-col items-end space-y-3">
            <div className="bg-card rounded-full shadow-lg border px-4 py-2">
              <span className="text-sm font-medium">
                {selectedGifs.size} selected
              </span>
            </div>
            <Button
              size="lg"
              onClick={handleBulkDownload}
              disabled={isDownloading}
              className="w-14 h-14 rounded-full shadow-lg hover:scale-105 transition-transform"
            >
              {isDownloading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <Download className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewGif && (
        <GifPreviewModal
          gif={previewGif}
          isOpen={!!previewGif}
          onClose={() => setPreviewGif(null)}
        />
      )}
    </div>
  );
}
