// src/utils/dataProcessing.ts
import type { WorkData, StatSummary, ChartData, Ranking } from '../types/AO3Types';
import { isDeletedWork } from './columns';

function validTag(item: unknown) {
  return item && typeof item === 'object' && 'name' in item && typeof item.name === 'string';
}

export function validateWorkData(data: unknown): data is WorkData[] {
  if (!Array.isArray(data) || !data.length) return false;
  return data.every(work => work && typeof work.id === 'string' &&
    typeof work.title === 'string' && typeof work.author === 'string' &&
    typeof work.rating === 'string' && typeof work.category === 'string' &&
    typeof work.completion === 'string' &&
    Array.isArray(work.fandoms) && work.fandoms.every(validTag) &&
    work.tags && ['warnings', 'relationships', 'characters', 'freeforms'].every(key =>
      Array.isArray(work.tags[key]) && work.tags[key].every(validTag)) &&
    Number.isFinite(work.stats?.wordCount) && Number.isFinite(work.stats?.kudos) &&
    typeof work.userStats?.lastVisited === 'string' && Number.isFinite(work.userStats.visits) &&
    (work.series == null || validTag(work.series)) &&
    ['language', 'chapters', 'publishDate'].every(key =>
      work.stats[key] == null || typeof work.stats[key] === 'string') &&
    ['hits', 'comments', 'bookmarks'].every(key =>
      work.stats[key] == null || Number.isFinite(work.stats[key])));
}

export function totals(works: WorkData[]) {
  let count = 0;
  let words = 0;
  let visits = 0;
  for (const work of works) {
    if (isDeletedWork(work)) continue;
    count++;
    words += work.stats.wordCount;
    visits += work.userStats.visits;
  }
  return { count, words, visits };
}

function countItem(items: Map<string, Ranking>, name: string, url: string | null) {
  const previous = items.get(name);
  if (!previous) items.set(name, { name, url, count: 1 });
  else {
    previous.count++;
    // A shared display name must not send readers to an arbitrary profile.
    if (previous.url !== url) previous.url = null;
  }
}

