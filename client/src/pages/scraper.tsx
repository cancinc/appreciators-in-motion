import { useState } from "react";
import { Search, Download, AlertCircle, CheckCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "wouter";
import GifCard from "@/components/gif-card";
import GifPreviewModal from "@/components/gif-preview-modal";
import type { Gif } from "@shared/schema";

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

export default function Scraper() {
  const [fileNumber, setFileNumber] = useState<string>("");
  const [isSearching, setIsSearching] = useState(false);
  const [scrapedFile, setScrapedFile] = useState<ScrapedFile | null>(null);
  const [error, setError] = useState<string>("");
  const [previewGif, setPreviewGif] = useState<Gif | null>(null);

  const handleSearch = async () => {
    const num = parseInt(fileNumber);
    if (!num || num < 1 || num > 6666) {
      setError("Please enter a valid number between 1 and 6666");
      return;
    }

    setIsSearching(true);
    setError("");
    setScrapedFile(null);

    try {
      const response = await fetch('/api/scraper/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fileNumber: num }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to find your OG Appreciator this time.');
      }

      setScrapedFile(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isSearching) {
      handleSearch();
    }
  };

  // Convert found file to Gif format for the card component
  const createGifFromScraped = (scraped: ScrapedFile): Gif => ({
    id: scraped.fileNumber,
    filename: `${scraped.fileNumber}.gif`,
    originalName: `Appreciator #${scraped.fileNumber}`,
    fileSize: 0,
    mimeType: "image/gif",
    width: null,
    height: null,
    tokenId: scraped.fileNumber,
    staticFilename: scraped.pngData ? `${scraped.fileNumber}.png` : null,
    staticImagePath: scraped.staticImagePath || null,
    logoImagePath: scraped.logoPath || null,
    tags: ["scraped"],
    createdAt: new Date(),
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-4 mb-4">
            <Link href="/gallery">
              <Button variant="outline" size="sm">
                Gallery
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold"><span role="img" aria-label="Type A emoji">🅰️</span>ppreciate the Motion</h1>
          <p className="text-muted-foreground">
            Search and download individual GIFs from the Appreciators Chapter 1
          </p>
        </div>

        {/* Search Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search for GIF
            </CardTitle>
            <CardDescription>
              Enter a number between 1 and 6666 to search for a specific Appreciator
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Enter file number (1-6666)"
                value={fileNumber}
                onChange={(e) => setFileNumber(e.target.value)}
                onKeyPress={handleKeyPress}
                min="1"
                max="6666"
                disabled={isSearching}
              />
              <Button 
                onClick={handleSearch} 
                disabled={isSearching || !fileNumber}
                className="min-w-[100px]"
              >
                {isSearching ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Results Section */}
        {scrapedFile && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {scrapedFile.success ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    Search Results
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    Search Failed
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {scrapedFile.success ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Found Appreciator Ch. 01 #{scrapedFile.fileNumber}
                    {scrapedFile.pngData && " (with static PNG version)"}
                  </p>
                  
                  {/* Display the scraped GIF with toggle functionality */}
                  <div className="flex justify-center w-full">
                    <div className="w-full max-w-[800px] mx-auto">
                      <GifCard
                        gif={createGifFromScraped(scrapedFile)}
                        isSelected={false}
                        onToggleSelection={() => {}}
                        onPreview={() => setPreviewGif(createGifFromScraped(scrapedFile))}
                        showStatic={false}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {scrapedFile.error || "Failed to find or download the requested GIF"}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Use</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              • Enter a number between 1 and 6666 to search for a specific character
            </p>
            <p className="text-sm text-muted-foreground">
              • The script will download both the GIF and PNG (if available)
            </p>
            <p className="text-sm text-muted-foreground">
              • Use the bouncing <span role="img" aria-label="Type A emoji">🅰️</span> logo to toggle between GIF and static versions
            </p>
            <p className="text-sm text-muted-foreground">
              • Each search downloads one file at a time (no looping)
            </p>
          </CardContent>
        </Card>

        {/* Preview Modal */}
        {previewGif && (
          <GifPreviewModal
            gif={previewGif}
            isOpen={!!previewGif}
            onClose={() => setPreviewGif(null)}
          />
        )}
      </div>
    </div>
  );
}