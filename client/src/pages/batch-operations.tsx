import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Gif } from "@shared/schema";
import Header from "@/components/header";
import GifCard from "@/components/gif-card";
import GifPreviewModal from "@/components/gif-preview-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Loader2, Package } from "lucide-react";
import { downloadBulkGifs } from "@/lib/download-utils";
import { useToast } from "@/hooks/use-toast";

export default function BatchOperations() {
  const [previewGif, setPreviewGif] = useState<Gif | null>(null);
  const [downloadingGroups, setDownloadingGroups] = useState<Set<number>>(new Set());
  const { toast } = useToast();

  const { data: gifs = [], isLoading, error } = useQuery<Gif[]>({
    queryKey: ['/api/gifs'],
    queryFn: async () => {
      const response = await fetch('/api/gifs');
      if (!response.ok) {
        throw new Error('Failed to fetch GIFs');
      }
      return response.json();
    },
  });

  // Group GIFs into batches of 10
  const gifGroups = [];
  for (let i = 0; i < gifs.length; i += 10) {
    gifGroups.push({
      id: i / 10,
      gifs: gifs.slice(i, i + 10),
      startIndex: i + 1,
      endIndex: Math.min(i + 10, gifs.length)
    });
  }

  const handleGroupDownload = async (groupId: number, groupGifs: Gif[]) => {
    setDownloadingGroups(prev => new Set(prev).add(groupId));
    
    try {
      await downloadBulkGifs(groupGifs.map(g => g.id));
      toast({
        title: "Download started",
        description: `Downloading group ${groupId + 1} (${groupGifs.length} GIFs) as a ZIP file.`,
      });
    } catch (error) {
      console.error('Group download error:', error);
      toast({
        title: "Download failed",
        description: "There was an error creating the download. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDownloadingGroups(prev => {
        const newSet = new Set(prev);
        newSet.delete(groupId);
        return newSet;
      });
    }
  };

  const handleDownloadAll = async () => {
    if (gifs.length === 0) {
      toast({
        title: "No GIFs available",
        description: "There are no GIFs to download.",
        variant: "destructive",
      });
      return;
    }

    setDownloadingGroups(prev => new Set(prev).add(-1)); // Use -1 for "all" indicator
    
    try {
      await downloadBulkGifs(gifs.map(g => g.id));
      toast({
        title: "Download started",
        description: `Downloading all ${gifs.length} GIFs as a ZIP file.`,
      });
    } catch (error) {
      console.error('Download all error:', error);
      toast({
        title: "Download failed",
        description: "There was an error creating the download. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDownloadingGroups(prev => {
        const newSet = new Set(prev);
        newSet.delete(-1);
        return newSet;
      });
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-2">Failed to load GIFs</h2>
          <p className="text-muted-foreground">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        searchQuery=""
        onSearchChange={() => {}}
        selectedCount={0}
        showStatic={false}
        onToggleStatic={() => {}}
      />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Batch Operations</h1>
            <p className="text-muted-foreground">
              Download GIFs in groups of 10 or download everything at once
            </p>
          </div>
          
          <div className="flex gap-3">
            <Button 
              onClick={handleDownloadAll}
              disabled={downloadingGroups.has(-1) || gifs.length === 0}
              className="flex items-center gap-2"
            >
              {downloadingGroups.has(-1) ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Download All ({gifs.length})
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-32 bg-muted rounded mb-4"></div>
                  <div className="h-10 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : gifGroups.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-bold mb-2">No GIFs available</h2>
            <p className="text-muted-foreground">Upload some GIFs to see them here.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {gifGroups.map((group) => (
              <Card key={group.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5" />
                        Group {group.id + 1}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        GIFs {group.startIndex}-{group.endIndex} ({group.gifs.length} files)
                      </p>
                    </div>
                    <Button 
                      onClick={() => handleGroupDownload(group.id, group.gifs)}
                      disabled={downloadingGroups.has(group.id)}
                      className="flex items-center gap-2"
                    >
                      {downloadingGroups.has(group.id) ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      Download Group
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {group.gifs.map((gif) => (
                      <div key={gif.id} className="aspect-square">
                        <GifCard
                          gif={gif}
                          isSelected={false}
                          onToggleSelection={() => {}}
                          onPreview={() => setPreviewGif(gif)}
                          showStatic={false}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {previewGif && (
        <GifPreviewModal
          gif={previewGif}
          isOpen={true}
          onClose={() => setPreviewGif(null)}
        />
      )}
    </div>
  );
}