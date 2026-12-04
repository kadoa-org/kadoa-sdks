# Kadoa SDK for Node.js

Official Node.js/TypeScript SDK for the Kadoa API, providing easy integration with Kadoa's web data extraction platform.

## Installation

```bash
npm install @kadoa/node-sdk
# or
yarn add @kadoa/node-sdk
# or
pnpm add @kadoa/node-sdk
```

## Quick Start

```typescript
import { KadoaClient } from '@kadoa/node-sdk';

const client = new KadoaClient({
  apiKey: 'your-api-key'
});

// Default extraction targets the main entity on the page
const result = await client.extraction.run({
  urls: ['https://example.com/products'],
  name: 'Product Extraction'
});

console.log(`Extracted ${result.data?.length} items`);
// Output: Extracted 25 items
```

## One-off page scraping

Workspaces with the Scrape API capability can fetch a single page as compact markdown or raw HTML without creating a workflow:

```typescript
const { features } = await client.user.getFeatures();

if (features.scrape) {
  const page = await client.scrape.fetch({
    url: 'https://example.com',
    format: 'markdown',
  });

  console.log(page.content);
}
```

Smart fetch and proxy routing are used by default. If a failed response explicitly recommends the anti-bot tier, retry with `proxy: 'stealth'`. Use `format: 'html'` when raw source is required. For structured extraction, recurring runs, or monitoring, use a workflow instead.

## Extraction Methods

### Default Extraction

The simplest way to extract data. By default, the SDK targets the main entity on the page:

```typescript
const result = await client.extraction.run({
  urls: ['https://example.com'],
  name: 'My Extraction'
});

// Returns:
// {
//   workflowId: "abc123",
//   workflow: { id: "abc123", state: "FINISHED", ... },
//   data: [
//     { title: "Item 1", price: "$10" },
//     { title: "Item 2", price: "$20" }
//   ],
//   pagination: { page: 1, totalPages: 3, hasMore: true }
// }
```

**When to use:** Quick extractions, exploratory data gathering, or when you don't know the exact schema yet.

### Builder API (Custom Schemas)

Define exactly what data you want to extract using the fluent builder pattern. The builder derives a schema-aware prompt from the entity and fields you specify:

```typescript
const extraction = await client.extract({
  urls: ['https://example.com/products'],
  name: 'Product Extraction',
  extraction: builder => builder
    .schema('Product')
    .field('title', 'Product name', 'STRING', { example: 'Laptop' })
    .field('price', 'Product price', 'CURRENCY')
    .field('inStock', 'Stock status', 'BOOLEAN')
    .field('rating', 'Star rating', 'NUMBER')
}).create();

// Run extraction
const result = await extraction.run();
const data = await result.fetchData({});

// Returns:
// {
//   data: [
//     { title: "Dell XPS", price: "$999", inStock: true, rating: 4.5 },
//     { title: "MacBook", price: "$1299", inStock: false, rating: 4.8 }
//   ],
//   pagination: { ... }
// }
```

**When to use:** Production applications, consistent schema requirements, data quality checks.

#### Builder Patterns

**Raw Content Extraction**

Add convenience fields for raw page artifacts to the extraction schema:

```typescript
// Single format
extraction: builder => builder.raw('markdown')

// Multiple formats
extraction: builder => builder.raw(['html', 'markdown', 'url'])
```

**Classification Fields**

Categorize content into predefined labels:

```typescript
extraction: builder => builder
  .schema('Article')
  .classify('sentiment', 'Content sentiment', [
    { title: 'Positive', definition: 'Optimistic or favorable tone' },
    { title: 'Negative', definition: 'Critical or unfavorable tone' },
    { title: 'Neutral', definition: 'Balanced or objective tone' }
  ])
```

**Hybrid Extraction**

Combine structured fields with raw content:

```typescript
extraction: builder => builder
  .schema('Product')
  .field('title', 'Product name', 'STRING', { example: 'Item' })
  .field('price', 'Product price', 'CURRENCY')
  .raw('html')  // Include raw HTML alongside structured fields
```

**Reference Existing Schema**

Reuse a previously defined schema:

```typescript
extraction: builder => builder.useSchema('schema-id-123')
```

### Real-time Monitoring

Monitor websites continuously and receive live updates when data changes.

**Setup:**

```typescript
const client = new KadoaClient({ apiKey: 'your-api-key' });
const realtime = await client.connectRealtime();

// Verify connection
if (client.isRealtimeConnected()) {
  console.log('Connected to real-time updates');
}
```

**Create a monitor:**

