'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileJson, FileText, AlertCircle } from 'lucide-react';

interface FileUploadProps {
  onFileProcess: (file: File) => void;
  isLoading: boolean;
}

export default function FileUpload({ onFileProcess, isLoading }: FileUploadProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }
    
    onFileProcess(file);
  }, [onFileProcess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
  });

  return (
    <div className="w-full max-w-3xl mx-auto p-4 flex flex-col items-center">
      <div className="mb-8 text-center space-y-4">
        <h2 className="text-3xl font-light tracking-tight text-[#1A1A1A]">Chrome History Analyser</h2>
        <p className="text-sm text-gray-500 max-w-lg mx-auto">
          Understand your digital habits. Upload your exported Chrome History CSV file to generate insights on your browsing behavior.
          <br/><br/>
          <span className="text-xs text-gray-500 bg-white border border-gray-200 px-4 py-2 rounded-full inline-flex items-center shadow-sm">
             <AlertCircle className="w-3.5 h-3.5 mr-1" /> All processing is done locally in your browser.
          </span>
        </p>
      </div>

      <div
        className={`w-full p-12 transition-all duration-200 border border-dashed rounded-2xl cursor-pointer flex flex-col items-center justify-center text-center group
          ${isDragActive ? 'border-blue-500 bg-blue-50/50 scale-[1.02]' : 'border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50'}
          ${!isLoading && !isDragActive ? 'hover:scale-[1.02] active:scale-[0.98]' : ''}
          ${isLoading ? 'opacity-70 pointer-events-none' : ''}
          ${error ? 'border-red-300 bg-red-50' : ''}
        `}
        {...getRootProps()}
      >
        <input {...getInputProps()} />
        
        {isLoading ? (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full border-4 border-gray-100 border-t-blue-500 animate-spin mb-4" />
            <p className="text-lg font-medium text-gray-700">Analysing your digital footprint...</p>
            <p className="text-sm text-gray-500 mt-1">This might take a few seconds for large files</p>
          </div>
        ) : (
          <>
            <div className="p-4 bg-gray-50 border border-gray-100 shadow-sm rounded-full mb-4 group-hover:scale-110 transition-transform duration-200">
              <UploadCloud className={`w-8 h-8 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />
            </div>
            
            {isDragActive ? (
              <p className="text-xl font-medium text-blue-600">Drop your CSV here...</p>
            ) : (
              <div className="space-y-2">
                <p className="text-xl font-light text-gray-700">Drag & drop your CSV file here</p>
                <p className="text-sm text-gray-500">or click to browse your files</p>
              </div>
            )}
            
            <div className="mt-6 flex items-center space-x-2 text-xs text-gray-500 font-medium tracking-wide uppercase bg-gray-50 border border-gray-100 py-2 px-4 rounded-full shadow-sm">
              <FileText className="w-3.5 h-3.5" />
              <span>Supports standard exported CSV</span>
            </div>
          </>
        )}
      </div>
      
      {error && (
        <div className="animate-in fade-in slide-in-from-top-2 mt-6 p-4 bg-red-50 text-red-700 rounded-lg flex items-start space-x-3 w-full max-w-md border border-red-100">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
