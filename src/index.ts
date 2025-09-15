#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { RSSFeedManager } from './feed-manager.js';
import { FeedSummarizer } from './summarizer.js';

const server = new Server(
  {
    name: 'daily-feed-mcp',
    version: '1.0.0',
  }
);

const feedManager = new RSSFeedManager();
const summarizer = new FeedSummarizer();

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'add_feed',
        description: 'Add an RSS feed URL to monitor',
        inputSchema: {
          type: 'object',
          properties: {
            link: {
              type: 'string',
              description: 'RSS feed URL to add',
            },
            name: {
              type: 'string',
              description: 'Optional name for the feed',
            },
            topic: {
              type: 'string',
              description: 'Optional topic/category for the feed',
            },
          },
          required: ['link'],
        },
      },
      {
        name: 'list_feeds',
        description: 'List all configured RSS feeds',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'remove_feed',
        description: 'Remove an RSS feed',
        inputSchema: {
          type: 'object',
          properties: {
            link: {
              type: 'string',
              description: 'RSS feed URL to remove',
            },
          },
          required: ['link'],
        },
      },
      {
        name: 'fetch_latest',
        description: 'Fetch latest articles from all feeds',
        inputSchema: {
          type: 'object',
          properties: {
            limit: {
              type: 'number',
              description: 'Maximum number of articles per feed (default: 10)',
            },
          },
        },
      },
      {
        name: 'summarize_feed',
        description: 'Get a summary of interesting articles from feeds',
        inputSchema: {
          type: 'object',
          properties: {
            interests: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of topics/keywords you are interested in',
            },
            topics: {
              type: 'array',
              items: { type: 'string' },
              description: 'List of feed topics to filter by (e.g., "Neovim", "AI Development")',
            },
            hours: {
              type: 'number',
              description: 'Number of hours back to look for articles (default: 24)',
            },
          },
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'add_feed': {
        const { link, name: feedName, topic } = args as { link: string; name?: string; topic?: string };
        await feedManager.addFeed(link, feedName, topic);
        return {
          content: [
            {
              type: 'text',
              text: `Successfully added feed: ${feedName || link}`,
            },
          ],
        };
      }

      case 'list_feeds': {
        const feeds = await feedManager.listFeeds();
        return {
          content: [
            {
              type: 'text',
              text: `Configured feeds:\n${feeds
                .map((f) => `- [${f.topic}] ${f.name}: ${f.link}`)
                .join('\n')}`,
            },
          ],
        };
      }

      case 'remove_feed': {
        const { link } = args as { link: string };
        await feedManager.removeFeed(link);
        return {
          content: [
            {
              type: 'text',
              text: `Successfully removed feed: ${link}`,
            },
          ],
        };
      }

      case 'fetch_latest': {
        const { limit = 10 } = args as { limit?: number };
        const articles = await feedManager.fetchLatestArticles(limit);
        return {
          content: [
            {
              type: 'text',
              text: `Found ${articles.length} articles:\n${articles
                .map(
                  (a) =>
                    `- [${a.feed}] ${a.title} (${new Date(
                      a.pubDate
                    ).toLocaleDateString()})`
                )
                .join('\n')}`,
            },
          ],
        };
      }

      case 'summarize_feed': {
        const { interests = [], topics = [], hours = 24 } = args as {
          interests?: string[];
          topics?: string[];
          hours?: number;
        };
        const summary = await summarizer.summarizeForInterests(
          interests,
          topics,
          hours
        );
        return {
          content: [
            {
              type: 'text',
              text: summary,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Daily Feed MCP server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});