// src/types/AO3Types.ts
export interface WorkData {
    id: string;
    pageNumber: number;
    title: string;
    url: string | null;
    author: string;
    authorUrl: string | null;
    fandoms: Array<{
      name: string;
      url: string;
    }>;
    rating: string;
    warning: string;
    category: string;
    completion: string;
    summary: string;
    tags: {
      warnings: Array<{
        name: string;
        url: string;
      }>;
      relationships: Array<{
        name: string;
        url: string;
      }>;
      characters: Array<{
        name: string;
        url: string;
      }>;
      freeforms: Array<{
        name: string;
        url: string;
      }>;
    };
    stats: {
      wordCount: number;
      chapters: string;
      kudos: number;
      comments: number;
      bookmarks: number;
      hits: number;
      language: string;
      publishDate: string;
    };
    userStats: {
      lastVisited: string;
      visits: number;
    };
    series: {
      name: string;
      url: string;
      part: string;
    } | null;
  }

export interface Ranking {
  name: string;
  count: number;
  url?: string | null;
}

export interface StatSummary {
  totalWorks: number;
  totalAuthors: number;
  totalWordCount: number;
  averageWordCount: number;
  totalVisits: number;
  mostVisitedWork?: WorkData;
  topAuthors: Ranking[];
  topFandoms: Ranking[];
  topRelationships: Ranking[];
  topFreeformTags: Ranking[];
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string[] | string;
    borderColor?: string[] | string;
    borderWidth?: number;
  }[];
}
