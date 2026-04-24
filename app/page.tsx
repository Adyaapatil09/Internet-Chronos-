'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import HistoryDashboardView from '@/components/HistoryDashboardView';
import { parseHistoryCSV, processHistoryData, ProcessedData } from '@/lib/historyUtils';
import { ShieldCheck, LineChart } from 'lucide-react';

export default function Home() {
  const [data, setData] = useState<ProcessedData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileProcess = async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      await new Promise(res => setTimeout(res, 100));
      const processedData = await parseHistoryCSV(file);
      setData(processedData);
    } catch (err: any) {
      setError(err.message || "Failed to process file");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setData(null);
  };

  const handleFilterChange = (start: Date | null, end: Date | null, agg: 'day'|'week'|'month') => {
    if (data && data.records) {
      const updatedData = processHistoryData(data.records, start, end, agg);
      setData(updatedData);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F4F7] text-[#1A1A1A] font-sans selection:bg-blue-100">
      <header className="pt-8 px-8 max-w-7xl mx-auto flex items-center justify-between mb-8">
        <div className="flex items-center space-x-2">
          <div className="bg-blue-500 p-2 rounded-full text-white shadow-sm flex items-center justify-center">
            <LineChart className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Chronos</h1>
        </div>
        <div className="flex items-center text-xs font-medium text-gray-600 bg-white border border-gray-200 px-4 py-2 rounded-full space-x-1 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Local Processing Only</span>
        </div>
      </header>

      <main className="pb-24">
        {!data ? (
          <div className="max-w-4xl mx-auto px-4">
             <FileUpload onFileProcess={handleFileProcess} isLoading={isLoading} />
             {error && (
               <div className="mt-4 p-4 bg-red-50 text-red-700 text-sm rounded-lg text-center mx-auto max-w-md border border-red-100 shadow-sm">
                 {error}
               </div>
             )}
          </div>
        ) : (
          <HistoryDashboardView data={data} onReset={handleReset} onFilterChange={handleFilterChange} />
        )}
      </main>
    </div>
  );
}
