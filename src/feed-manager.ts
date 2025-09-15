import { XMLParser } from 'fast-xml-parser';
import fetch from 'node-fetch';
import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { FeedConfig, Article, FeedData } from './types.js';

export class RSSFeedManager {
  private configPath: string;
  private parser: XMLParser;

  constructor() {
    // Get the directory where this module is located
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    // Go up one level from dist/ to project root
    const projectRoot = dirname(__dirname);
    this.configPath = join(projectRoot, 'feeds.json');
    this.parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
    });
  }

  async addFeed(link: string, name?: string, topic?: string): Promise<void> {
    const feeds = await this.loadConfig();

    // Validate the feed by fetching it
    await this.fetchFeed(link);

    const feedName = name || this.extractFeedName(link);
    const feedTopic = topic || 'General';
    feeds.push({
      name: feedName,
      link,
      topic: feedTopic,
      lastFetched: new Date(),
    });

    await this.saveConfig(feeds);
  }

  async removeFeed(link: string): Promise<void> {
    const feeds = await this.loadConfig();
    const filteredFeeds = feeds.filter(feed => feed.link !== link);

    if (filteredFeeds.length === feeds.length) {
      throw new Error(`Feed not found: ${link}`);
    }

    await this.saveConfig(filteredFeeds);
  }

  async listFeeds(): Promise<FeedConfig[]> {
    return await this.loadConfig();
  }

  async fetchLatestArticles(limit: number = 10): Promise<Article[]> {
    const feeds = await this.loadConfig();
    const allArticles: Article[] = [];

    for (const feed of feeds) {
      try {
        const feedData = await this.fetchFeed(feed.link);
        const articles = this.parseFeedToArticles(feedData, feed.name, limit);
        allArticles.push(...articles);
      } catch (error) {
        console.error(`Error fetching feed ${feed.name}:`, error);
      }
    }

    // Sort by publication date, newest first
    return allArticles.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  }

  async getArticlesSince(hours: number): Promise<Article[]> {
    const feeds = await this.loadConfig();
    const cutoffDate = new Date(Date.now() - hours * 60 * 60 * 1000);
    const allArticles: Article[] = [];

    for (const feed of feeds) {
      try {
        const feedData = await this.fetchFeed(feed.link);
        const articles = this.parseFeedToArticles(feedData, feed.name);
        const recentArticles = articles.filter(article => article.pubDate > cutoffDate);
        allArticles.push(...recentArticles);
      } catch (error) {
        console.error(`Error fetching feed ${feed.name}:`, error);
      }
    }

    return allArticles.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
  }

  private async fetchFeed(url: string): Promise<FeedData> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch feed: ${response.statusText}`);
    }

    const xmlText = await response.text();
    const parsed = this.parser.parse(xmlText);

    // Handle both RSS and Atom feeds
    const feedData = parsed.rss?.channel || parsed.feed;
    if (!feedData) {
      throw new Error('Invalid RSS/Atom feed format');
    }

    // Normalize the structure
    const items = feedData.item || feedData.entry || [];
    const itemsArray = Array.isArray(items) ? items : [items];

    return {
      title: feedData.title || 'Unknown Feed',
      description: feedData.description || feedData.subtitle || '',
      items: itemsArray.map((item: any) => ({
        title: item.title || 'No Title',
        description: item.description || item.summary || '',
        link: item.link?.['@_href'] || item.link || '',
        pubDate: item.pubDate || item.published || item.updated || new Date().toISOString(),
        content: item['content:encoded'] || item.content?.['#text'] || item.content || '',
      })),
    };
  }

  private parseFeedToArticles(feedData: FeedData, feedName: string, limit?: number): Article[] {
    const items = limit ? feedData.items.slice(0, limit) : feedData.items;

    return items.map(item => ({
      title: item.title,
      description: item.description,
      link: item.link,
      pubDate: new Date(item.pubDate),
      feed: feedName,
      content: item.content,
    }));
  }

  private extractFeedName(link: string): string {
    try {
      const hostname = new URL(link).hostname;
      return hostname.replace('www.', '');
    } catch {
      return link;
    }
  }

  private async loadConfig(): Promise<FeedConfig[]> {
    try {
      const data = await fs.readFile(this.configPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  private async saveConfig(feeds: FeedConfig[]): Promise<void> {
    await fs.writeFile(this.configPath, JSON.stringify(feeds, null, 2));
  }
}