import { useState, useCallback } from "react";
import type { Gif } from "@shared/schema";

export function useGifSelection() {
  const [selectedGifs, setSelectedGifs] = useState<Set<number>>(new Set());

  const toggleGifSelection = useCallback((gifId: number) => {
    setSelectedGifs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(gifId)) {
        newSet.delete(gifId);
      } else {
        newSet.add(gifId);
      }
      return newSet;
    });
  }, []);

  const selectAllGifs = useCallback((gifs: Gif[]) => {
    setSelectedGifs(new Set(gifs.map(gif => gif.id)));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedGifs(new Set());
  }, []);

  const isSelected = useCallback((gifId: number) => {
    return selectedGifs.has(gifId);
  }, [selectedGifs]);

  return {
    selectedGifs,
    toggleGifSelection,
    selectAllGifs,
    clearSelection,
    isSelected,
  };
}
