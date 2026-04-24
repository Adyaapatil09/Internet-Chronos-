import Papa from 'papaparse';
import { parse, isValid, startOfDay, startOfWeek, startOfMonth, format, getHours, getDay, isAfter, isBefore, isSameDay, differenceInSeconds } from 'date-fns';

export interface HistoryRecord {
  url: string;
  title: string;
  visitTime: Date;
  domain: string;
}

export interface ProcessedData {
  totalVisits: number;
  uniqueDomains: number;
  uniqueUrls: number;
  topDomains: { domain: string; visits: number; category: string; avgSession: string; frequency: string; colorClass: string; }[];
  activityByHour: { hour: number; visits: number }[];
  activityByDayOfWeek: { day: string; visits: number }[];
  visitsOverTime: { date: string; visits: number }[];
  records: HistoryRecord[];
  dateRange: { start: Date | null; end: Date | null };
  weekendShare: number;
  sessionMetrics: { count: number; avgMinutes: number; medianMinutes: number; p90Minutes: number; longestMinutes: number };
  rapidSwitching: { nextUnder10s: number; nextUnder60s: number; sameUrlUnder60s: number };
  categoryMix: { productivity: number; entertainment: number; other: number };
  concentration: { top1: number; top3: number; top10: number };
  insights: string[];
}

export function parseHistoryCSV(file: File): Promise<ProcessedData> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as any[];
        
        const records: HistoryRecord[] = [];
        
        if (data.length === 0) {
           return reject(new Error("CSV is empty"));
        }
        
        const firstRow = data[0];
        const keys = Object.keys(firstRow);
        
        const urlKey = keys.find(k => k.toLowerCase().includes('url')) || keys[0];
        const titleKey = keys.find(k => k.toLowerCase().includes('title'));
        const timeKey = keys.find(k => k.toLowerCase().includes('time') || k.toLowerCase().includes('date') || k.toLowerCase().includes('timestamp'));
        
        if (!urlKey || !timeKey) {
            return reject(new Error("Could not find URL or Time columns in CSV"));
        }

        data.forEach(row => {
          const rawUrl = row[urlKey];
          const rawTime = row[timeKey];
          const rawTitle = titleKey ? row[titleKey] : '';
          
          if (!rawUrl || !rawTime) return;
          
          let visitTime = new Date(rawTime);
          
          if (!isValid(visitTime)) {
            const ts = Number(rawTime);
            if (!isNaN(ts)) {
               if (ts > 10000000000000) {
                 visitTime = new Date(ts / 1000 - 11644473600000);
               } else {
                 visitTime = new Date(ts);
               }
            }
          }
          
          if (!isValid(visitTime)) return;
          
          try {
             const urlObj = new URL(rawUrl);
             records.push({
               url: rawUrl,
               title: rawTitle,
               visitTime,
               domain: urlObj.hostname.replace(/^www\./, '')
             });
          } catch(e) {
          }
        });

        resolve(processHistoryData(records));
      },
      error: (error) => {
        reject(error);
      }
    });
  });
}

function categorizeDomain(domain: string, url: string): { category: string; avgSession: string; colorClass: string; broadType: 'productivity' | 'entertainment' | 'other' } {
  const productivity = ['github.com', 'gitlab.com', 'bitbucket.org', 'stackoverflow.com', 'firebase.google.com', 'console.cloud.google.com', 'docs.google.com', 'drive.google.com', 'notion.so', 'slack.com', 'atlassian.net', 'jira.com', 'trello.com', 'leetcode.com', 'developer.mozilla.org', 'npmjs.com', 'gemini.google.com', 'chatgpt.com', 'claude.ai', 'figma.com'];
  const entertainment = ['youtube.com', 'netflix.com', 'spotify.com', 'twitch.tv', 'instagram.com', 'facebook.com', 'reddit.com', 'x.com', 'twitter.com', 'pinterest.com', 'news.ycombinator.com', 'medium.com', 'espn.com', 'hotstar.com', 'primevideo.com'];

  if (domain.includes('google.') && url.includes('/search')) {
    return { category: 'PROBLEM SOLVING', avgSession: '10m', colorClass: 'bg-emerald-50 text-emerald-600', broadType: 'productivity' };
  }

  if (productivity.some(p => domain.includes(p))) return { category: 'PRODUCTIVITY', avgSession: '25m', colorClass: 'bg-blue-50 text-blue-600', broadType: 'productivity' };
  if (entertainment.some(e => domain.includes(e))) return { category: 'MEDIA / SOCIAL', avgSession: '45m', colorClass: 'bg-pink-50 text-pink-600', broadType: 'entertainment' };
  
  return { category: 'GENERAL', avgSession: '5m', colorClass: 'bg-gray-100 text-gray-600', broadType: 'other' };
}

