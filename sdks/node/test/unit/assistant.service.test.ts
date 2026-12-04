import { beforeEach, describe, expect, mock, test } from "bun:test";

mock.module("../../src/runtime/utils/version-check", () => ({
  checkForUpdates: () => Promise.resolve(),
}));

import { KadoaClient } from "../../src/client/kadoa-client";
import { KadoaSdkException } from "../../src/runtime/exceptions";

const mockStartChat = mock();
const mockListChats = mock();
const mockReadTimeline = mock();
const mockReadPauseState = mock();
const mockAnswer = mock();
const mockReadStrategy = mock();
const mockInterrupt = mock();
const mockResume = mock();
const mockStop = mock();

function createTestClient(): KadoaClient {
  const client = new KadoaClient({ apiKey: "tk-test" });
  Object.assign(client.apis.agentChats, {
    startChat: mockStartChat,
    listChats: mockListChats,
    readTimeline: mockReadTimeline,
    readPauseState: mockReadPauseState,
    answer: mockAnswer,
    readStrategy: mockReadStrategy,
    interrupt: mockInterrupt,
    resume: mockResume,
    stop: mockStop,
  });
  return client;
}

const workflowId = "11111111-1111-4111-8111-111111111111";
const chatId = "22222222-2222-4222-8222-222222222222";
const threadId = "33333333-3333-4333-8333-333333333333";

const started = {
  chatId,
  threadId,
  workflowId,
  inputEventId: "event-1",
  jobId: "job-1",
  existed: false,
};

const accepted = {
  workflowId,
  sessionId: chatId,
  threadId,
  jobId: "job-1",
  inputEventId: "event-1",
  existed: false,
};

const workflowChat = {
  id: chatId,
  scope: "workflow" as const,
  workflowId,
  threadId: null,
  status: "idle" as const,
  title: "Products",
  createdAt: "2026-07-28T10:00:00.000Z",
  lastActiveAt: "2026-07-28T10:00:00.000Z",
};

const pauseState = {
  paused: true,
  pause: {
    id: "question-1",
    reason: "question" as const,
    status: "active" as const,
    threadId,
    pausedAt: "2026-07-28T10:00:00.000Z",
  },
  pendingQuestion: {
    questionId: "question-1",
    threadId,
    questions: [
      {
        header: "Source",
        question: "Which source should be used?",
        answerType: "freeform" as const,
        options: [],
        metadata: { customerSafe: true },
      },
    ],
    askedAt: "2026-07-28T10:00:00.000Z",
  },
};

const strategy = {
  approach: "direct-api",
  summary: "Reads the public JSON API.",
  dataSource: {
    type: "api",
    endpoints: ["/v1/items"],
    interactionStyle: "request-response",
    selectors: [],
  },
  intervalSeconds: null,
};

