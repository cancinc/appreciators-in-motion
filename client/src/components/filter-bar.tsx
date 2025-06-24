import { Grid3X3, List, LayoutGrid, CheckSquare, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FilterBarProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  resultsCount: number;
  selectedCount: number;
  onSelectAll: () => void;
  onBulkDownload: () => void;
  isDownloading: boolean;
}

export default function FilterBar({
  selectedCategory,
  onCategoryChange,
  resultsCount,
  selectedCount,
  onSelectAll,
  onBulkDownload,
  isDownloading
}: FilterBarProps) {
  return (
    <div className="bg-card border-b py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Filter Options */}
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-foreground">Filters:</span>
            
            {/* Category Filter */}
            <Select value={selectedCategory} onValueChange={onCategoryChange}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="characters">Characters</SelectItem>
                <SelectItem value="reactions">Reactions</SelectItem>
                <SelectItem value="abstract">Abstract</SelectItem>
                <SelectItem value="nature">Nature</SelectItem>
                <SelectItem value="uncategorized">Uncategorized</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* View Options and Bulk Actions */}
          <div className="flex items-center space-x-4">
            {/* Results Count */}
            <span className="text-sm text-muted-foreground">
              {resultsCount} GIFs found
            </span>
            
            {/* Grid Size Toggle */}
            <div className="flex items-center border rounded-lg">
              <Button 
                variant="ghost" 
                size="sm" 
                className="rounded-r-none border-r"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="rounded-none border-r"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            {/* Bulk Actions */}
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={onSelectAll}
              >
                <CheckSquare className="h-4 w-4 mr-2" />
                Select All
              </Button>
              
              <Button 
                size="sm"
                onClick={onBulkDownload}
                disabled={selectedCount === 0 || isDownloading}
              >
                {isDownloading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                Download Selected
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
