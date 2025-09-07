"use client";

import { Button } from "@/components/ui/button";
import { FileText, X } from "lucide-react";

type Props = {
  files: File[];
  onRemove: (index: number) => void;
};

export function AttachmentList({ files, onRemove }: Props) {
  if (!files.length) return null;

  return (
    <div className="flex flex-col gap-2 mt-4">
      {files.map((file, index) => (
        <div
          key={index}
          className="flex items-center justify-between p-2 bg-muted rounded-lg text-sm"
        >
          <div className="flex items-center gap-2 truncate">
            <FileText className="h-4 w-4 shrink-0" />
            <span className="truncate">{file.name}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => onRemove(index)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}

