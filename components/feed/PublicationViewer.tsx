"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useFeedStore } from "@/store/feed-store";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { ZoomIn, ZoomOut, Download, Moon, Sun } from "lucide-react";

const Document = dynamic(() => import("react-pdf").then(m => m.Document), { ssr: false });
const Page = dynamic(() => import("react-pdf").then(m => m.Page), { ssr: false });

const INITIAL_PAGES = 3;
const PAGE_BATCH = 3;

export function PublicationViewer() {
  const { viewingPost, closePostViewer } = useFeedStore();

  const [numPages, setNumPages] = useState<number | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [pdfReady, setPdfReady] = useState(false);
  const [isReadingMode, setIsReadingMode] = useState(false);

  const [scale, setScale] = useState(1.0);
  const minScale = 0.5;
  const maxScale = 2.0;
  const step = 0.2;

  const [pagesToRender, setPagesToRender] = useState(INITIAL_PAGES);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsClient(true);
    (async () => {
      const m = await import("react-pdf");
      try {
        m.pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();
      } catch {
        m.pdfjs.GlobalWorkerOptions.workerSrc =
          `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${m.pdfjs.version}/pdf.worker.min.js`;
      }
      setPdfReady(true);
    })();
  }, []);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPagesToRender(Math.min(INITIAL_PAGES, numPages));
  };

  const handleClose = () => {
    setNumPages(null);
    setScale(1.0);
    setPagesToRender(INITIAL_PAGES);
    setIsReadingMode(false);
    closePostViewer();
  };

  const pdfUrl = viewingPost?.attachments?.find(file => file.name.toLowerCase().endsWith(".pdf"))?.url;

  const file = useMemo(() => (pdfUrl ? { url: pdfUrl } : null), [pdfUrl]);
  const docOptions = useMemo(() => ({ isEvalSupported: false, disableFontFace: true }), []);

  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !numPages) return;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 600;
    if (nearBottom && pagesToRender < numPages) {
      setPagesToRender(p => Math.min(numPages, p + PAGE_BATCH));
    }
  }, [numPages, pagesToRender]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  const zoomOut = () => setScale(s => Math.max(minScale, +(s - step).toFixed(2)));
  const zoomIn  = () => setScale(s => Math.min(maxScale, +(s + step).toFixed(2)));

  const canRender = isClient && pdfReady && !!file;

  return (
    <Sheet open={!!viewingPost} onOpenChange={handleClose}>
      <SheetContent className="w-full sm:max-w-4xl flex flex-col p-0">
        <SheetHeader className="p-6 border-b">
          <SheetTitle className="truncate">
            {viewingPost?.publicationTitle || viewingPost?.attachments?.[0]?.name}
          </SheetTitle>
          <SheetDescription>by {viewingPost?.author.name}</SheetDescription>
        </SheetHeader>

        <div ref={scrollRef} className={`flex-1 overflow-y-auto flex justify-center py-4 bg-muted/40 ${isReadingMode ? "invert" : ""}`}>
          {canRender ? (
            <Document
              file={file}
              options={docOptions}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={(e) => console.error("PDF load error:", e)}
              loading={<Skeleton className="h-[11in] w-[8.5in] max-w-full" />}
            >
              {Array.from({ length: Math.min(pagesToRender, numPages ?? 0) }, (_, index) => (
                <Page
                  key={`page_${index + 1}`}
                  pageNumber={index + 1}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  className="mb-4 shadow-lg"
                  scale={scale}
                />
              ))}
              {numPages && pagesToRender < numPages && (
                <div className="py-6"><Skeleton className="h-8 w-24 mx-auto" /></div>
              )}
            </Document>
          ) : (
            <Skeleton className="h-[11in] w-[8.5in] max-w-full mx-auto" />
          )}
        </div>

        {numPages && (
          <SheetFooter className="flex-row items-center justify-center gap-4 p-3 border-t bg-background">
            {pdfUrl && (
              <a href={pdfUrl} download target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="icon" aria-label="Download PDF">
                  <Download className="h-4 w-4" />
                </Button>
              </a>
            )}
            <Separator orientation="vertical" className="h-6" />
            <Button variant="outline" size="icon" onClick={zoomOut} aria-label="Zoom out">
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm font-semibold tabular-nums w-12 text-center select-none">
              {(scale * 100).toFixed(0)}%
            </span>
            <Button variant="outline" size="icon" onClick={zoomIn} aria-label="Zoom in">
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <Button
              variant={isReadingMode ? "secondary" : "outline"}
              size="icon"
              onClick={() => setIsReadingMode(prev => !prev)}
              aria-label="Toggle Reading Mode"
            >
              {isReadingMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <p className="text-sm text-muted-foreground select-none ml-2">
              {numPages} pages
            </p>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
