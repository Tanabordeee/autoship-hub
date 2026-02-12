import React, { useState, useRef, useEffect } from 'react';
import { Loader2, ZoomIn, ZoomOut, AlertCircle } from 'lucide-react';

interface PDFScopeViewerProps {
    pdfFile?: File | null;
    pdfUrl?: string | null;
    scale: number;
    onScaleChange: (scale: number) => void;
}

declare global {
    interface Window {
        pdfjsLib: any;
    }
}

const PDF_JS_VERSION = '3.11.174';
const PDF_JS_URL = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDF_JS_VERSION}/pdf.min.js`;
const PDF_WORKER_URL = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDF_JS_VERSION}/pdf.worker.min.js`;

export default function PDFScopeViewer({ pdfFile, pdfUrl, scale, onScaleChange }: PDFScopeViewerProps) {
    const [pdfDoc, setPdfDoc] = useState<any>(null);
    const [numPages, setNumPages] = useState(0);
    const [isLibLoaded, setIsLibLoaded] = useState(false);
    const [status, setStatus] = useState<string>('Initializing...');
    const [error, setError] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isImage, setIsImage] = useState(false);
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    // 1. Load PDF.js Script or Detect Image
    useEffect(() => {
        // Reset state on new file/url
        setIsImage(false);
        setImageUrl(null);
        setError(null);
        setPdfDoc(null);
        setNumPages(0);
        setStatus('Initializing...');

        if (pdfFile?.type.startsWith('image/') || (typeof pdfUrl === 'string' && (pdfUrl.match(/\.(jpeg|jpg|gif|png)$/i) != null))) {
            setIsImage(true);
            if (pdfFile) {
                const url = URL.createObjectURL(pdfFile);
                setImageUrl(url);
                return () => URL.revokeObjectURL(url);
            } else {
                setImageUrl(pdfUrl || null);
            }
            setStatus('Ready');
            return;
        }

        if (window.pdfjsLib) {
            setIsLibLoaded(true);
            return;
        }

        const script = document.createElement('script');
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
                setStatus('Fetching PDF...');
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

                setStatus('Opening document...');
                const pdf = await window.pdfjsLib.getDocument({ data }).promise;
                if (isCancelled) return;

                setPdfDoc(pdf);
                setNumPages(pdf.numPages);
                setStatus('Ready');
            } catch (err: any) {
                console.error("PDF Loading Error:", err);
                if (!isCancelled) setError(err.message || "Could not load PDF document");
            }
        };

        loadPdf();
        return () => { isCancelled = true; };
    }, [isLibLoaded, pdfFile, pdfUrl, isImage]);

    if (error) return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-red-50 text-red-600 rounded-xl border border-dotted border-red-300">
            <AlertCircle size={32} className="mb-4 opacity-50" />
            <h3 className="font-bold mb-1">Could not load PDF</h3>
            <p className="text-xs text-red-500 opacity-80">{error}</p>
        </div>
    );

    if (isImage && imageUrl) {
        return (
            <div className="relative flex-1 overflow-hidden flex flex-col bg-slate-200/50 rounded-xl border border-border">
                <div className="flex-1 overflow-auto p-4 flex items-center justify-center cursor-grab active:cursor-grabbing" ref={containerRef}>
                    <img
                        src={imageUrl}
                        alt="Document Preview"
                        style={{ transform: `scale(${scale})`, transition: 'transform 0.1s ease-out', transformOrigin: 'center top' }}
                        className="max-w-full shadow-lg rounded-lg"
                    />
                </div>
                <div className="absolute bottom-6 right-6 flex bg-white/90 backdrop-blur p-2 rounded-2xl shadow-xl border border-slate-200 z-10 transition-all hover:bg-white">
                    <button onClick={() => onScaleChange(Math.max(0.1, scale - 0.2))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600" title="Zoom Out"><ZoomOut size={18} /></button>
                    <div className="px-2 flex items-center text-xs font-bold text-slate-500 min-w-[3rem] justify-center">{Math.round(scale * 100)}%</div>
                    <button onClick={() => onScaleChange(Math.min(5, scale + 0.2))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600" title="Zoom In"><ZoomIn size={18} /></button>
                </div>
            </div>
        );
    }

    if (!isLibLoaded || (status !== 'Ready' && status !== 'Initializing...')) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50 text-slate-400 rounded-xl">
                <Loader2 className="animate-spin mb-4" size={28} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em]">{status}</p>
            </div>
        );
    }

    return (
        <div className="relative flex-1 overflow-hidden flex flex-col bg-slate-200/50 rounded-xl border border-border max-h-[80vh] overflow-y-auto">
            <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center gap-8 scroll-smooth" ref={containerRef}>
                {pdfDoc && Array.from({ length: numPages }, (_, i) => (
                    <PdfPage
                        key={i + 1}
                        pageNumber={i + 1}
                        pdfDoc={pdfDoc}
                        scale={scale}
                    />
                ))}
            </div>

            <div className="absolute bottom-6 right-6 flex bg-white/90 backdrop-blur p-2 rounded-2xl shadow-xl border border-slate-200 z-10 transition-all hover:bg-white">
                <button onClick={() => onScaleChange(Math.max(0.5, scale - 0.2))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600" title="Zoom Out"><ZoomOut size={18} /></button>
                <div className="px-2 flex items-center text-xs font-bold text-slate-500 min-w-[3rem] justify-center">{Math.round(scale * 100)}%</div>
                <button onClick={() => onScaleChange(Math.min(3, scale + 0.2))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600" title="Zoom In"><ZoomIn size={18} /></button>
            </div>
        </div>
    );
}

function PdfPage({ pageNumber, pdfDoc, scale }: any) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [viewport, setViewport] = useState<any>(null);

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
                const context = canvas.getContext('2d');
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
        return () => { isCancelled = true; };
    }, [pdfDoc, pageNumber, scale]);

    return (
        <div
            className="relative shadow-2xl bg-white rounded-xl overflow-hidden border border-slate-300 transition-shadow hover:shadow-indigo-100/50"
            style={{ width: viewport ? viewport.width : 'auto', minHeight: viewport ? viewport.height : '200px' }}
        >
            <canvas ref={canvasRef} />
            <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-black text-white uppercase tracking-[0.2em] border border-white/10 z-20">
                PAGE {pageNumber}
            </div>
        </div>
    );
}
