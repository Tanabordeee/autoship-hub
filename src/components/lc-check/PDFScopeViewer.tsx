import React, { useState, useRef, useEffect } from "react";
import {
  Loader2,
  ZoomIn,
  ZoomOut,
  AlertCircle,
  Search,
  ChevronUp,
  ChevronDown,
  X,
} from "lucide-react";
import { OCRPage, OCRBox } from "@/types";
import Fuse from "fuse.js";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
interface PDFScopeViewerProps {
  pdfFile?: File | null;
  pdfUrl?: string | null;
  scale: number;
  onScaleChange: (scale: number) => void;
  ocrData?: OCRPage[] | null;
  externalSearch?: string;
}

declare global {
  interface Window {
    pdfjsLib: any;
  }
}

const PDF_JS_VERSION = "3.11.174";
const PDF_JS_URL = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDF_JS_VERSION}/pdf.min.js`;
const PDF_WORKER_URL = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDF_JS_VERSION}/pdf.worker.min.js`;

// Strong text normalization for OCR matching
const normalize = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[\r\n]+/g, " ") // แทน newline ด้วย space
    .replace(/[^a-z0-9]/g, " ") // keep a-z0-9
    .replace(/\s+/g, " ") // collapse multiple spaces
    .trim();
};
const union_bboxes = (boxes: OCRBox[]): OCRBox | null => {
  if (boxes.length === 0) return null;
  let minX = boxes[0].x;
  let minY = boxes[0].y;
  let maxX = boxes[0].x + boxes[0].width;
  let maxY = boxes[0].y + boxes[0].height;

  for (const box of boxes) {
    minX = Math.min(minX, box.x);
    minY = Math.min(minY, box.y);
    maxX = Math.max(maxX, box.x + box.width);
    maxY = Math.max(maxY, box.y + box.height);
  }

  return {
    text: "",
    score: 1,
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
};

export default function PDFScopeViewer({
  pdfFile,
  pdfUrl,
  scale,
  onScaleChange,
  ocrData,
  externalSearch = "",
}: PDFScopeViewerProps) {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState(0);
  const [isLibLoaded, setIsLibLoaded] = useState(false);
  const [status, setStatus] = useState<string>("Initializing...");
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isImage, setIsImage] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [matches, setMatches] = useState<
    { pageIndex: number; boxes: OCRBox[]; mergedBox: OCRBox }[]
  >([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(-1);
  const [combinedSearch, setCombinedSearch] = useState("");
  useEffect(() => {
    setSearchQuery(externalSearch || "");
    setCombinedSearch(externalSearch || "");
  }, [externalSearch]);
  // ===== Edit State =====
  interface EditAnnotation {
    pageIndex: number;
    strikeBox: OCRBox | null; // Box to strike through (original word)
    textPos: { x: number; y: number }; // Position to place new text
    newText: string;
  }

  const [edits, setEdits] = useState<EditAnnotation[]>([]);
  const [editingMatch, setEditingMatch] = useState<any>(null);
  const [tempEditText, setTempEditText] = useState("");
  // ===== Placement Mode =====
  interface PlacementMode {
    pageIndex: number;
    newText: string;
    strikeBox: OCRBox | null; // From the original match
  }

  const [placementMode, setPlacementMode] = useState<PlacementMode | null>(null);
  const [ghostPos, setGhostPos] = useState<{ x: number; y: number } | null>(null);
  // เลื่อนไปที่ match แรกเมื่อมี external search และ matches อัปเดตแล้ว
  useEffect(() => {
    if (externalSearch && matches.length > 0) {
      setCurrentMatchIndex(0);
      scrollToMatch(0);
    }
  }, [externalSearch, matches]);
  // 1. Load PDF.js Script or Detect Image
  useEffect(() => {
    // Reset state on new file/url
    setIsImage(false);
    setImageUrl(null);
    setError(null);
    setPdfDoc(null);
    setNumPages(0);
    setStatus("Initializing...");
    setMatches([]);
    setCurrentMatchIndex(-1);

    if (
      pdfFile?.type.startsWith("image/") ||
      (typeof pdfUrl === "string" &&
        pdfUrl.match(/\.(jpeg|jpg|gif|png)$/i) != null)
    ) {
      setIsImage(true);
      if (pdfFile) {
        const url = URL.createObjectURL(pdfFile);
        setImageUrl(url);
        return () => URL.revokeObjectURL(url);
      } else {
        setImageUrl(pdfUrl || null);
      }
      setStatus("Ready");
      return;
    }

    if (window.pdfjsLib) {
      setIsLibLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = PDF_JS_URL;
    script.async = true;
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
      setIsLibLoaded(true);
    };
    script.onerror = () => setError("Failed to load PDF engine");
    document.body.appendChild(script);
  }, [pdfFile, pdfUrl]);

  // 2. Load PDF Document
  useEffect(() => {
    if (isImage) return;
    if (!isLibLoaded || (!pdfFile && !pdfUrl)) return;

    let isCancelled = false;
    const loadPdf = async () => {
      try {
        setStatus("Fetching PDF...");
        let data: Uint8Array;

        if (pdfFile) {
          data = new Uint8Array(await pdfFile.arrayBuffer());
        } else if (pdfUrl) {
          const response = await fetch(pdfUrl);
          if (!response.ok) throw new Error("Failed to fetch PDF from URL");
          data = new Uint8Array(await response.arrayBuffer());
        } else {
          return;
        }

        if (isCancelled) return;

        setStatus("Opening document...");
        const pdf = await window.pdfjsLib.getDocument({ data }).promise;
        if (isCancelled) return;

        setPdfDoc(pdf);
        setNumPages(pdf.numPages);
        setStatus("Ready");
      } catch (err: any) {
        console.error("PDF Loading Error:", err);
        if (!isCancelled)
          setError(err.message || "Could not load PDF document");
      }
    };

    loadPdf();
    return () => {
      isCancelled = true;
    };
  }, [isLibLoaded, pdfFile, pdfUrl, isImage]);
  useEffect(() => {
    if (!searchQuery || !ocrData || ocrData.length === 0) {
      setMatches([]);
      setCurrentMatchIndex(-1);
      return;
    }

    const normalizedQuery = normalize(searchQuery);
    if (!normalizedQuery) {
      setMatches([]);
      setCurrentMatchIndex(-1);
      return;
    }

    const foundMatches: {
      pageIndex: number;
      boxes: OCRBox[];
      mergedBox: OCRBox;
    }[] = [];

    // 🔥 1️⃣ Build full document text
    let fullDocText = "";

    const globalCharMap: {
      pageIndex: number;
      box: OCRBox;
      start: number;
      end: number;
    }[] = [];

    ocrData.forEach((page, pageIdx) => {
      const sortedBoxes = [...page.boxes].sort((a, b) => {
        if (Math.abs(a.y - b.y) < 0.005) {
          return a.x - b.x;
        }
        return a.y - b.y;
      });

      sortedBoxes.forEach((box) => {
        const text = normalize(box.text);
        if (!text) return;

        const start = fullDocText.length;
        fullDocText += text + " ";
        const end = fullDocText.length;

        globalCharMap.push({
          pageIndex: pageIdx,
          box,
          start,
          end,
        });
      });

      fullDocText += " "; // separate pages
    });

    // 🔥 2️⃣ Search entire document
    let index = 0;

    while ((index = fullDocText.indexOf(normalizedQuery, index)) !== -1) {
      const matchStart = index;
      const matchEnd = index + normalizedQuery.length;

      const matched = globalCharMap.filter(
        (m) => m.end > matchStart && m.start < matchEnd,
      );

      if (matched.length > 0) {
        const pageGroups: Record<number, OCRBox[]> = {};

        matched.forEach((m) => {
          if (!pageGroups[m.pageIndex]) {
            pageGroups[m.pageIndex] = [];
          }
          pageGroups[m.pageIndex].push(m.box);
        });

        Object.entries(pageGroups).forEach(([pageIdxStr, boxes]) => {
          const pageIdx = Number(pageIdxStr);
          const merged = union_bboxes(boxes);

          if (merged) {
            foundMatches.push({
              pageIndex: pageIdx,
              boxes,
              mergedBox: merged,
            });
          }
        });
      }

      index += 1;
    }

    setMatches(foundMatches);
    setCurrentMatchIndex(foundMatches.length > 0 ? 0 : -1);
  }, [searchQuery, ocrData]);
  const scrollToMatch = (index: number) => {
    const match = matches[index];
    if (!match || !containerRef.current || match.boxes.length === 0) return;

    // Determine optimal zoom level based on bounding box position
    const isNearLeftEdge = match.mergedBox.x < 0.2;
    const isNearRightEdge = match.mergedBox.x > 0.8;
    const isNearEdge = isNearLeftEdge || isNearRightEdge;

    const boxWidth = match.mergedBox.width;
    const boxHeight = match.mergedBox.height;
    // Decrease coverage ratio slightly to see more context
    const desiredViewportCoverage = 0.35;

    let targetZoom = scale;

    // Calculate recommended zooms based on dimensions
    if (boxWidth > 0 && boxHeight > 0) {
      const zoomFromWidth = desiredViewportCoverage / boxWidth;
      const zoomFromHeight = desiredViewportCoverage / boxHeight;
      targetZoom = Math.min(zoomFromWidth, zoomFromHeight);
    }

    // Clamp zoom (e.g. min 1.5x, max 2.5x)
    // If near edge, zoom out slightly more (e.g. max 2.0x instead of 2.5x) to guarantee padding is visible
    const maxZoom = isNearEdge ? 1.5 : 2.0;
    targetZoom = Math.min(Math.max(targetZoom, 1.5), maxZoom);

    const performScroll = () => {
      const pageElement = containerRef.current?.querySelector(
        `[data-page-index="${match.pageIndex}"]`,
      ) as HTMLElement;
      if (!pageElement || !containerRef.current) return;

      const container = containerRef.current;

      // Get the page dimensions after zoom
      const pageRect = pageElement.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      // Calculate the bounding box position within the page
      // mergedBox coordinates are normalized (0-1), so multiply by page dimensions
      const boxCenterX =
        match.mergedBox.x * pageRect.width +
        (match.mergedBox.width * pageRect.width) / 2;
      const boxCenterY =
        match.mergedBox.y * pageRect.height +
        (match.mergedBox.height * pageRect.height) / 2;

      // Calculate the absolute position of the box center relative to the container's current scroll position
      const absoluteBoxCenterX =
        pageRect.left - containerRect.left + container.scrollLeft + boxCenterX;
      const absoluteBoxCenterY =
        pageRect.top - containerRect.top + container.scrollTop + boxCenterY;

      // Calculate the scroll position to center the box in the viewport
      let targetScrollLeft = absoluteBoxCenterX - containerRect.width / 2;
      let targetScrollTop = absoluteBoxCenterY - containerRect.height / 2;

      // Give extra padding on the left if the item is close to the left edge
      // to make sure it's fully visible and not touching the screen edge.
      if (isNearLeftEdge) {
        targetScrollLeft = absoluteBoxCenterX - containerRect.width * 0.7;
      } else if (isNearRightEdge) {
        targetScrollLeft = absoluteBoxCenterX - containerRect.width * 0.3;
      }

      // Clamp scroll positions to valid bounds
      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      const maxScrollTop = container.scrollHeight - container.clientHeight;

      targetScrollLeft = Math.max(0, Math.min(targetScrollLeft, maxScrollLeft));
      targetScrollTop = Math.max(0, Math.min(targetScrollTop, maxScrollTop));

      // Smooth scroll to the calculated position
      container.scrollTo({
        left: targetScrollLeft,
        top: targetScrollTop,
        behavior: "smooth",
      });
    };

    // Adjust zoom based on position
    if (scale !== targetZoom) {
      onScaleChange(targetZoom);
      // Wait longer for zoom to complete and layout to update
      setTimeout(performScroll, 250);
    } else {
      // No zoom change needed, scroll immediately
      setTimeout(performScroll, 50);
    }
  };

  const handleNextMatch = () => {
    if (matches.length === 0) return;
    const nextIndex = (currentMatchIndex + 1) % matches.length;
    setCurrentMatchIndex(nextIndex);
    scrollToMatch(nextIndex);
  };

  const handlePrevMatch = () => {
    if (matches.length === 0) return;
    const prevIndex = (currentMatchIndex - 1 + matches.length) % matches.length;
    setCurrentMatchIndex(prevIndex);
    scrollToMatch(prevIndex);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setCombinedSearch("");
  };
  const handleMatchClick = (match: any) => {
    setTempEditText("");
    setEditingMatch(match);
  };
  const handleSavePdf = async () => {
    if (!pdfFile) return;

    const existingPdfBytes = await pdfFile.arrayBuffer();
    const pdfDocLib = await PDFDocument.load(existingPdfBytes);
    const font = await pdfDocLib.embedFont(StandardFonts.Helvetica);

    edits.forEach((edit) => {
      const page = pdfDocLib.getPage(edit.pageIndex);
      const { width, height } = page.getSize();

      const fontSize = 12;
      const textWidth = font.widthOfTextAtSize(edit.newText, fontSize);

      // margin จากขอบขวา
      const rightMargin = 50;

      page.drawText(edit.newText, {
        x: edit.textPos.x * width,
        y: height - edit.textPos.y * height,
        size: 12,
        font,
        color: rgb(1, 0, 0),
      });

      // Strike-through (if it's a replacement)
      if (edit.strikeBox) {
        const s = edit.strikeBox;
        page.drawLine({
          start: {
            x: s.x * width,
            y: height - (s.y * height + (s.height * height) / 2),
          },
          end: {
            x: (s.x + s.width) * width,
            y: height - (s.y * height + (s.height * height) / 2),
          },
          thickness: 1.5,
          color: rgb(1, 0, 0),
        });
      }
    });

    const pdfBytes = await pdfDocLib.save();
    const blob = new Blob(
      [pdfBytes.buffer as ArrayBuffer],
      { type: "application/pdf" }
    );
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "edited.pdf";
    a.click();
  };
  if (error)
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-red-50 text-red-600 rounded-xl border border-dotted border-red-300">
        <AlertCircle size={32} className="mb-4 opacity-50" />
        <h3 className="font-bold mb-1">Could not load PDF</h3>
        <p className="text-xs text-red-500 opacity-80">{error}</p>
      </div>
    );

  if (isImage && imageUrl) {
    return (
      <div className="relative flex-1 overflow-hidden flex flex-col bg-slate-200/50 rounded-xl border border-border max-h-[80vh]">
        {/* Search Bar */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center bg-white/90 backdrop-blur-md px-3 py-2 rounded-2xl shadow-xl border border-slate-200 gap-2 w-[80%] max-w-sm">
          <Search size={16} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search in Image..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCombinedSearch(e.target.value);
            }}
            className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-slate-700"
          />
          {searchQuery && (
            <>
              <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">
                {matches.length > 0
                  ? `${currentMatchIndex + 1} / ${matches.length}`
                  : "0 results"}
              </span>
              <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                <button
                  onClick={handlePrevMatch}
                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-600"
                  disabled={matches.length === 0}
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  onClick={handleNextMatch}
                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-600"
                  disabled={matches.length === 0}
                >
                  <ChevronDown size={16} />
                </button>
                <button
                  onClick={clearSearch}
                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-600"
                >
                  <X size={16} />
                </button>
              </div>
            </>
          )}
        </div>

        <div
          className="flex-1 overflow-auto p-4 flex items-center justify-center cursor-grab active:cursor-grabbing"
          ref={containerRef}
        >
          <div
            className="relative shadow-lg rounded-lg bg-white"
            style={{
              transform: `scale(${scale})`,
              transition: "transform 0.1s ease-out",
              transformOrigin: "center top",
            }}
          >
            <img
              src={imageUrl}
              alt="Document Preview"
              className="max-w-full block"
              onLoad={(e) => {
                // Store natural dimensions if needed for precise highlighting, though percentages work well
              }}
            />

            {/* Highlights Overlay */}
            {matches.map((match, idx) => {
              const isCurrent = currentMatchIndex === idx;
              // Only show matches for page 0 since image is single page usually, or map accordingly if multi-page OCR standard used for images
              // Assuming image is treated as page 0
              if (match.pageIndex !== 0) return null;

              return (
                <React.Fragment key={idx}>
                  {match.boxes.map((box, bIdx) => (
                    <div
                      key={`${idx}-${bIdx}`}
                      className="absolute bg-yellow-400/30 mix-blend-multiply pointer-events-none"
                      style={{
                        left: `${box.x * 100}%`,
                        top: `${box.y * 100}%`,
                        width: `${box.width * 100}%`,
                        height: `${box.height * 100}%`,
                      }}
                    />
                  ))}
                  {isCurrent && (
                    <div
                      className="absolute border border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] z-10 pointer-events-none transition-all duration-300"
                      style={{
                        left: `${match.mergedBox.x * 100}%`,
                        top: `${match.mergedBox.y * 100}%`,
                        width: `${match.mergedBox.width * 100}%`,
                        height: `${match.mergedBox.height * 100}%`,
                        transform: "scale(1.05)", // Slightly larger
                      }}
                    />
                  )}
                </React.Fragment>
              );
            })}
            {/* Data attributes for scrolling */}
            <div
              className="absolute inset-0 pointer-events-none"
              data-page-index="0"
            ></div>
          </div>
        </div>

        <div className="absolute bottom-6 right-6 flex bg-white/90 backdrop-blur p-2 rounded-2xl shadow-xl border border-slate-200 z-10 transition-all hover:bg-white">
          <button
            onClick={() => onScaleChange(Math.max(0.1, scale - 0.2))}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"
            title="Zoom Out"
          >
            <ZoomOut size={18} />
          </button>
          <div className="px-2 flex items-center text-xs font-bold text-slate-500 min-w-[3rem] justify-center">
            {Math.round(scale * 100)}%
          </div>
          <button
            onClick={() => onScaleChange(Math.min(5, scale + 0.2))}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"
            title="Zoom In"
          >
            <ZoomIn size={18} />
          </button>
        </div>
      </div>
    );
  }
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPlacementMode(null);
        setGhostPos(null);
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);
  if (!isLibLoaded || (status !== "Ready" && status !== "Initializing...")) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50 text-slate-400 rounded-xl">
        <Loader2 className="animate-spin mb-4" size={28} />
        <p className="text-[10px] font-black uppercase tracking-[0.2em]">
          {status}
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex-1 overflow-hidden flex flex-col bg-slate-200/50 rounded-xl border border-border max-h-[80vh]">
      {/* Search Bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center bg-white/90 backdrop-blur-md px-3 py-2 rounded-2xl shadow-xl border border-slate-200 gap-2 w-[80%] max-w-sm">
        <Search size={16} className="text-slate-400" />
        <input
          type="text"
          placeholder="Search in PDF..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCombinedSearch(e.target.value);
          }}
        />
        {searchQuery && (
          <>
            <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">
              {matches.length > 0
                ? `${currentMatchIndex + 1} / ${matches.length}`
                : "0 results"}
            </span>
            <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
              <button
                onClick={handlePrevMatch}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-600"
                disabled={matches.length === 0}
              >
                <ChevronUp size={16} />
              </button>
              <button
                onClick={handleNextMatch}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-600"
                disabled={matches.length === 0}
              >
                <ChevronDown size={16} />
              </button>
              <button
                onClick={clearSearch}
                className="p-1 hover:bg-slate-100 rounded-lg text-slate-600"
              >
                <X size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      <div
        className="flex-1 overflow-auto p-4 scroll-smooth"
        ref={containerRef}
      >
        <div
          className="flex flex-col items-center gap-8 mx-auto"
          style={{ width: "max-content", minWidth: "100%" }}
        >
          {pdfDoc &&
            Array.from({ length: numPages }, (_, i) => (
              <PdfPage
                key={i + 1}
                pageNumber={i + 1}
                pageIndex={i}
                pdfDoc={pdfDoc}
                scale={scale}
                matches={matches.filter((m) => m.pageIndex === i)}
                currentMatch={
                  currentMatchIndex >= 0 &&
                    matches[currentMatchIndex].pageIndex === i
                    ? matches[currentMatchIndex]
                    : null
                }
                edits={edits}
                onMatchClick={handleMatchClick}
                placementMode={placementMode}
                setPlacementMode={setPlacementMode}
                ghostPos={ghostPos}
                setGhostPos={setGhostPos}
                setEdits={setEdits}
              />
            ))}
        </div>
      </div>

      <div className="absolute bottom-6 right-6 flex bg-white/90 backdrop-blur p-2 rounded-2xl shadow-xl border border-slate-200 z-10 transition-all hover:bg-white">
        <button
          onClick={() => onScaleChange(Math.max(0.5, scale - 0.2))}
          className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"
          title="Zoom Out"
        >
          <ZoomOut size={18} />
        </button>
        <div className="px-2 flex items-center text-xs font-bold text-slate-500 min-w-[3rem] justify-center">
          {Math.round(scale * 100)}%
        </div>
        <button
          onClick={() => onScaleChange(Math.min(3, scale + 0.2))}
          className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"
          title="Zoom In"
        >
          <ZoomIn size={18} />
        </button>
      </div>
      <div className="absolute bottom-6 left-6 flex bg-white/90 backdrop-blur p-2 rounded-2xl shadow-xl border border-slate-200 z-10 transition-all hover:bg-white">
        <button
          onClick={handleSavePdf}
        >
          Save Edited PDF
        </button>
      </div>
      {editingMatch && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 shadow-xl">
            <h3 className="font-bold mb-3">แก้ไขข้อความ</h3>

            <input
              className="w-full border p-2 rounded"
              value={tempEditText}
              onChange={(e) => setTempEditText(e.target.value)}
              placeholder="แก้เป็น..."
            />

            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-3 py-1 bg-gray-200 rounded"
                onClick={() => setEditingMatch(null)}
              >
                Cancel
              </button>

              <button
                className="px-3 py-1 bg-indigo-600 text-white rounded"
                onClick={() => {
                  setPlacementMode({
                    pageIndex: editingMatch.pageIndex,
                    newText: tempEditText,
                    strikeBox: editingMatch.mergedBox,
                  });
                  setEditingMatch(null);
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PdfPage({
  pageNumber,
  pageIndex,
  pdfDoc,
  scale,
  matches,
  currentMatch,
  edits,
  onMatchClick,
  placementMode,
  setPlacementMode,
  ghostPos,
  setGhostPos,
  setEdits,
}: any) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [viewport, setViewport] = useState<any>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!pdfDoc) return;

    let isCancelled = false;
    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (isCancelled) return;

        const vp = page.getViewport({ scale });
        setViewport(vp);

        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext("2d");
        if (!context) return;

        const dpr = window.devicePixelRatio || 1;
        canvas.height = vp.height * dpr;
        canvas.width = vp.width * dpr;
        canvas.style.width = `${vp.width}px`;
        canvas.style.height = `${vp.height}px`;
        context.scale(dpr, dpr);

        await page.render({ canvasContext: context, viewport: vp }).promise;
      } catch (err) {
        if (!isCancelled) console.error("Page render error:", err);
      }
    };
    renderPage();
    return () => {
      isCancelled = true;
    };
  }, [pdfDoc, pageNumber, scale]);

  return (
    <div
      className={`relative shadow-2xl bg-white rounded-xl overflow-hidden border border-slate-300 transition-shadow hover:shadow-indigo-100/50
  ${placementMode?.pageIndex === pageIndex ? "cursor-crosshair" : ""}`}

      style={{
        width: viewport ? viewport.width : "auto",
        minHeight: viewport ? viewport.height : "200px",
      }}

      data-page-index={pageIndex}

      // ===== Placement ghost =====
      onMouseMove={(e) => {
        if (!viewport) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / viewport.width;
        const y = (e.clientY - rect.top) / viewport.height;

        // 🟦 ถ้าอยู่ใน placement mode → update ghost
        if (placementMode && placementMode.pageIndex === pageIndex) {
          setGhostPos({ x, y });
          return;
        }

        // 🟥 ถ้ากำลัง drag → update edit position
        if (draggingIndex !== null) {
          setEdits((prev: any) =>
            prev.map((edit: any, i: number) =>
              i === draggingIndex && edit.pageIndex === pageIndex
                ? {
                  ...edit,
                  textPos: { x, y },
                }
                : edit
            )
          );
        }
      }}

      // ===== Place new text =====
      onClick={(e) => {
        if (!placementMode || placementMode.pageIndex !== pageIndex) return;
        if (!viewport) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / viewport.width;
        const y = (e.clientY - rect.top) / viewport.height;
        setEdits((prev: any) => [
          ...prev,
          {
            pageIndex,
            strikeBox: placementMode.strikeBox || null,
            textPos: { x, y },
            newText: placementMode.newText,
          },
        ]);

        setPlacementMode(null);
        setGhostPos(null);
      }}

      // ===== Stop drag =====
      onMouseUp={() => setDraggingIndex(null)}
      onMouseLeave={() => setDraggingIndex(null)}
    >
      <canvas ref={canvasRef} />
      {viewport &&
        placementMode?.pageIndex === pageIndex &&
        ghostPos && (
          <div
            className="absolute text-blue-500 font-bold text-sm pointer-events-none opacity-70 z-50"
            style={{
              left: ghostPos.x * viewport.width,
              top: ghostPos.y * viewport.height,
            }}
          >
            {placementMode.newText}
          </div>
        )}
      {/* Highlights */}
      {viewport &&
        matches.map((match: any, idx: number) => {
          const isCurrent = currentMatch && match.boxes === currentMatch.boxes;

          return (
            <React.Fragment key={idx}>
              {/* Individual light highlights */}
              {match.boxes.map((box: OCRBox, bIdx: number) => (
                <div
                  key={`${idx}-${bIdx}`}
                  onClick={() => onMatchClick(match)}
                  className={`absolute cursor-pointer bg-yellow-400/20 z-10`}
                  style={{
                    left: box.x * viewport.width,
                    top: box.y * viewport.height,
                    width: box.width * viewport.width,
                    height: box.height * viewport.height,
                  }}
                />
              ))}

              {/* Red frame for current match */}
              {isCurrent && (
                <div
                  className="absolute pointer-events-none border-2 border-red-500 ring-2 ring-red-400/50 shadow-[0_0_15px_rgba(239,68,68,0.4)] z-30"
                  style={{
                    left: match.mergedBox.x * viewport.width - 2,
                    top: match.mergedBox.y * viewport.height - 2,
                    width: match.mergedBox.width * viewport.width + 4,
                    height: match.mergedBox.height * viewport.height + 4,
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      {/* ===== Render Edits ===== */}
      {viewport &&
        edits
          .filter((e: any) => e.pageIndex === pageIndex)
          .map((edit: any, idx: number) => (
            <React.Fragment key={`edit-${idx}`}>
              {/* Strike-through at original location */}
              {edit.strikeBox && (
                <div
                  className="absolute bg-red-600 z-40 pointer-events-none"
                  style={{
                    left: edit.strikeBox.x * viewport.width,
                    top:
                      edit.strikeBox.y * viewport.height +
                      (edit.strikeBox.height * viewport.height) / 2,
                    width: edit.strikeBox.width * viewport.width,
                    height: 2,
                  }}
                />
              )}

              {/* New Text (draggable independently) */}
              <div
                className="absolute text-red-600 font-bold z-40 text-sm cursor-move flex items-center justify-center p-1 hover:bg-red-50/50 rounded"
                style={{
                  left: edit.textPos.x * viewport.width,
                  top: edit.textPos.y * viewport.height,
                  transform: 'translate(-50%, -50%)' // Center text on click/drag point
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setDraggingIndex(idx);
                }}
              >
                {edit.newText}
              </div>
            </React.Fragment>
          ))}

      <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-black text-white uppercase tracking-[0.2em] border border-white/10 z-20">
        PAGE {pageNumber}
      </div>
    </div>
  );
}
