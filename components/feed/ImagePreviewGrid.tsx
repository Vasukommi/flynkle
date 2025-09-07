"use client";

import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

type Props = {
  previews: string[];
  onRemove: (index: number) => void;
};

export function ImagePreviewGrid({ previews, onRemove }: Props) {
  if (!previews.length) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {previews.map((preview, index) => (
        <div key={index} className="relative">
          <img
            src={preview}
            alt={`Preview ${index + 1}`}
            className="rounded-lg object-cover aspect-square"
          />
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-1 right-1 h-6 w-6 rounded-full"
            onClick={() => onRemove(index)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}

