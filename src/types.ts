export interface FeedConfig {
  name: string;
  link: string;
  topic: string;
  lastFetched?: Date;
}

export interface Article {
  title: string;
  description: string;
  link: string;
  pubDate: Date;
  feed: string;
  content?: string;
}

export interface FeedData {
  title: string;
  description: string;
  items: Array<{
    title: string;
    description: string;
    link: string;
    pubDate: string;
    content?: string;
  }>;
}