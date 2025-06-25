import { Search, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Logo from "@/assets/logo.png";  // Import the logo image

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCount: number;
}

export default function Header({ searchQuery, onSearchChange, selectedCount, showStatic, onToggleStatic }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-card border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <img src={Logo} alt="Logo" className="w-10 h-10" />  {/* Use the imported logo image */}
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Appreci<span role="img" aria-label="Type A emoji">🅰️</span>tors on the <span className="text-red-600">move</span>
              </h1>
              <p className="text-sm text-muted-foreground">take yours home</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-muted-foreground" />
              </div>
              <Input
                type="text"
                placeholder="Search GIFs..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            {/* Selected Counter */}
            {selectedCount > 0 && (
              <Badge variant="secondary">
                {selectedCount} selected
              </Badge>
            )}

            {/* Upload Button */}
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}