```typescript
const monitor = await client
  .extract({
    urls: ['https://example.com/products'],
    name: 'Price Monitor',
    extraction: schema =>
      schema
        .entity('Product')
        .field('name', 'Product name', 'STRING')
        .field('price', 'Current price', 'MONEY'),
  })
  .setInterval({ interval: 'REAL_TIME' })
  .create();

// Wait for monitor to start
await monitor.waitForReady();

// Handle updates
realtime.onEvent((event) => {
  if (event.workflowId === monitor.workflowId) {
    console.log('Update:', event.data);
  }
});
```

**Requirements:**
- API key (personal or team)
- Call `await client.connectRealtime()` before subscribing to events
- Notifications enabled for at least one channel (Webhook, Email, or Slack)

**When to use:** Price tracking, inventory monitoring, live content updates.

### Working with Results

**Fetch Specific Page**

```typescript
const page = await client.extraction.fetchData({
  workflowId: 'workflow-id',
  page: 2,
  limit: 50
});
```

**Iterate Through All Pages**

```typescript
for await (const page of client.extraction.fetchDataPages({
  workflowId: 'workflow-id'
})) {
  console.log(`Processing ${page.data.length} items`);
  // Process page.data
}
```

**Fetch All Data at Once**

```typescript
const allData = await client.extraction.fetchAllData({
  workflowId: 'workflow-id'
});

console.log(`Total items: ${allData.length}`);
```

### Advanced Workflow Control

For scheduled extractions, monitoring, and notifications:

```typescript
const extraction = await client.extract({
  urls: ['https://example.com'],
  name: 'Scheduled Extraction',
  extraction: builder => builder
    .schema('Product')
    .field('title', 'Product name', 'STRING', { example: 'Item' })
    .field('price', 'Price', 'CURRENCY')
})
.setInterval({ interval: 'DAILY' })  // Schedule: HOURLY, DAILY, WEEKLY, MONTHLY
.withNotifications({
  events: 'all',
  channels: { WEBSOCKET: true }
})
.bypassPreview()  // Skip approval step
.create();

const result = await extraction.run();
```

## Notification destinations and recipient edits

Add an address while preserving the other destinations on an event:

```typescript
await client.notification.configure({
  workflowId: "workflow-id",
  events: ["workflow_data_change"],
  channels: { EMAIL: { recipients: ["example@gmail.com"] } },
});
```

Setup reuses matching delivery destinations, creates missing ones, preserves disabled
settings, and verifies the saved bindings. Workspace setup uses workspace settings
only. Existing email groups cover an address only on events already using that group.

Resolve a channel without attaching it, or replace a setting's full channel list:

```typescript
const { channel, reused } = await client.notification.channels.resolveChannel(
  "EMAIL", { config: { recipients: ["maxime@example.com"] } },
);
const [setting] = await client.notification.settings.listSettings({
  workflowId: "workflow-id", eventType: "workflow_data_change",
});
const observed = setting.channels?.flatMap(c => c.id ? [c.id] : []) ?? [];
await client.notification.settings.updateSettings(setting.id!, {
  channelIds: observed.filter(id => id !== "raymond-channel-id").concat(channel.id!),
  expectedChannelIds: observed,
});
```

The backend rejects a stale `expectedChannelIds` set with HTTP 409. Read again before
retrying. Low-level `updateSettings` returns the write response; read the setting to
verify completion. Keep shared group channels unchanged and replace only the intended
setting's bindings. A multi-event setup can partially apply before a later error;
inspect settings after a failed or uncertain request before retrying.

Channel resolution follows the backend's complete delivery configuration: normalized
email recipient sets and sender, webhook URL/method/authentication, and all Slack
configuration except its display name when a channel ID is present. Concurrent creation deduplication requires
the companion backend notification changes from KAD-32318.

### Migration notes for the next minor release

- `setupForWorkspace` now adds missing destinations and can be repeated when workspace
  settings already exist; it no longer rejects every existing workspace setting.
- Setup and `resolveChannel` match delivery configuration rather than display names.
  A shared name no longer causes reuse of a different destination.
- Omitted setup names derive from the destination as `kadoa-<type>-<hash>`. Name
  collisions receive an available suffix. `DEFAULT_CHANNEL_NAME` remains the default
  for low-level `createChannel`, which is separate from setup and resolution.
- A multi-recipient setup `EMAIL` request resolves one channel per address. For
  `name: "desk"`, a newly created first destination uses `desk`, and later destinations
  use `desk-<hash>` or an available numbered suffix. An explicitly created email group
  remains a group; existing group coverage is preserved on events already using it.