function getMedian(arr: number[]) {
  if (arr.length === 0) return 0;
  const s = [...arr].sort((a,b) => a-b);
  const mid = Math.floor(s.length/2);
  return s.length % 2 !== 0 ? s[mid] : (s[mid-1] + s[mid]) / 2;
}

export function processHistoryData(
  records: HistoryRecord[], 
  startDate?: Date | null, 
  endDate?: Date | null,
  aggregation: 'day' | 'week' | 'month' = 'day'
): ProcessedData {
  let filteredRecords = records;

  if (startDate || endDate) {
    filteredRecords = records.filter(r => {
      let valid = true;
      if (startDate) valid = valid && (isAfter(r.visitTime, startDate) || isSameDay(r.visitTime, startDate));
      if (endDate) valid = valid && (isBefore(r.visitTime, endDate) || isSameDay(r.visitTime, endDate));
      return valid;
    });
  }

  // Sort chronologically for session/gap math
  filteredRecords.sort((a, b) => a.visitTime.getTime() - b.visitTime.getTime());

  const domainCounts: Record<string, number> = {};
  const hourCounts: Record<number, number> = Array.from({length: 24}).map(() => 0);
  const dayOfWeekCounts: Record<number, number> = {0:0, 1:0, 2:0, 3:0, 4:0, 5:0, 6:0};
  const dateCounts: Record<string, number> = {};
  
  const categoryMix = { productivity: 0, entertainment: 0, other: 0 };
  const uniqueUrlsSet = new Set<string>();

  filteredRecords.forEach(record => {
    uniqueUrlsSet.add(record.url);
    domainCounts[record.domain] = (domainCounts[record.domain] || 0) + 1;
    
    const hour = getHours(record.visitTime);
    hourCounts[hour]++;
    
    const dayOfWeek = getDay(record.visitTime);
    dayOfWeekCounts[dayOfWeek]++;
    
    let dateKey = '';
    if (aggregation === 'day') {
      dateKey = format(startOfDay(record.visitTime), 'yyyy-MM-dd');
    } else if (aggregation === 'week') {
      dateKey = format(startOfWeek(record.visitTime), 'yyyy-MM-dd');
    } else if (aggregation === 'month') {
      dateKey = format(startOfMonth(record.visitTime), 'yyyy-MM');
    }
    dateCounts[dateKey] = (dateCounts[dateKey] || 0) + 1;

    const { broadType } = categorizeDomain(record.domain, record.url);
    categoryMix[broadType]++;
  });
  
  const weekendShare = filteredRecords.length > 0 
    ? ((dayOfWeekCounts[0] + dayOfWeekCounts[6]) / filteredRecords.length) * 100 
    : 0;

  // Domain metrics
  const sortedDomains = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]);
  const totalDomainVisits = filteredRecords.length;
  
  const concentration = {
    top1: totalDomainVisits ? (sortedDomains.length > 0 ? sortedDomains[0][1] / totalDomainVisits * 100 : 0) : 0,
    top3: totalDomainVisits ? (sortedDomains.slice(0,3).reduce((acc, cur) => acc + cur[1], 0) / totalDomainVisits * 100) : 0,
    top10: totalDomainVisits ? (sortedDomains.slice(0,10).reduce((acc, cur) => acc + cur[1], 0) / totalDomainVisits * 100) : 0,
  };

  const topDomains = sortedDomains
    .map(([domain, visits]) => {
      // Find a matching record for the domain if we need full url path, here we just use domain
      const { category, avgSession, colorClass } = categorizeDomain(domain, '');
      let frequency = 'Low (Monthly)';
      if (visits > 20) frequency = 'Medium (Weekly)';
      if (visits > 100) frequency = 'High (Daily)';
      return { domain, visits, category, avgSession, frequency, colorClass };
    })
    .slice(0, 20);
    
  const activityByHour = Object.entries(hourCounts)
    .map(([hour, visits]) => ({ hour: Number(hour), visits }));
    
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const activityByDayOfWeek = Object.entries(dayOfWeekCounts)
    .map(([day, visits]) => ({ day: dayNames[Number(day)], visits }));
    
  const visitsOverTime = Object.entries(dateCounts)
    .map(([date, visits]) => ({ date, visits }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Sessions calculation (30-min gap)
  const sessions = [];
  if (filteredRecords.length > 0) {
    let curSession = { start: filteredRecords[0].visitTime, end: filteredRecords[0].visitTime, visits: 1 };
    for (let i = 1; i < filteredRecords.length; i++) {
        const gap = Math.abs(differenceInSeconds(filteredRecords[i].visitTime, filteredRecords[i-1].visitTime));
        if (gap > 1800) { // 30 minutes
            sessions.push(curSession);
            curSession = { start: filteredRecords[i].visitTime, end: filteredRecords[i].visitTime, visits: 1 };
        } else {
            curSession.end = filteredRecords[i].visitTime;
            curSession.visits++;
        }
    }
    sessions.push(curSession);
  }

  const sessionDurations = sessions.map(s => Math.max(0, Math.abs(differenceInSeconds(s.end, s.start)) / 60));
  const avgMinutes = sessionDurations.length ? sessionDurations.reduce((a,b) => a+b, 0) / sessionDurations.length : 0;
  const medianMinutes = getMedian(sessionDurations);
  const longestMinutes = sessionDurations.length ? Math.max(...sessionDurations) : 0;
  let p90Minutes = 0;
  if (sessionDurations.length > 0) {
      const sortedDurations = [...sessionDurations].sort((a,b) => a-b);
      const idx = Math.min(sortedDurations.length - 1, Math.ceil(0.9 * sortedDurations.length) - 1);
      p90Minutes = sortedDurations[Math.max(0, idx)];
  }

  // Rapid switching calculation
  let nextUnder10s = 0;
  let nextUnder60s = 0;
  for (let i = 0; i < filteredRecords.length - 1; i++) {
      const gap = Math.abs(differenceInSeconds(filteredRecords[i+1].visitTime, filteredRecords[i].visitTime));
      if (gap <= 10) nextUnder10s++;
      if (gap <= 60) nextUnder60s++;
  }

  const urlToTimes = new Map<string, Date[]>();
  filteredRecords.forEach(r => {
      if (!urlToTimes.has(r.url)) urlToTimes.set(r.url, []);
      urlToTimes.get(r.url)!.push(r.visitTime);
  });

  let sameUrlUnder60s = 0;
  let totalRevisits = 0;
  for (const times of urlToTimes.values()) {
      if (times.length < 2) continue;
      for (let i = 0; i < times.length - 1; i++) {
          totalRevisits++;
          if (Math.abs(differenceInSeconds(times[i+1], times[i])) <= 60) {
              sameUrlUnder60s++;
          }
      }
  }

  const rapidSwitching = {
      nextUnder10s: filteredRecords.length > 1 ? (nextUnder10s / (filteredRecords.length - 1)) * 100 : 0,
      nextUnder60s: filteredRecords.length > 1 ? (nextUnder60s / (filteredRecords.length - 1)) * 100 : 0,
      sameUrlUnder60s: totalRevisits > 0 ? (sameUrlUnder60s / totalRevisits) * 100 : 0
  };

  // Automated Insights logic
  const insights: string[] = [];
  if (topDomains.length > 0) {
      insights.push(`Most visited domain is ${topDomains[0].domain} (${topDomains[0].visits.toLocaleString()} visits).`);
  }
  if (weekendShare >= 40) insights.push('Usage is relatively weekend-heavy.');
  else if (weekendShare <= 20) insights.push('Usage is concentrated strongly on weekdays.');

  if (categoryMix.productivity > categoryMix.entertainment * 1.5) {
      insights.push('Browsing heavily skews toward productivity, deep work, and building tools.');
  } else if (categoryMix.entertainment > categoryMix.productivity * 1.5) {
      insights.push('Browsing leans more toward entertainment, social media, and passive consumption.');
  }

  if (concentration.top3 >= 60) {
      insights.push('Traffic is highly concentrated in just a few top domains (Top 3 make up >60%).');
  }
  
  if (rapidSwitching.nextUnder60s >= 30) {
      insights.push(`Frequent rapid navigation observed (${rapidSwitching.nextUnder60s.toFixed(0)}% of page visits are within 60s of the previous).`);
  }

  if (longestMinutes > 180) {
      insights.push(`You have intense deep-dive sessions, with your longest reaching ${(longestMinutes / 60).toFixed(1)} hours.`);
  }

  return {
    totalVisits: filteredRecords.length,
    uniqueDomains: Object.keys(domainCounts).length,
    uniqueUrls: uniqueUrlsSet.size,
    topDomains,
    activityByHour,
    activityByDayOfWeek,
    visitsOverTime,
    records,
    dateRange: { start: startDate || null, end: endDate || null },
    weekendShare,
    sessionMetrics: { count: sessions.length, avgMinutes, medianMinutes, p90Minutes, longestMinutes },
    rapidSwitching,
    categoryMix,
    concentration,
    insights
  };
}
