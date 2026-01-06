
import React, { useState, useMemo } from 'react';
import { AnalysisResult, TypoError } from '../types';
import { 
  AlertCircle, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Type as TypeIcon,
  ArrowRight,
  FileText,
  Filter,
  X,
  Search
} from 'lucide-react';

interface AnalysisViewProps {
  result: AnalysisResult;
  fileUrl: string;
  isPdf: boolean;
}

const SeverityBadge: React.FC<{ severity: TypoError['severity'] }> = ({ severity }) => {
  const colors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-orange-100 text-orange-700 border-orange-200',
    low: 'bg-blue-100 text-blue-700 border-blue-200'
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${colors[severity]}`}>
      {severity.toUpperCase()}
    </span>
  );
};

const ErrorCard: React.FC<{ error: TypoError }> = ({ error }) => {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 rounded-lg">
            <TypeIcon className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-500 tracking-wider uppercase block">{error.errorType.replace('_', ' ')}</span>
            {error.page && (
              <span className="text-[10px] font-medium text-indigo-500">Page {error.page}</span>
            )}
          </div>
        </div>
        <SeverityBadge severity={error.severity} />
      </div>

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 p-3 bg-red-50 rounded-lg border border-red-100">
            <p className="text-sm font-medium text-red-800 line-through">{error.originalText}</p>
          </div>
          <div className="flex justify-center">
            <ArrowRight className="w-4 h-4 text-gray-400 rotate-90 sm:rotate-0" />
          </div>
          <div className="flex-1 p-3 bg-green-50 rounded-lg border border-green-100">
            <p className="text-sm font-bold text-green-800">{error.correctedText}</p>
          </div>
        </div>
        
        <p className="text-sm text-gray-600 leading-relaxed italic">
          <span className="font-semibold not-italic">Context:</span> "{error.context}"
        </p>
        
        <div className="pt-3 border-t border-gray-50 flex items-start gap-2">
          <Info className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
          <p className="text-xs text-gray-500">{error.explanation}</p>
        </div>
      </div>
    </div>
  );
};

export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, fileUrl, isPdf }) => {
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);

  const errorTypes = useMemo(() => {
    const types = Array.from(new Set(result.errors.map(e => e.errorType)));
    return types.sort();
  }, [result.errors]);

  const filteredErrors = useMemo(() => {
    if (selectedFilters.length === 0) return result.errors;
    return result.errors.filter(error => selectedFilters.includes(error.errorType));
  }, [result.errors, selectedFilters]);

  const toggleFilter = (type: string) => {
    setSelectedFilters(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-orange-500';
    return 'text-red-600';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-600" />
              Quality Overview
            </h3>
            
            <div className="flex items-center justify-center py-6 border-b border-gray-50 mb-6">
              <div className="relative flex items-center justify-center">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="58"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-gray-100"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="58"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={364}
                    strokeDashoffset={364 - (364 * (result.overallScore || 0)) / 100}
                    className={`${getScoreColor(result.overallScore)} transition-all duration-1000 ease-out`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-3xl font-bold ${getScoreColor(result.overallScore)}`}>
                    {result.overallScore}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-gray-400">Score</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-gray-600 leading-relaxed">
                {result.summary}
              </p>
              
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-gray-900">{result.errors.length}</p>
                  <p className="text-[10px] uppercase font-bold text-gray-400">Total Errors</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-gray-900">
                    {result.errors.filter(e => e.severity === 'high').length}
                  </p>
                  <p className="text-[10px] uppercase font-bold text-gray-400">Critical</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-100">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              {isPdf ? <FileText className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              Source Document
            </h4>
            <div className="relative group overflow-hidden rounded-lg border border-indigo-400/30">
              {isPdf ? (
                <div className="bg-white/10 p-8 rounded flex flex-col items-center justify-center aspect-video text-center">
                  <FileText className="w-12 h-12 mb-2 text-indigo-200" />
                  <p className="text-xs text-indigo-100 font-medium">PDF Document Uploaded</p>
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="mt-4 text-[10px] bg-white text-indigo-600 px-3 py-1.5 rounded-full font-bold hover:bg-indigo-50 transition-colors">VIEW FULL PDF</a>
                </div>
              ) : (
                <img 
                  src={fileUrl} 
                  alt="Original analysis" 
                  className="w-full h-auto transition-transform duration-500 group-hover:scale-110 cursor-zoom-in" 
                />
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-gray-900">Detailed Analysis</h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-wider mr-1">
                <Filter className="w-3 h-3" /> Filter:
              </div>
              {errorTypes.map(type => (
                <button
                  key={type}
                  onClick={() => toggleFilter(type)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    selectedFilters.includes(type)
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  {type.replace('_', ' ')}
                </button>
              ))}
              {selectedFilters.length > 0 && (
                <button 
                  onClick={() => setSelectedFilters([])}
                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
                  title="Clear all filters"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {filteredErrors.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {filteredErrors.map((error, idx) => (
                <ErrorCard key={`${error.originalText}-${idx}`} error={error} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-300" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">No matching results</h4>
              <p className="text-gray-500 max-w-sm mx-auto">
                No errors found for the selected filter criteria. Try selecting a different type or clearing filters.
              </p>
              <button 
                onClick={() => setSelectedFilters([])}
                className="mt-6 text-sm font-bold text-indigo-600 hover:text-indigo-700"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
