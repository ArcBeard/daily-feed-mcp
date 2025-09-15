# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Daily Feed MCP is a Model Context Protocol (MCP) server that aggregates RSS feeds and provides intelligent summarization of articles based on user interests. The tool allows you to add multiple RSS feeds, fetch recent articles, and get personalized summaries.

## Development Commands

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run in development mode (watch mode)
npm run dev

# Start the MCP server
npm start

# Lint the code
npm run lint

# Run tests
npm test
```

## Architecture

The project follows a modular MCP server architecture:

- **`src/index.ts`** - Main MCP server entry point with tool definitions
- **`src/feed-manager.ts`** - Core RSS feed management (fetch, parse, store)
- **`src/summarizer.ts`** - Article analysis and summarization logic
- **`src/types.ts`** - TypeScript interfaces and types

### Key Components

1. **RSSFeedManager**: Handles RSS/Atom feed parsing using fast-xml-parser, supports both RSS and Atom formats
2. **FeedSummarizer**: Analyzes articles for relevance based on user interests and generates markdown summaries
3. **MCP Tools**: Five main tools exposed via the protocol:
   - `add_feed` - Add RSS feed URLs with optional names
   - `list_feeds` - Show configured feeds
   - `remove_feed` - Remove feeds from configuration
   - `fetch_latest` - Get recent articles from all feeds
   - `summarize_feed` - Generate personalized summaries based on interests

### Data Storage

- Feed configuration stored in `feeds.json` in the project root
- No database required - uses local JSON file storage

## MCP Integration

This server integrates with Claude Desktop or other MCP clients. The server communicates via stdio and provides structured tools for RSS feed management and content summarization.