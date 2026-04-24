'use client';

import { ProcessedData } from '@/lib/historyUtils';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  AreaChart, Area,
  LineChart, Line
} from 'recharts';
import { motion } from 'motion/react';
import { 
  Globe, Clock, CalendarDays, MousePointerClick, ArrowLeft,
  Activity, Filter, Link, Timer, BrainCircuit, Zap
} from 'lucide-react';
import { useState } from 'react';

interface DashboardProps {
  data: ProcessedData;
  onReset: () => void;
  onFilterChange: (startDate: Date | null, endDate: Date | null, agg: 'day'|'week'|'month') => void;
}

const StatCard = ({ title, value, subValue, icon: Icon, delay }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col"
  >
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 flex items-center">
      <Icon className="w-4 h-4 mr-2 text-gray-500" />
      {title}
    </p>
    <div className="flex items-baseline space-x-2 mt-1">
      <p className="text-3xl font-light text-[#1A1A1A]">
        {typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 1 }) : value}
      </p>
      {subValue && (
        <span className="text-sm text-gray-400">{subValue}</span>
      )}
    </div>
  </motion.div>
);

export default function HistoryDashboardView({ data, onReset, onFilterChange }: DashboardProps) {
  const [startDateStr, setStartDateStr] = useState<string>('');
  const [endDateStr, setEndDateStr] = useState<string>('');
  const [aggregation, setAggregation] = useState<'day' | 'week' | 'month'>('day');

  const handleApplyFilter = () => {
    const start = startDateStr ? new Date(startDateStr) : null;
    const end = endDateStr ? new Date(endDateStr) : null;
    onFilterChange(start, end, aggregation);
  };

  const handleClearFilter = () => {
    setStartDateStr('');
    setEndDateStr('');
    setAggregation('day');
    onFilterChange(null, null, 'day');
  };

  const totalMix = data.categoryMix.productivity + data.categoryMix.entertainment + data.categoryMix.other;
  const prodPercent = totalMix ? (data.categoryMix.productivity / totalMix) * 100 : 0;
  const entPercent = totalMix ? (data.categoryMix.entertainment / totalMix) * 100 : 0;
  const otherPercent = totalMix ? (data.categoryMix.other / totalMix) * 100 : 0;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 p-4 pb-20">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#1A1A1A]">Chrome History Insights</h2>
          <p className="text-sm text-gray-500 mt-1">Behavioral Analysis of imported data</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onReset}
            className="flex items-center space-x-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 px-4 py-2 rounded-full hover:bg-gray-50 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Import New Data</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap items-end gap-4">
        <div className="flex flex-col">
           <label className="text-xs font-medium text-gray-500 mb-1">Start Date</label>
           <input type="date" value={startDateStr} onChange={e => setStartDateStr(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-700 outline-none focus:border-blue-500" />
        </div>
        <div className="flex flex-col">
           <label className="text-xs font-medium text-gray-500 mb-1">End Date</label>
           <input type="date" value={endDateStr} onChange={e => setEndDateStr(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-700 outline-none focus:border-blue-500" />
        </div>
        <div className="flex flex-col">
           <label className="text-xs font-medium text-gray-500 mb-1">Aggregate By</label>
           <select value={aggregation} onChange={e => setAggregation(e.target.value as any)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-700 outline-none focus:border-blue-500 bg-white">
             <option value="day">Day</option>
             <option value="week">Week</option>
             <option value="month">Month</option>
           </select>
        </div>
        <button onClick={handleApplyFilter} className="bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors">Apply Filters</button>
        {(startDateStr || endDateStr || aggregation !== 'day') && (
           <button onClick={handleClearFilter} className="text-sm font-medium text-gray-500 hover:text-gray-700 px-2 py-2">Clear</button>
        )}
      </div>

      {/* Advanced Metrics Cards Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Visits" value={data.totalVisits} icon={MousePointerClick} delay={0} />
        <StatCard title="Unique URLs" value={data.uniqueUrls} icon={Link} delay={0.1} />
        <StatCard 
          title="Avg Session" 
          value={data.sessionMetrics.avgMinutes} 
          subValue="min"
          icon={Timer} 
          delay={0.2} 
        />
        <StatCard 
          title="Rapid Switching" 
          value={data.rapidSwitching.nextUnder60s}
          subValue="% < 60s" 
          icon={Zap} 
          delay={0.3} 
        />
      </div>

      {/* Behavioral Analysis & Insights block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-gradient-to-br from-[#1a1a1b] to-[#2c2c2e] text-white p-6 rounded-2xl shadow-sm"
        >
          <div className="flex items-center space-x-2 mb-4">
            <BrainCircuit className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">Automated Behavioral Insights</h3>
          </div>
          <ul className="space-y-3">
            {data.insights.length > 0 ? data.insights.map((insight, idx) => (
              <li key={idx} className="flex items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 mr-3 flex-shrink-0"></span>
                <span className="text-[15px] font-light leading-relaxed text-gray-200">{insight}</span>
              </li>
            )) : (
              <li className="text-sm text-gray-400">No strong behavioral signals detected for this time range.</li>
            )}
          </ul>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center"
        >
          <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wider">Dominant Focus</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-600 font-medium">Deep Work & Productivity</span>
                <span className="text-gray-900 font-bold">{prodPercent.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${prodPercent}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-600 font-medium">Entertainment & Social</span>
                <span className="text-gray-900 font-bold">{entPercent.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-pink-500 h-2 rounded-full" style={{ width: `${entPercent}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-600 font-medium">General Utility & Other</span>
                <span className="text-gray-900 font-bold">{otherPercent.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-gray-300 h-2 rounded-full" style={{ width: `${otherPercent}%` }}></div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Over Time - Area Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold text-gray-700">Timeline Overview</h3>
            <div className="text-xs text-gray-400 capitalize">Aggregated by {aggregation}</div>
          </div>
          <div className="h-64 select-none">
            {data.visitsOverTime.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.visitsOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#9ca3af', fontSize: 11 }} 
                    minTickGap={30}
                    tickFormatter={(val) => val.split(' ')[0]}
                    dy={10}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                  <Tooltip 
                     contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                     labelFormatter={(label) => `Date: ${label}`}
                     formatter={(value: any) => [`${(value as number).toLocaleString()} visits`, 'Traffic']}
                  />
                  <Area type="step" dataKey="visits" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorVisits)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">No data for selected period</div>
            )}
          </div>
        </motion.div>

        {/* Top Domains - Bar Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center">
              Top Visited Domains
            </h3>
            <div className="flex gap-2 items-center">
              <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
              <span className="text-[10px] text-gray-400 uppercase font-medium tracking-wider">Total Visits</span>
            </div>
          </div>
          <div className="h-80 select-none">
            {data.topDomains.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={data.topDomains.slice(0, 10)} layout="vertical" margin={{ left: 20, right: 20, top: 0, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
                   <XAxis type="number" hide />
                   <YAxis 
                     dataKey="domain" 
                     type="category" 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{ fill: '#9ca3af', fontSize: 12 }} 
                     width={150}
                   />
                   <Tooltip 
                     cursor={{fill: '#f9fafb'}}
                     contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                     formatter={(value: any) => [`${(value as number).toLocaleString()} visits`, 'Traffic']}
                   />
                   <Bar dataKey="visits" fill="#3b82f6" radius={[0, 4, 4, 0]} maxBarSize={32} />
                 </BarChart>
               </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">No data for selected period</div>
            )}
          </div>
        </motion.div>

        {/* Activity By Day - Bar Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
           <h3 className="text-sm font-semibold text-gray-700 mb-6 flex items-center">
            Weekly Rhythm
          </h3>
          <div className="h-80 select-none">
             {data.activityByDayOfWeek.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={data.activityByDayOfWeek} margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                   <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                   <Tooltip 
                      cursor={{fill: '#f9fafb'}}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                      formatter={(value: any) => [`${(value as number).toLocaleString()} visits`, 'Activity']}
                   />
                   <Bar dataKey="visits" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={32} />
                 </BarChart>
               </ResponsiveContainer>
             ) : (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">No data for selected period</div>
             )}
          </div>
        </motion.div>
        
        {/* Heatmap/Hourly Activity */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold text-gray-700">Daily Habits (By Hour of Day)</h3>
            <div className="flex gap-2 items-center">
              <span className="w-3 h-3 border border-blue-500 rounded-full"></span>
              <span className="text-[10px] text-gray-400 uppercase font-medium tracking-wider">Average Activity</span>
            </div>
          </div>
          <div className="h-60 select-none">
             {data.activityByHour.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={data.activityByHour} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                   <XAxis 
                     dataKey="hour" 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{ fill: '#9ca3af', fontSize: 11 }} 
                     tickFormatter={(val) => `${val}:00`}
                     dy={10}
                   />
                   <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                   <Tooltip 
                     contentStyle={{ borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                     labelFormatter={(label) => `${label}:00 — ${Number(label)+1}:00`}
                     formatter={(value: any) => [`${(value as number).toLocaleString()} visits`, 'Activity']}
                   />
                   <Line type="monotone" dataKey="visits" stroke="#3b82f6" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} />
                 </LineChart>
               </ResponsiveContainer>
             ) : (
                <div className="h-full flex items-center justify-center text-gray-400 text-sm">No data for selected period</div>
             )}
          </div>
        </motion.div>
      </div>
      
      {/* Domains Table */}
      <motion.div 
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: 1.0 }}
         className="mt-8"
      >
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Top Domains & Patterns</h3>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-3 text-[10px] uppercase text-gray-400 font-bold tracking-wider">Domain</th>
                  <th className="px-6 py-3 text-[10px] uppercase text-gray-400 font-bold tracking-wider">Visits</th>
                  <th className="px-6 py-3 text-[10px] uppercase text-gray-400 font-bold tracking-wider">Est. Time Spent</th>
                  <th className="px-6 py-3 text-[10px] uppercase text-gray-400 font-bold tracking-wider">Frequency</th>
                  <th className="px-6 py-3 text-[10px] uppercase text-gray-400 font-bold tracking-wider">Behavior Category</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-gray-50">
                {data.topDomains.slice(0, 15).map((domain: any, i: number) => (
                  <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-[#1A1A1A]">{domain.domain}</td>
                    <td className="px-6 py-4 text-gray-500">{domain.visits.toLocaleString()}</td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{domain.avgSession}</td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{domain.frequency}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wide ${domain.colorClass}`}>
                        {domain.category}
                      </span>
                    </td>
                  </tr>
                ))}
                {data.topDomains.length === 0 && (
                   <tr>
                     <td colSpan={5} className="px-6 py-8 text-center text-gray-400 text-sm">No data for selected period</td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
