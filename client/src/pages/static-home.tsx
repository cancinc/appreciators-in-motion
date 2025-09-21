import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Gallery, Info, Github } from "lucide-react";
import { Link } from "wouter";

export default function StaticHome() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">
                <span role="img" aria-label="Type A emoji">🅰️</span>ppreciator Gallery
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" asChild>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4 mr-2" />
                  View on GitHub
                </a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="text-center space-y-4">
            <div className="text-6xl mb-4">🎨</div>
            <h1 className="text-4xl font-bold mb-4">Welcome to the GIF Gallery</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A curated collection of 60 animated GIFs from the Appreciators Chapter 1 series, 
              now available as a static website hosted on GitHub Pages.
            </p>
          </div>

          {/* Static Deployment Notice */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Static Deployment:</strong> This is a GitHub Pages version of the original full-stack app. 
              Some features like IPFS scraping and batch operations are not available in this static version, 
              but you can browse and download individual GIFs from the gallery.
            </AlertDescription>
          </Alert>

          {/* Gallery Access */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Gallery className="h-5 w-5" />
                Browse the Gallery
              </CardTitle>
              <CardDescription>
                Explore 60 animated GIFs with toggle functionality between GIF and static PNG versions
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/gallery">
                <Button size="lg" className="w-full max-w-xs">
                  <Gallery className="h-4 w-4 mr-2" />
                  View Gallery
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Features */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>🎬 Animated GIFs</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  High-quality animated GIFs from the Appreciators Chapter 1 collection.
                  Each GIF showcases unique character animations and effects.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>🖼️ Static Versions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Toggle between animated and static PNG versions using the bouncing 
                  <span role="img" aria-label="Type A emoji"> 🅰️</span> button on each image.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>🔍 Search & Filter</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Search through the collection by name, filename, or tags to find 
                  specific Appreciators quickly.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>📥 Download</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Select multiple GIFs and download them individually. 
                  Bulk ZIP downloads are not available in this static version.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* How to Use */}
          <Card>
            <CardHeader>
              <CardTitle>How to Use</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">
                • Click "View Gallery" to browse the collection
              </p>
              <p className="text-sm text-muted-foreground">
                • Use the search bar to filter by name or tags
              </p>
              <p className="text-sm text-muted-foreground">
                • Click the bouncing <span role="img" aria-label="Type A emoji">🅰️</span> logo to toggle between GIF and PNG versions
              </p>
              <p className="text-sm text-muted-foreground">
                • Select multiple images and use the download button for individual downloads
              </p>
              <p className="text-sm text-muted-foreground">
                • Click "Large Preview" to view images in full size
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}