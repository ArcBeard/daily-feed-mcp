# Daily Feed MCP

A Model Context Protocol (MCP) server for RSS feed aggregation and intelligent summarization.

## Managing Your Feeds

This project comes pre-configured with 25+ RSS feeds organized by topic. You can manage feeds in two ways:

### Option 1: Direct File Editing (Recommended)
Edit the `feeds.json` file directly to add, remove, or modify feeds:

```json
[
  {
    "name": "Example Blog",
    "link": "https://example.com/rss.xml",
    "topic": "Technology"
  }
]
```

### Option 2: MCP Tools
Use the MCP tools to manage feeds programmatically:
- `add_feed` - Add a new RSS feed
- `remove_feed` - Remove an existing feed
- `list_feeds` - View all configured feeds

**Note**: Changes made via MCP tools will modify the `feeds.json` file automatically.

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

## Claude Desktop Setup

### Step 1: Build the Project

First, ensure the project is built and ready:

```bash
git clone <your-repo-url>
cd daily-feed-mcp
npm install
npm run build
```

### Step 2: Configure Claude Desktop

Add the MCP server to your Claude Desktop configuration file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "daily-feed": {
      "command": "node",
      "args": ["/full/path/to/daily-feed-mcp/dist/index.js"],
      "env": {}
    }
  }
}
```

**Important**: Replace `/full/path/to/daily-feed-mcp/` with the actual absolute path to your project directory.

### Step 3: Restart Claude Desktop

After updating the config file, completely restart Claude Desktop to load the new MCP server.

### Step 4: Test the Integration

Try these commands in Claude Desktop:

- `List my RSS feeds`
- `Fetch latest articles from all feeds`
- `Summarize my daily feed for Neovim topics`
- `Get a summary of AI Development articles from the last 48 hours`

### Troubleshooting

If the MCP server doesn't load:

1. **Check the path** - Ensure the absolute path in your config is correct
2. **Verify build** - Run `npm run build` and confirm `dist/index.js` exists
3. **Check logs** - Look for error messages in Claude Desktop's developer console
4. **Test manually** - Try running `node dist/index.js` to see if there are any errors

The server communicates via stdio and integrates seamlessly with Claude's capabilities once properly configured.