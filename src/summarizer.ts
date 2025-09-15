import { Article } from './types.js';
import { RSSFeedManager } from './feed-manager.js';

export class FeedSummarizer {
  private feedManager: RSSFeedManager;

  constructor() {
    this.feedManager = new RSSFeedManager();
  }

  async summarizeForInterests(interests: string[], topics: string[] = [], hours: number = 24): Promise<string> {
    const articles = await this.feedManager.getArticlesSince(hours);

    if (articles.length === 0) {
      return `No articles found in the last ${hours} hours.`;
    }

    // Filter articles based on feed topics first
    let filteredArticles = articles;
    if (topics.length > 0) {
      const feeds = await this.feedManager.listFeeds();
      const feedsByTopic = feeds.filter(feed =>
        topics.some(topic => feed.topic.toLowerCase().includes(topic.toLowerCase()))
      );
      const feedNames = new Set(feedsByTopic.map(feed => feed.name));
      filteredArticles = articles.filter(article => feedNames.has(article.feed));
    }

    // Then filter by interests/keywords
    const relevantArticles = this.filterByInterests(filteredArticles, interests);

    if (relevantArticles.length === 0 && (interests.length > 0 || topics.length > 0)) {
      let filterText = '';
      if (topics.length > 0) filterText += `topics (${topics.join(', ')})`;
      if (interests.length > 0) {
        if (filterText) filterText += ' and ';
        filterText += `interests (${interests.join(', ')})`;
      }
      return `No articles matching your ${filterText} found in the last ${hours} hours.\n\nFound ${filteredArticles.length} articles in selected topics, ${articles.length} total articles.`;
    }

    const articlesToSummarize = (interests.length > 0 || topics.length > 0) ? relevantArticles : articles.slice(0, 20);

    return this.generateSummary(articlesToSummarize, interests, topics, hours);
  }

  private filterByInterests(articles: Article[], interests: string[]): Article[] {
    if (interests.length === 0) {
      return articles;
    }

    const interestKeywords = interests.map(interest => interest.toLowerCase());

    return articles.filter(article => {
      const searchText = `${article.title} ${article.description} ${article.content || ''}`.toLowerCase();

      return interestKeywords.some(keyword =>
        searchText.includes(keyword)
      );
    });
  }

  private generateSummary(articles: Article[], interests: string[], topics: string[], hours: number): string {
    const groupedByFeed = this.groupArticlesByFeed(articles);

    let summary = `# Daily Feed Summary (Last ${hours} hours)\n\n`;

    if (topics.length > 0 || interests.length > 0) {
      summary += '**Filters applied:**\n';
      if (topics.length > 0) {
        summary += `- Topics: ${topics.join(', ')}\n`;
      }
      if (interests.length > 0) {
        summary += `- Keywords: ${interests.join(', ')}\n`;
      }
      summary += '\n';
    }

    summary += `**Total articles:** ${articles.length}\n`;
    summary += `**Feeds:** ${Object.keys(groupedByFeed).length}\n\n`;

    // Top stories section
    summary += `## 📰 Recent Articles\n\n`;

    const topArticles = articles.slice(0, 10);
    for (const article of topArticles) {
      summary += `### [${article.feed}] ${article.title}\n`;
      summary += `🔗 ${article.link}\n`;
      summary += `📅 ${article.pubDate.toLocaleString()}\n`;

      if (article.description) {
        const cleanDescription = this.cleanText(article.description);
        summary += `${cleanDescription.substring(0, 200)}${cleanDescription.length > 200 ? '...' : ''}\n`;
      }
      summary += '\n';
    }

    // Feed breakdown
    if (Object.keys(groupedByFeed).length > 1) {
      summary += `## 📊 By Feed\n\n`;

      for (const [feedName, feedArticles] of Object.entries(groupedByFeed)) {
        summary += `**${feedName}**: ${feedArticles.length} articles\n`;
      }
    }

    // Keywords analysis
    const keywords = this.extractKeywords(articles);
    if (keywords.length > 0) {
      summary += `\n## 🏷️ Trending Topics\n\n`;
      summary += keywords.slice(0, 10).map(kw => `- ${kw.word} (${kw.count})`).join('\n');
    }

    return summary;
  }

  private groupArticlesByFeed(articles: Article[]): Record<string, Article[]> {
    return articles.reduce((groups, article) => {
      const feed = article.feed;
      if (!groups[feed]) {
        groups[feed] = [];
      }
      groups[feed].push(article);
      return groups;
    }, {} as Record<string, Article[]>);
  }

  private cleanText(text: string): string {
    // Remove HTML tags and decode HTML entities
    return text
      .replace(/<[^>]*>/g, '')
      .replace(/&[^;]+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private extractKeywords(articles: Article[]): Array<{word: string, count: number}> {
    const wordCounts = new Map<string, number>();

    // Common stop words to ignore
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
      'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those'
    ]);

    for (const article of articles) {
      const text = `${article.title} ${article.description}`.toLowerCase();
      const words = text.match(/\b[a-z]{3,}\b/g) || [];

      for (const word of words) {
        if (!stopWords.has(word)) {
          wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
        }
      }
    }

    return Array.from(wordCounts.entries())
      .map(([word, count]) => ({ word, count }))
      .filter(item => item.count > 1)
      .sort((a, b) => b.count - a.count);
  }
}