- `setupChannels` resolves detached team destinations and no longer accepts the unused
  `workflowId` option. Pass `preferredChannelIds` for event-local group coverage; use
  `setupForWorkflow` or `configure` to bind destinations to a workflow.
- Blank workflow IDs are rejected, and repeated event names are processed once.
  Readback failures after a successful write report `details.outcome = "applied_unverified"`
  and `details.settingId`; inspect that setting before retrying.

These changes require the next **minor** Node SDK release. The feature commit is
handled by Release Please; version files are updated by its release PR. No SDK
publication is implied by merging this implementation PR.

## Data Quality Rules

Per-field rules run at the end of every workflow run. Set them for the fields you care about; other fields keep their rules:

```typescript
const workflowId = "your-workflow-id";
const edited = { editedBy: "user", editedAt: new Date().toISOString() } as const;

await client.dataQuality.upsertRules(workflowId, {
  title: {
    kind: "STRING",
    presence: { target: 100, ...edited },
    maxLength: { value: 120, ...edited },
  },
  price: {
    kind: "NUMBER",
    minimum: { value: 0, ...edited },
  },
});

const rules = await client.dataQuality.getRules(workflowId); // null when none
await client.dataQuality.deleteFieldRules(workflowId, "price");
```

## Configuration

### Basic Setup

```typescript
const client = new KadoaClient({
  apiKey: 'your-api-key',
  timeout: 30000,  // optional, in ms
  checkForUpdates: false  // optional, skip the npm version check (recommended for servers)
});
```

### Environment Variables

```typescript
import { KadoaClient } from '@kadoa/node-sdk';
import { config } from 'dotenv';

config();

const client = new KadoaClient({
  apiKey: process.env.KADOA_API_KEY!
});
```

### User Bearer Auth (Frontend / Per-User Context)

Use a JWT (e.g. Supabase session token) instead of a team API key when the
SDK should act as the signed-in human user. Pass `bearerToken` as a string,
or as a function returning the current token — the function runs on each
request, so a refreshed token is picked up automatically without
reconstructing the client.

```typescript
// Static token
const client = new KadoaClient({ bearerToken: session.access_token });

// Lazy — recommended for frontend integrations with refresh
const client = new KadoaClient({
  bearerToken: async () => {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? '';
  },
});
```

**API key vs Bearer token:** use a team API key (`tk-...`) for backend
service accounts or scripts that act on behalf of a team. Use a bearer
token (user JWT) when the SDK runs in a logged-in user context (frontend,
CLI under user login) and requests should authenticate as that user.

### WebSocket & Realtime Events

Enable realtime notifications using an API key:

```typescript
const client = new KadoaClient({ apiKey: 'your-api-key' });
const realtime = await client.connectRealtime();

// Listen to events
realtime.onEvent((event) => {
  console.log('Event:', event);
});

// Use with extractions
const extraction = await client.extract({
  urls: ['https://example.com'],
  name: 'Monitored Extraction',
  extraction: builder => builder.raw('markdown')
})
.withNotifications({
  events: 'all',
  channels: { WEBSOCKET: true }
})
.create();
```

The SDK automatically reconnects when the realtime service drains a socket during deploys. If the server provides `_cursor` values, the client resumes with `lastCursor` on the replacement subscribe and suppresses overlapping duplicate deliveries by `event.id`.

**Connection control:**

```typescript
const realtime = client.connectRealtime();      // Connect manually
const connected = client.isRealtimeConnected(); // Check status
client.disconnectRealtime();                    // Disconnect
```

## Error Handling

```typescript
import { KadoaClient, KadoaSdkException, KadoaHttpException } from '@kadoa/node-sdk';

try {
  const result = await client.extraction.run({
    urls: ['https://example.com']
  });
} catch (error) {
  if (error instanceof KadoaHttpException) {
    console.error('API Error:', error.message);
    console.error('Status:', error.httpStatus);
  } else if (error instanceof KadoaSdkException) {
    console.error('SDK Error:', error.message);
    console.error('Code:', error.code);
  }
}
```

## Debugging

Enable debug logs using the `DEBUG` environment variable:

```bash
# All SDK logs
DEBUG=kadoa:* node app.js

# Specific modules
DEBUG=kadoa:extraction node app.js
DEBUG=kadoa:http node app.js
DEBUG=kadoa:client,kadoa:extraction node app.js
```

## More Examples

