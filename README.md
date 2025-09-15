# Daily Feed MCP

A Model Context Protocol (MCP) server for RSS feed aggregation and intelligent summarization.

## Features

- **RSS/Atom Feed Support**: Parse and monitor multiple RSS and Atom feeds
- **Intelligent Filtering**: Filter articles based on your interests and keywords
- **Smart Summarization**: Generate markdown summaries with trending topics and key insights
- **MCP Integration**: Works seamlessly with Claude Desktop and other MCP clients

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Build the project**:
   ```bash
   npm run build
   ```

3. **Start the MCP server**:
   ```bash
   npm start
   ```

## MCP Tools

The server provides these tools via the Model Context Protocol:

- `add_feed` - Add an RSS feed URL to monitor
- `list_feeds` - List all configured RSS feeds
- `remove_feed` - Remove an RSS feed
- `fetch_latest` - Fetch latest articles from all feeds
- `summarize_feed` - Get a personalized summary based on your interests

## Configuration

Feeds are stored in a `feeds.json` file in the project root. You can manage feeds through the MCP tools or edit this file directly.

Example `feeds.json`:
```json
[
  {
    "url": "https://example.com/rss.xml",
    "name": "Example Blog",
    "lastFetched": "2023-12-07T10:30:00.000Z"
  }
]
```

## Integration with Claude Desktop

Add this server to your Claude Desktop configuration to use it as an MCP tool. The server communicates via stdio and integrates seamlessly with Claude's capabilities.