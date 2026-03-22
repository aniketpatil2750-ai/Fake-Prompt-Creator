import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { FileText, Link as LinkIcon, Image as ImageIcon, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ScanningLoader } from "@/components/ScanningLoader";
import { AnalysisResultCard } from "@/components/AnalysisResultCard";
import { useAnalyzeText, useAnalyzeUrl, useAnalyzeScreenshot, type AnalysisResult, type AnalyzeTextRequestType } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function Analyzer() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialTab = searchParams.get("tab") || "text";
  const initialUrl = searchParams.get("url") || "";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [textInput, setTextInput] = useState("");
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const analyzeTextMutation = useAnalyzeText();
  const analyzeUrlMutation = useAnalyzeUrl();
  const analyzeScreenshotMutation = useAnalyzeScreenshot();

  const isPending = analyzeTextMutation.isPending || analyzeUrlMutation.isPending || analyzeScreenshotMutation.isPending;

  // Auto-run if URL passed
  useEffect(() => {
    if (initialUrl && activeTab === 'text') {
      setActiveTab('url');
      handleUrlSubmit(initialUrl);
    }
  }, [initialUrl]);

  const handleTextSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!textInput.trim()) return;
    
    const type: AnalyzeTextRequestType = activeTab === 'whatsapp' ? 'whatsapp' : 'article';
    
    analyzeTextMutation.mutate(
      { data: { text: textInput, type } },
      { 
        onSuccess: (data) => setResult(data),
        onError: (err) => toast({ title: "Analysis failed", description: err.message, variant: "destructive" })
      }
    );
  };

  const handleUrlSubmit = (urlToScan = urlInput, e?: React.FormEvent) => {
    e?.preventDefault();
    if (!urlToScan.trim()) return;
    
    analyzeUrlMutation.mutate(
      { data: { url: urlToScan } },
      { 
        onSuccess: (data) => setResult(data),
        onError: (err) => toast({ title: "Analysis failed", description: err.message, variant: "destructive" })
      }
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleScreenshotSubmit = () => {
    if (!imagePreview || !imageFile) return;
    
    // Extract base64 without prefix
    const base64 = imagePreview.split(',')[1];
    
    analyzeScreenshotMutation.mutate(
      { data: { imageBase64: base64, mimeType: imageFile.type } },
      { 
        onSuccess: (data) => setResult(data),
        onError: (err) => toast({ title: "Analysis failed", description: err.message, variant: "destructive" })
      }
    );
  };

  const reset = () => {
    setResult(null);
    setTextInput("");
    setUrlInput("");
    setImageFile(null);
    setImagePreview(null);
  };

  const tabs = [
    { id: "text", label: "Text/Article", icon: FileText },
    { id: "url", label: "News URL", icon: LinkIcon },
    { id: "screenshot", label: "Screenshot", icon: ImageIcon },
    { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-display font-bold">Deep Neural Analyzer</h1>
        <p className="text-muted-foreground text-lg">Select input type to scan for misinformation, manipulation, and bias.</p>
      </div>

      {!isPending && !result && (
        <div className="glass-card rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="flex border-b border-white/10 overflow-x-auto">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); reset(); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 text-sm font-medium transition-colors whitespace-nowrap
                    ${activeTab === tab.id ? 'bg-primary/10 text-primary border-b-2 border-primary' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'}
                  `}
                >
                  <Icon className="w-4 h-4" /> {tab.label}
                </button>
              )
            })}
          </div>

          <div className="p-6 md:p-8">
            {(activeTab === "text" || activeTab === "whatsapp") && (
              <form onSubmit={handleTextSubmit} className="space-y-4">
                <Textarea 
                  placeholder={activeTab === 'whatsapp' ? "Paste forwarded WhatsApp message here..." : "Paste full article text or snippet here..."}
                  className="min-h-[200px] text-base"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                />
                <Button type="submit" size="lg" className="w-full h-12 text-base" disabled={!textInput.trim()}>
                  Initialize Scan
                </Button>
              </form>
            )}

            {activeTab === "url" && (
              <form onSubmit={(e) => handleUrlSubmit(urlInput, e)} className="space-y-4">
                <div className="relative">
                  <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input 
                    type="url" 
                    placeholder="https://example.com/news-article" 
                    className="pl-12 h-14 text-base"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="w-full h-12 text-base" disabled={!urlInput.trim()}>
                  Scan URL
                </Button>
              </form>
            )}

            {activeTab === "screenshot" && (
              <div className="space-y-6">
                {!imagePreview ? (
                  <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-white/20 rounded-xl cursor-pointer bg-black/20 hover:bg-white/5 hover:border-primary/50 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <ImageIcon className="w-10 h-10 mb-3 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Click to upload</span> or drag and drop</p>
                      <p className="text-xs text-muted-foreground">PNG, JPG or WEBP (OCR supported)</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                ) : (
                  <div className="space-y-4">
                    <div className="relative rounded-xl overflow-hidden border border-white/10 bg-black/40">
                      <img src={imagePreview} alt="Preview" className="max-h-96 w-full object-contain" />
                      <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-8 w-8 rounded-full" onClick={() => {setImagePreview(null); setImageFile(null);}}>
                        <XCircle className="w-4 h-4" />
                      </Button>
                    </div>
                    <Button onClick={handleScreenshotSubmit} size="lg" className="w-full h-12 text-base">
                      Run OCR & Analyze
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {isPending && (
        <div className="glass-card rounded-2xl py-20">
          <ScanningLoader text={
            activeTab === 'screenshot' ? 'Extracting text and analyzing patterns...' : 
            activeTab === 'url' ? 'Scraping content and verifying sources...' : 
            'Running semantic and structural analysis...'
          } />
        </div>
      )}

      {result && !isPending && (
        <div className="space-y-6">
          <Button variant="outline" onClick={reset} className="mb-4">
            ← New Analysis
          </Button>
          <AnalysisResultCard result={result} />
        </div>
      )}
    </div>
  );
}

// Needed icon for analyzer
function XCircle(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
}