See the [examples directory](https://github.com/kadoa-org/kadoa-sdks/tree/main/examples/node-examples) for complete examples including:
- Batch processing
- Custom error handling
- Integration patterns

## Workflow Management

Use the workflows domain to inspect or modify existing workflows without leaving your application.

### Update Workflow Metadata

Wraps `PUT /v4/workflows/{workflowId}/metadata` so you can adjust limits, schedules, tags, schema, monitoring, etc.

```typescript
const result = await client.workflow.update("workflow-id", {
  limit: 1000,
  monitoring: { enabled: true },
  tags: ["weekly-report"],
});

console.log(result);
// { success: true, message: "Workflow metadata updated successfully" }
```

### Delete a Workflow

```typescript
await client.workflow.delete("workflow-id");
```

> [!NOTE]
> `client.workflow.cancel(id)` still calls the delete endpoint for backward compatibility, but it now logs a deprecation warning. Use `client.workflow.delete(id)` going forward.

## Workflow Assistant (Node.js only)

Use the Workflow Assistant to create a realtime workflow from instructions. It requires notification channel IDs that have already been configured for the workspace.

```typescript
const created = await client.assistant.createRealtimeWorkflow({
  instructions: 'Monitor product prices and alert me when they change.',
  notificationChannelIds: ['channel-id'],
});

console.log(created.workflowId);
```

For an existing workflow, use `client.assistant.requestWorkflowUpdate(workflowId, { instructions })`. Read the customer-visible conversation with `getTimeline(workflowId)`, and use `getPauseState()`, `answerQuestion()`, `interrupt()`, `resume()`, or `stop()` with the returned session ID when needed. The session ID is the chat ID. This Assistant domain is not available in the Python SDK.

## Agent Chats (Node.js only)

`client.assistant` runs on the agent chats API (`/v6/agent/chats`). Use `client.chats` to work with chats directly. A Workflow chat belongs to one workflow and its team. A Workspace chat belongs to the person who started it. API keys reach Workflow chats only; Workspace chats need a client created with `bearerToken`.

```typescript
// Continue a workflow's chat, or start it if the workflow has none
const started = await client.chats.start({
  scope: 'workflow',
  workflowId: 'workflow-id',
  prompt: 'Include the product SKU.',
});

// Follow up, retrying safely with the same idempotency key
await client.chats.sendMessage(started.chatId, {
  prompt: 'Keep paginating until there are no more products.',
  idempotencyKey: crypto.randomUUID(),
});

const timeline = await client.chats.getTimeline(started.chatId, { limit: 50 });
const chat = await client.chats.findWorkflowChat('workflow-id');
```

Pass `newWorkflow: { productType, templateId, templateVersion, ... }` instead of `workflowId` to create a workflow with its chat. `client.chats` also provides `list()`, `get()`, `delete()`, `getPauseState()`, `answer()`, `getStrategy()`, `interrupt()`, `resume()`, and `stop()`.

## Personal Inbox (Node.js only)

Read the authenticated user's Inbox and mark an item as read:

```typescript
const inbox = await client.inbox.list();
console.log(`${inbox.unreadCount} unread items`);

if (inbox.items[0]) {
  await client.inbox.markRead(inbox.items[0].id);
}
```

Inbox access is scoped to the authenticated user and is not available in the Python SDK.

## Workflow Run History (Node.js only)

Retrieve a workflow's paginated run history. Optionally filter by `success`, `failed`, or `in_progress`.

```typescript
const history = await client.workflow.listWorkflowRuns('workflow-id', {
  page: 1,
  limit: 20,
  status: 'success',
});

console.log(history);
```

## Create a Workflow from a Template

Create a workflow from a published template with `templateId`. `urls` is required; `templateVersion` selects a published version when needed. `userPrompt` is optional and adds workflow-specific instructions to the template prompt. Do not supply `entity`, `fields`, `schemaId`, or `monitoring`, because the template controls them.

```typescript
const workflow = await client.workflow.create({
  urls: ['https://example.com/products'],
  templateId: 'template-id',
  templateVersion: 2,
  userPrompt: 'Only include products currently in stock.',
  name: 'In-stock products',
});

console.log(workflow.id);
```

For template lifecycle semantics, see [Create Workflows from Templates](https://docs.kadoa.com/docs/sdk/templates/overview).

## Requirements

- Node.js 22+

## Support

- **Documentation:** [docs.kadoa.com](https://docs.kadoa.com)
- **API Reference:** [docs.kadoa.com/api](https://docs.kadoa.com/api)
- **Support:** [support@kadoa.com](mailto:support@kadoa.com)
- **Issues:** [GitHub Issues](https://github.com/kadoa-org/kadoa-sdks/issues)

## License

MIT