function ranked(items: Map<string, Ranking>, limit: number) {
  return [...items.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}

export function generateStats(works: WorkData[]): StatSummary {
  const authors = new Map<string, Ranking>();
  const fandoms = new Map<string, Ranking>();
  const relationships = new Map<string, Ranking>();
  const tags = new Map<string, Ranking>();
  let mostVisitedWork: WorkData | undefined;
  for (const work of works) {
    if (isDeletedWork(work)) continue;
    countItem(authors, work.author, work.authorUrl);
    work.fandoms.forEach(item => countItem(fandoms, item.name, item.url));
    work.tags.relationships.forEach(item => countItem(relationships, item.name, item.url));
    work.tags.freeforms.forEach(item => countItem(tags, item.name, item.url));
    if (!mostVisitedWork || work.userStats.visits > mostVisitedWork.userStats.visits) mostVisitedWork = work;
  }
  const { count, words, visits } = totals(works);
  return {
    totalWorks: count,
    totalAuthors: authors.size,
    totalWordCount: words,
    averageWordCount: count ? Math.round(words / count) : 0,
    totalVisits: visits,
    mostVisitedWork,
    topAuthors: ranked(authors, 33),
    topFandoms: ranked(fandoms, 30),
    topRelationships: ranked(relationships, 34),
    topFreeformTags: ranked(tags, 34),
  };
}

// Generate chart data from works
export const generateChartData = (works: WorkData[]): Record<string, ChartData> => {
  // Filter out deleted works for clean visualizations
  const validWorks = works.filter(work => !isDeletedWork(work));
  
  if (validWorks.length === 0) {
    return {
      fandomDistribution: {
        labels: [],
        datasets: [{
          label: 'Fandoms',
          data: [],
          backgroundColor: []
        }]
      },
      wordCountDistribution: {
        labels: [],
        datasets: [{
          label: 'Word Count',
          data: [],
          backgroundColor: ''
        }]
      },
      ratingDistribution: {
        labels: [],
        datasets: [{
          label: 'Ratings',
          data: [],
          backgroundColor: []
        }]
      },
      categoryDistribution: {
        labels: [],
        datasets: [{
          label: 'Categories',
          data: [],
          backgroundColor: []
        }]
      }
    };
  }
  
  // Fandom distribution - count works by fandom
  const fandomCounts: Record<string, number> = Object.create(null);
  validWorks.forEach(work => {
    work.fandoms.forEach(fandom => {
      fandomCounts[fandom.name] = (fandomCounts[fandom.name] || 0) + 1;
    });
  });
  
  // Sort and take top 10 fandoms
  const topFandoms = Object.entries(fandomCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  
  // Word count distribution - group works by word count range
  const wordCountRanges = {
    '< 1K': 0,
    '1K-5K': 0,
    '5K-10K': 0,
    '10K-25K': 0,
    '25K-50K': 0,
    '50K-100K': 0,
    '100K+': 0
  };
  
  validWorks.forEach(work => {
    const wordCount = work.stats.wordCount;
    if (wordCount < 1000) {
      wordCountRanges['< 1K']++;
    } else if (wordCount < 5000) {
      wordCountRanges['1K-5K']++;
    } else if (wordCount < 10000) {
      wordCountRanges['5K-10K']++;
    } else if (wordCount < 25000) {
      wordCountRanges['10K-25K']++;
    } else if (wordCount < 50000) {
      wordCountRanges['25K-50K']++;
    } else if (wordCount < 100000) {
      wordCountRanges['50K-100K']++;
    } else {
      wordCountRanges['100K+']++;
    }
  });
  
  // Rating distribution
  const ratingCounts: Record<string, number> = Object.create(null);
  validWorks.forEach(work => {
    ratingCounts[work.rating] = (ratingCounts[work.rating] || 0) + 1;
  });
  
  // Prepare chart colors
  const fandomColors = [
    '#ac3339', '#487d90', '#dba84e', '#638c70', '#77629c',
    '#de8053', '#8caa52', '#ca6880', '#88705f', '#4262a1'
  ];
  
  const ratingColors = {
    'General Audiences': '#549870',
    'Teen And Up Audiences': '#c7a030',
    'Mature': '#e28642',
    'Explicit': '#c94444',
    'Not Rated': '#888888'
  };

  const categoryCountMap: Record<string, number> = Object.create(null);
  for (const work of validWorks) {
    for (const category of new Set(work.category.split(',').map(value => value.trim()))) {
      const key = !category || /^(unknown|no category)$/i.test(category) ? 'No Category' : category;
      categoryCountMap[key] = (categoryCountMap[key] || 0) + 1;
    }
  }

  // Filter out categories with zero counts
  const filteredCategories = Object.entries(categoryCountMap)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);
    
  // Category-specific colors
  const categoryColors = {
    'M/M': '#36A2EB', // Blue
    'F/F': '#FF6384', // Pink
    'F/M': '#FFCE56', // Yellow
    'Gen': '#4BC0C0', // Teal
    'Multi': '#9966FF', // Purple
    'Other': '#FF9F40', // Orange
    'No Category': '#BBBBBB', // Gray
  };
    
  // Build chart data objects
  return {
    fandomDistribution: {
      labels: topFandoms.map(([name]) => name),
      datasets: [{
        label: 'Works per Fandom',
        data: topFandoms.map(([, count]) => count),
        backgroundColor: fandomColors.slice(0, topFandoms.length)
      }]
    },
    wordCountDistribution: {
      labels: Object.keys(wordCountRanges),
      datasets: [{
        label: 'Number of Works',
        data: Object.values(wordCountRanges),
        backgroundColor: '#b34444'
      }]
    },
    ratingDistribution: {
      labels: Object.keys(ratingCounts),
      datasets: [{
        label: 'Works by Rating',
        data: Object.values(ratingCounts),
        backgroundColor: Object.keys(ratingCounts).map(rating => 
          ratingColors[rating as keyof typeof ratingColors] || '#9966FF'
        )
      }]
    },
    categoryDistribution: {
      labels: filteredCategories.map(([name]) => name),
      datasets: [{
        label: 'Work Categories',
        data: filteredCategories.map(([, count]) => count),
        backgroundColor: filteredCategories.map(([name]) => 
          categoryColors[name as keyof typeof categoryColors] || '#999999'
        )
      }]
    }
  };
};
