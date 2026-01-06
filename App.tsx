
import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Search, 
  Trash2, 
  Loader2, 
  AlertCircle, 
  ShieldCheck, 
  Sparkles,
  RefreshCw,
  Zap,
  FileText
} from 'lucide-react';
import { AnalysisResult, AnalysisStatus } from './types';
import { analyzeFile } from './services/geminiService';
import { AnalysisView } from './components/AnalysisView';

const App: React.FC = () => {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isImage = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf';
      
      if (!isImage && !isPdf) {
        setError('Please select an image (PNG, JPG, WEBP) or a PDF file.');
        return;
      }
      
      setSelectedFile(file);
      setError(null);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setResult(null);
      setStatus(AnalysisStatus.IDLE);
    }
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setStatus(AnalysisStatus.IDLE);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startAnalysis = async () => {
    if (!selectedFile) return;

    try {
      setStatus(AnalysisStatus.ANALYZING);
      setError(null);

      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
      });
      reader.readAsDataURL(selectedFile);
      const base64Data = await base64Promise;

      const analysisResult = await analyzeFile(base64Data, selectedFile.type);
      setResult(analysisResult);
      setStatus(AnalysisStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during analysis. Please try again.');
      setStatus(AnalysisStatus.FAILED);
    }
  };

  const isPdf = selectedFile?.type === 'application/pdf';

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfdfe]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                TypoFinder AI
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-4">
              <button 
                onClick={reset}
                className="text-sm font-medium text-gray-500 hover:text-indigo-600 flex items-center gap-2 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Reset
              </button>
              <div className="h-4 w-[1px] bg-gray-200"></div>
              <span className="text-xs px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full font-bold">PDF READY</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {status === AnalysisStatus.IDLE && !result && (
          <div className="text-center max-w-3xl mx-auto mb-12 animate-in slide-in-from-top duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-6 border border-indigo-100">
              <Sparkles className="w-3 h-3" />
              <span>Multimodal AI Analysis</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight mb-6 leading-[1.15]">
              Spot errors in your <span className="text-indigo-600">screenshots</span> and <span className="text-indigo-600">PDFs</span>
            </h1>
            <p className="text-lg text-gray-600 mb-10 leading-relaxed">
              Upload a landing page screenshot or a document PDF. Our specialized Gemini AI model will scan every line to find typos, grammar slips, and punctuation errors.
            </p>
          </div>
        )}

        {/* Upload & Preview Area */}
        <div className="max-w-4xl mx-auto mb-12">
          {!previewUrl ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group relative cursor-pointer"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
              <div className="relative bg-white border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center hover:border-indigo-400 transition-all">
                <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Upload className="w-8 h-8 text-indigo-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Drop your screenshot or PDF here</h3>
                <p className="text-gray-500 mb-6">Supports PNG, JPG, WEBP & PDF documents</p>
                <div className="flex justify-center gap-6">
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                    <Zap className="w-3 h-3 text-indigo-400" /> Instant OCR
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                    <FileText className="w-3 h-3 text-indigo-400" /> Multi-page PDF
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                    <ShieldCheck className="w-3 h-3 text-indigo-400" /> Expert Precision
                  </div>
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*,.pdf"
                onChange={handleFileSelect}
              />
            </div>
          ) : (
            <div className="space-y-6">
              {status === AnalysisStatus.IDLE && (
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 animate-in zoom-in duration-300">
                  <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg border border-gray-200">
                        {isPdf ? <FileText className="w-4 h-4 text-indigo-500" /> : <Search className="w-4 h-4 text-gray-400" />}
                      </div>
                      <span className="font-semibold text-gray-700 truncate max-w-xs">{selectedFile?.name}</span>
                    </div>
                    <button 
                      onClick={reset}
                      className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-4 flex justify-center bg-gray-50/50 min-h-[200px] items-center">
                    {isPdf ? (
                      <div className="flex flex-col items-center gap-3 p-12 text-center">
                        <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center">
                          <FileText className="w-10 h-10 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">PDF Document Ready</p>
                          <p className="text-sm text-gray-500">{(selectedFile!.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                    ) : (
                      <img src={previewUrl} alt="Preview" className="max-h-[500px] w-auto rounded-lg shadow-sm border border-gray-200" />
                    )}
                  </div>
                  <div className="p-6 bg-white border-t border-gray-100 flex justify-center">
                    <button 
                      onClick={startAnalysis}
                      className="inline-flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all hover:-translate-y-0.5"
                    >
                      <Zap className="w-5 h-5" />
                      Run Deep Audit
                    </button>
                  </div>
                </div>
              )}

              {status === AnalysisStatus.ANALYZING && (
                <div className="bg-white rounded-2xl shadow-xl p-12 text-center border border-gray-100 animate-pulse">
                  <div className="flex justify-center mb-6">
                    <div className="relative">
                      <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-indigo-300" />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Auditing Your {isPdf ? 'Document' : 'Image'}</h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Scanning text patterns, checking spelling across pages, and validating grammar. This usually takes just a few moments.
                  </p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 animate-in fade-in duration-300">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-bold text-red-800">Analysis Failed</h4>
                    <p className="text-sm text-red-700">{error}</p>
                    <button 
                      onClick={startAnalysis}
                      className="mt-2 text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Try Again
                    </button>
                  </div>
                </div>
              )}

              {result && <AnalysisView result={result} fileUrl={previewUrl || ''} isPdf={isPdf} />}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <span className="font-bold text-gray-900">TypoFinder AI</span>
          </div>
          <p className="text-sm text-gray-400 flex items-center justify-center gap-2">
            Secure, Private & Professional Grade Content Auditing
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