describe("AssistantService", () => {
  beforeEach(() => {
    for (const fn of [
      mockStartChat,
      mockListChats,
      mockReadTimeline,
      mockReadPauseState,
      mockAnswer,
      mockReadStrategy,
      mockInterrupt,
      mockResume,
      mockStop,
    ]) {
      fn.mockReset();
    }
  });

  test("creates a realtime workflow by starting a chat for a new workflow", async () => {
    mockStartChat.mockResolvedValueOnce({ data: started });

    const result = await createTestClient().assistant.createRealtimeWorkflow({
      instructions: "Monitor https://example.com for price changes",
      notificationChannelIds: ["44444444-4444-4444-8444-444444444444"],
      tags: ["mcp"],
      newSessionId: chatId,
    });

    expect(mockStartChat).toHaveBeenCalledWith({
      startChatRequest: {
        scope: "workflow",
        prompt: "Monitor https://example.com for price changes",
        newWorkflow: {
          productType: "realtime",
          notificationChannelIds: ["44444444-4444-4444-8444-444444444444"],
          tags: ["mcp"],
        },
        idempotencyKey: chatId,
      },
    });
    expect(result).toEqual(accepted);
  });

  test("omits absent realtime creation options and keeps a null job id", async () => {
    mockStartChat.mockResolvedValueOnce({
      data: { ...started, jobId: null, inputEventId: null },
    });

    const result = await createTestClient().assistant.createRealtimeWorkflow({
      instructions: "Monitor https://example.com for price changes",
      notificationChannelIds: ["44444444-4444-4444-8444-444444444444"],
    });

    expect(mockStartChat).toHaveBeenCalledWith({
      startChatRequest: {
        scope: "workflow",
        prompt: "Monitor https://example.com for price changes",
        newWorkflow: {
          productType: "realtime",
          notificationChannelIds: ["44444444-4444-4444-8444-444444444444"],
        },
      },
    });
    expect(result.jobId).toBeNull();
    expect(result).not.toHaveProperty("inputEventId");
  });

  test.each([
    ["workflowId", { ...started, workflowId: null }],
    ["chatId", { ...started, chatId: "" }],
    ["threadId", { ...started, threadId: null }],
    [
      "jobId",
      (() => {
        const data = { ...started };
        delete (data as { jobId?: string | null }).jobId;
        return data;
      })(),
    ],
  ])("rejects malformed realtime creation responses missing %s", async (_field, data) => {
    mockStartChat.mockResolvedValueOnce({ data });

    await expect(
      createTestClient().assistant.createRealtimeWorkflow({
        instructions: "Monitor https://example.com for price changes",
        notificationChannelIds: ["44444444-4444-4444-8444-444444444444"],
      }),
    ).rejects.toBeInstanceOf(KadoaSdkException);
  });

  test("rejects an empty realtime creation response", async () => {
    mockStartChat.mockResolvedValueOnce({ data: undefined });

    await expect(
      createTestClient().assistant.createRealtimeWorkflow({
        instructions: "Monitor https://example.com for price changes",
        notificationChannelIds: ["44444444-4444-4444-8444-444444444444"],
      }),
    ).rejects.toBeInstanceOf(KadoaSdkException);
  });

  test("requests an identity-preserving workflow update on the workflow's chat", async () => {
    mockStartChat.mockResolvedValueOnce({
      data: { ...started, existed: true },
    });

    const result = await createTestClient().assistant.requestWorkflowUpdate(
      workflowId,
      { instructions: "Add pagination", threadId },
    );

    expect(mockStartChat).toHaveBeenCalledWith({
      startChatRequest: {
        scope: "workflow",
        workflowId,
        prompt: "Add pagination",
        threadId,
      },
    });
    expect(result).toEqual({ ...accepted, existed: true });
  });

  test("preserves a nullable dispatch job id", async () => {
    mockStartChat.mockResolvedValueOnce({ data: { ...started, jobId: null } });

    const result = await createTestClient().assistant.requestWorkflowUpdate(
      workflowId,
      { instructions: "Repair pagination" },
    );

    expect(
      mockStartChat.mock.calls[0]?.[0].startChatRequest,
    ).not.toHaveProperty("threadId");
    expect(result.jobId).toBeNull();
  });

  test("rejects a malformed successful update response", async () => {
    mockStartChat.mockResolvedValueOnce({
      data: { ...started, workflowId: null },
    });

    await expect(
      createTestClient().assistant.requestWorkflowUpdate(workflowId, {
        instructions: "Add pagination",
      }),
    ).rejects.toBeInstanceOf(KadoaSdkException);
  });

  test("reads the workflow chat's timeline", async () => {
    const timeline = {
      items: [
        {
          id: "1785847252062-0",
          time: "2026-08-04T12:40:52.062Z",
          kind: "user_message" as const,
          role: "user" as const,
          text: "Repair the source",
        },
      ],
      pagination: { nextCursor: "opaque-cursor", hasMore: true },
    };
    mockListChats.mockResolvedValueOnce({
      data: { chats: [workflowChat], nextCursor: null },
    });
    mockReadTimeline.mockResolvedValueOnce({ data: timeline });

    const result = await createTestClient().assistant.getTimeline(workflowId, {
      cursor: "newer-cursor",
      limit: 25,
    });

    expect(mockListChats).toHaveBeenCalledWith({ workflowId, limit: 1 });
    expect(mockReadTimeline).toHaveBeenCalledWith({
      chatId,
      cursor: "newer-cursor",
      limit: 25,
    });
    expect(result).toEqual({ workflowId, sessionId: chatId, ...timeline });
  });

  test("omits absent timeline pagination options", async () => {
    mockListChats.mockResolvedValueOnce({
      data: { chats: [workflowChat], nextCursor: null },
    });
    mockReadTimeline.mockResolvedValueOnce({
      data: { items: [], pagination: { nextCursor: null, hasMore: false } },
    });

    await createTestClient().assistant.getTimeline(workflowId);

    expect(mockReadTimeline).toHaveBeenCalledWith({ chatId });
  });

  test("refuses a timeline for a workflow without a chat", async () => {
    mockListChats.mockResolvedValueOnce({
      data: { chats: [], nextCursor: null },
    });

    const error = await createTestClient()
      .assistant.getTimeline(workflowId)
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(KadoaSdkException);
    expect((error as KadoaSdkException).code).toBe("NOT_FOUND");
    expect(mockReadTimeline).not.toHaveBeenCalled();
  });

  test("returns pause state without dropping question metadata", async () => {
    mockReadPauseState.mockResolvedValueOnce({ data: pauseState });

    const result = await createTestClient().assistant.getPauseState(chatId);

    expect(mockReadPauseState).toHaveBeenCalledWith({ chatId });
    expect(result).toEqual(pauseState);
    expect(result.pendingQuestion?.questions[0]?.metadata).toEqual({
      customerSafe: true,
    });
  });

  test("submits a structured question answer", async () => {
    mockAnswer.mockResolvedValueOnce({ data: undefined, status: 204 });

    const result = await createTestClient().assistant.answerQuestion({
      sessionId: chatId,
      questionId: "question-1",
      threadId,
      answers: { _freeform: "Use the API" },
    });

    expect(mockAnswer).toHaveBeenCalledWith({
      chatId,
      answerRequest: {
        questionId: "question-1",
        threadId,
        answers: { _freeform: "Use the API" },
      },
    });
    expect(result).toEqual({ success: true });
  });

  test("returns the current extraction strategy", async () => {
    mockReadStrategy.mockResolvedValueOnce({ data: { strategy } });

    const result = await createTestClient().assistant.getStrategy(chatId);

    expect(mockReadStrategy).toHaveBeenCalledWith({ chatId });
    expect(result).toEqual(strategy);
  });

  test("returns null when no build strategy exists", async () => {
    mockReadStrategy.mockResolvedValueOnce({ data: { strategy: null } });

    expect(await createTestClient().assistant.getStrategy(chatId)).toBeNull();
  });

  test("interrupts a chat and preserves delivery state", async () => {
    mockInterrupt.mockResolvedValueOnce({ data: { delivery: "durable" } });

    const result = await createTestClient().assistant.interrupt(chatId);

    expect(mockInterrupt).toHaveBeenCalledWith({ chatId });
    expect(result).toEqual({ success: true, delivery: "durable" });
  });

  test("resumes a chat and returns the new execution", async () => {
    mockResume.mockResolvedValueOnce({
      data: { chatId, jobId: "resume-job-1" },
    });

    const result = await createTestClient().assistant.resume(chatId);

    expect(mockResume).toHaveBeenCalledWith({ chatId });
    expect(result).toEqual({ sessionId: chatId, jobId: "resume-job-1" });
  });

  test("stops a chat", async () => {
    mockStop.mockResolvedValueOnce({ data: { success: true } });

    const result = await createTestClient().assistant.stop(chatId);

    expect(mockStop).toHaveBeenCalledWith({ chatId });
    expect(result).toEqual({ success: true });
  });

  test("propagates generated API errors", async () => {
    mockReadPauseState.mockRejectedValueOnce(new Error("manager unavailable"));

    await expect(
      createTestClient().assistant.getPauseState(chatId),
    ).rejects.toThrow("manager unavailable");
  });
});
