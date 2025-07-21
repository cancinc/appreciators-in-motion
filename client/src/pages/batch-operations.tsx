import { useState } from "react";
import type { Gif } from "@shared/schema";
import Header from "@/components/header";
import GifCard from "@/components/gif-card";
import GifPreviewModal from "@/components/gif-preview-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Download, Loader2, Package, Search, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ScrapedFile {
  fileNumber: number;
  gifData?: boolean;
  pngData?: boolean;
  logoData?: boolean;
  gifPath?: string;
  pngPath?: string;
  logoPath?: string;
  staticImagePath?: string;
  success: boolean;
  error?: string;
}

export default function BatchOperations() {
  const [previewGif, setPreviewGif] = useState<Gif | null>(null);
  const [downloadingGroups, setDownloadingGroups] = useState<Set<number>>(new Set());
  const [rangeStart, setRangeStart] = useState<string>("1");
  const [rangeEnd, setRangeEnd] = useState<string>("10");
  const [isSearching, setIsSearching] = useState(false);
  const [scrapedFiles, setScrapedFiles] = useState<ScrapedFile[]>([]);
  const [searchError, setSearchError] = useState<string>("");
  const { toast } = useToast();

  const createGifFromScraped = (scraped: ScrapedFile): Gif => ({
    id: scraped.fileNumber,
    filename: `${scraped.fileNumber}.gif`,
    originalName: `Appreciator Ch. 01 #${scraped.fileNumber}`,
    fileSize: 0, // We don't have file size info from scraper
    mimeType: "image/gif",
    width: null,
    height: null,
    tokenId: scraped.fileNumber,
    staticFilename: scraped.pngData ? `${scraped.fileNumber}.png` : null,
    staticImagePath: scraped.staticImagePath || null,
    logoImagePath: scraped.logoPath || null,
    tags: [],
    createdAt: new Date(),
  });

  // Group scraped files into batches of 10
  const gifGroups = [];
  const successfulFiles = scrapedFiles.filter(f => f.success && f.gifData);
  for (let i = 0; i < successfulFiles.length; i += 10) {
    const groupFiles = successfulFiles.slice(i, i + 10);
    gifGroups.push({
      id: i / 10,
      files: groupFiles,
      gifs: groupFiles.map(createGifFromScraped),
      startIndex: i + 1,
      endIndex: Math.min(i + 10, successfulFiles.length)
    });
  }

  const handleRangeSearch = async () => {
    const start = parseInt(rangeStart);
    const end = parseInt(rangeEnd);
    
    if (!start || !end || start < 1 || end > 6666 || start > end) {
      setSearchError("Please enter a valid range between 1-6666 where start ≤ end");
      return;
    }

    if (end - start > 99) {
      setSearchError("Please limit your search to 100 files at once");
      return;
    }

    setIsSearching(true);
    setSearchError("");
    setScrapedFiles([]);

    const fileNumbers = [];
    for (let i = start; i <= end; i++) {
      fileNumbers.push(i);
    }

    const results: ScrapedFile[] = [];
    let completed = 0;

    // Search files in parallel, but limit concurrency
    const batchSize = 5;
    for (let i = 0; i < fileNumbers.length; i += batchSize) {
      const batch = fileNumbers.slice(i, i + batchSize);
      const promises = batch.map(async (fileNumber) => {
        try {
          const response = await fetch('/api/scraper/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fileNumber }),
          });
          const result = await response.json();
          return { ...result, fileNumber };
        } catch (error) {
          return {
            fileNumber,
            success: false,
            error: 'Search failed'
          };
        }
      });

      const batchResults = await Promise.all(promises);
      results.push(...batchResults);
      completed += batchResults.length;
      
      // Update progress
      setScrapedFiles([...results]);
      
      toast({
        title: "Search Progress",
        description: `Found ${completed} of ${fileNumbers.length} files`,
      });
    }

    setIsSearching(false);
    
    const successCount = results.filter(r => r.success && r.gifData).length;
    toast({
      title: "Search Complete",
      description: `Found ${successCount} available GIFs out of ${fileNumbers.length} searched`,
    });
  };

  const handleGroupDownload = async (groupId: number, groupFiles: ScrapedFile[]) => {
    setDownloadingGroups(prev => new Set(prev).add(groupId));
    
    try {
      // Create a ZIP download for scraped files
      const fileNumbers = groupFiles.map(f => f.fileNumber);
      const response = await fetch('/api/scraper/download-bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileNumbers }),
      });

      if (!response.ok) {
        throw new Error('Failed to create bulk download');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `appreciators-${fileNumbers[0]}-${fileNumbers[fileNumbers.length - 1]}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download started",
        description: `Downloading group ${groupId + 1} (${groupFiles.length} GIFs) as a ZIP file.`,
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
    const successfulFiles = scrapedFiles.filter(f => f.success && f.gifData);
    
    if (successfulFiles.length === 0) {
      toast({
        title: "No GIFs available",
        description: "Search for GIFs first to download them.",
        variant: "destructive",
      });
      return;
    }

    setDownloadingGroups(prev => new Set(prev).add(-1));
    
    try {
      const fileNumbers = successfulFiles.map(f => f.fileNumber);
      const response = await fetch('/api/scraper/download-bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileNumbers }),
      });

      if (!response.ok) {
        throw new Error('Failed to create bulk download');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `appreciators-${rangeStart}-${rangeEnd}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download started",
        description: `Downloading all ${successfulFiles.length} GIFs as a ZIP file.`,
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
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Batch Ch. 1 Appreciator Downloads</h1>
            <p className="text-muted-foreground">
              Search for a range of Appreciators and download them in organized groups
            </p>
          </div>

          {/* Search Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Search Range
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium">From:</label>
                  <Input
                    type="number"
                    min="1"
                    max="6666"
                    value={rangeStart}
                    onChange={(e) => setRangeStart(e.target.value)}
                    className="w-20"
                    placeholder="1"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium">To:</label>
                  <Input
                    type="number"
                    min="1"
                    max="6666"
                    value={rangeEnd}
                    onChange={(e) => setRangeEnd(e.target.value)}
                    className="w-20"
                    placeholder="10"
                  />
                </div>
                <Button 
                  onClick={handleRangeSearch}
                  disabled={isSearching}
                  className="flex items-center gap-2"
                >
                  {isSearching ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  Search Appreciators
                </Button>
                {scrapedFiles.length > 0 && (
                  <Button 
                    onClick={handleDownloadAll}
                    disabled={downloadingGroups.has(-1)}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    {downloadingGroups.has(-1) ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Download All ({scrapedFiles.filter(f => f.success && f.gifData).length})
                  </Button>
                )}
              </div>
              {searchError && (
                <div className="mt-2 text-sm text-red-500">{searchError}</div>
              )}
            </CardContent>
          </Card>
        </div>

        {isSearching ? (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Searching IPFS...</h2>
            <p className="text-muted-foreground">Finding your Appreciators</p>
          </div>
        ) : gifGroups.length === 0 && scrapedFiles.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold mb-2">Ready to Search</h2>
            <p className="text-muted-foreground">Enter a range above to find your Ch. 1 Appreciators</p>
          </div>
        ) : scrapedFiles.length > 0 && gifGroups.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">😔</div>
            <h2 className="text-2xl font-bold mb-2">No GIFs Found</h2>
            <p className="text-muted-foreground">
              Found {scrapedFiles.length} files but none contained GIF data. Try a different range.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Search Results Summary */}
            {scrapedFiles.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="font-medium">
                          {scrapedFiles.filter(f => f.success && f.gifData).length} GIFs found
                        </span>
                      </div>
                      {scrapedFiles.filter(f => !f.success || !f.gifData).length > 0 && (
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-5 w-5 text-yellow-500" />
                          <span className="text-muted-foreground">
                            {scrapedFiles.filter(f => !f.success || !f.gifData).length} not available
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Download Groups */}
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
                        Appreciators #{group.files[0]?.fileNumber}-#{group.files[group.files.length - 1]?.fileNumber} ({group.files.length} files)
                      </p>
                    </div>
                    <Button 
                      onClick={() => handleGroupDownload(group.id, group.files)}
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