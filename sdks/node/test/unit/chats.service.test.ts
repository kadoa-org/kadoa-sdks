import { beforeEach, describe, expect, mock, test } from "bun:test";

mock.module("../../src/runtime/utils/version-check", () => ({
  checkForUpdates: () => Promise.resolve(),
}));

import { FREEFORM_CHAT_ANSWER_KEY, KadoaClient } from "../../src";

const mocks = {
  startChat: mock(),
  listChats: mock(),
  readChat: mock(),
  deleteChat: mock(),
  sendMessage: mock(),
  readTimeline: mock(),
  readPauseState: mock(),
  answer: mock(),
  readStrategy: mock(),
  interrupt: mock(),
  resume: mock(),
  stop: mock(),
};

function createTestClient(): KadoaClient {
  const client = new KadoaClient({ apiKey: "tk-test" });
  Object.assign(client.apis.agentChats, mocks);
  return client;
}

const workflowId = "11111111-1111-4111-8111-111111111111";
const chatId = "22222222-2222-4222-8222-222222222222";
const threadId = "33333333-3333-4333-8333-333333333333";

const chat = {
  id: chatId,
  scope: "workspace" as const,
  workflowId: null,
  threadId,
  status: "idle" as const,
  title: "Compare my monitors",
  createdAt: "2026-07-28T10:00:00.000Z",
  lastActiveAt: "2026-07-28T10:05:00.000Z",
};

const acceptedMessage = {
  chatId,
  threadId,
  workflowId: null,
  inputEventId: "event-1",
  jobId: "job-1",
};

describe("ChatsService", () => {
  beforeEach(() => {
    for (const fn of Object.values(mocks)) fn.mockReset();
  });

  test("uses the v6 chats API", () => {
    expect(createTestClient().apis.agentChats.constructor.name).toBe(
      "AgentChatsApi",
    );
  });

  test("starts a Workspace chat", async () => {
    mocks.startChat.mockResolvedValueOnce({
      data: { ...acceptedMessage, existed: false },
    });

    const result = await createTestClient().chats.start({
      scope: "workspace",
      prompt: "Which of my monitors failed this week?",
      idempotencyKey: chatId,
    });

    expect(mocks.startChat).toHaveBeenCalledWith({
      startChatRequest: {
        scope: "workspace",
        prompt: "Which of my monitors failed this week?",
        idempotencyKey: chatId,
      },
    });
    expect(result).toEqual({ ...acceptedMessage, existed: false });
  });

  test("starts a new workflow from a template", async () => {
    mocks.startChat.mockResolvedValueOnce({
      data: { ...acceptedMessage, workflowId, existed: false },
    });

    await createTestClient().chats.start({
      scope: "workflow",
      prompt: "Track job postings on https://example.com/careers",
      newWorkflow: {
        templateId: "44444444-4444-4444-8444-444444444444",
        templateVersion: 2,
        questionsDisabled: true,
      },
    });

    expect(mocks.startChat).toHaveBeenCalledWith({
      startChatRequest: {
        scope: "workflow",
        prompt: "Track job postings on https://example.com/careers",
        newWorkflow: {
          templateId: "44444444-4444-4444-8444-444444444444",
          templateVersion: 2,
          questionsDisabled: true,
        },
      },
    });
  });

  test("lists chats by scope with pagination", async () => {
    mocks.listChats.mockResolvedValueOnce({
      data: { chats: [chat], nextCursor: "next" },
    });

    const result = await createTestClient().chats.list({
      scope: "workspace",
      limit: 10,
      cursor: "first",
    });

    expect(mocks.listChats).toHaveBeenCalledWith({
      scope: "workspace",
      limit: 10,
      cursor: "first",
    });
    expect(result).toEqual({ chats: [chat], nextCursor: "next" });
  });

  test("lists chats for one workflow", async () => {
    const page = { chats: [], nextCursor: null };
    mocks.listChats.mockResolvedValueOnce({ data: page });
    expect(await createTestClient().chats.list({ workflowId })).toEqual(page);
    expect(mocks.listChats).toHaveBeenCalledWith({ workflowId });
  });

  test("starts a chat on an existing workflow", async () => {
    const accepted = { ...acceptedMessage, workflowId, existed: true };
    mocks.startChat.mockResolvedValueOnce({ data: accepted });
    const input = {
      scope: "workflow" as const,
      workflowId,
      prompt: "Include salary.",
    };
    expect(await createTestClient().chats.start(input)).toEqual(accepted);
    expect(mocks.startChat).toHaveBeenCalledWith({ startChatRequest: input });
  });

  test.each([
    { arrays: { tags: [], notificationChannelIds: [] }, expected: {} },
    {
      arrays: { tags: ["jobs"], notificationChannelIds: [] },
      expected: { tags: ["jobs"] },
    },
    {
      arrays: { tags: [], notificationChannelIds: [threadId] },
      expected: { notificationChannelIds: [threadId] },
    },
  ])("omits empty workflow arrays and preserves populated ones (%j)", async ({
    arrays,
    expected,
  }) => {
    const { chats } = createTestClient();
    mocks.startChat.mockResolvedValue({ data: acceptedMessage });
    mocks.sendMessage.mockResolvedValue({ data: acceptedMessage });
    const workflow = { scope: "workflow", prompt: "Track jobs" } as const;

    await chats.start({ ...workflow, workflowId, ...arrays });
    expect(mocks.startChat).toHaveBeenLastCalledWith({
      startChatRequest: { ...workflow, workflowId, ...expected },
    });

    await chats.start({
      ...workflow,
      newWorkflow: { productType: "realtime", ...arrays },
    });
    expect(mocks.startChat).toHaveBeenLastCalledWith({
      startChatRequest: {
        ...workflow,
        newWorkflow: { productType: "realtime", ...expected },
      },
    });

    await chats.sendMessage(chatId, { prompt: "Include salary", ...arrays });
    expect(mocks.sendMessage).toHaveBeenCalledWith({
      chatId,
      sendMessageRequest: { prompt: "Include salary", ...expected },
    });
  });

  test("reads pause state and strategy by chat ID", async () => {
    const state = { paused: false, pause: null, pendingQuestion: null };
    mocks.readPauseState.mockResolvedValueOnce({ data: state });
    mocks.readStrategy.mockResolvedValueOnce({ data: { strategy: null } });
    const { chats } = createTestClient();
    expect(await chats.getPauseState(chatId)).toEqual(state);
    expect(await chats.getStrategy(chatId)).toBeNull();
    expect(mocks.readPauseState).toHaveBeenCalledWith({ chatId });
    expect(mocks.readStrategy).toHaveBeenCalledWith({ chatId });
  });

  test("reads and deletes a chat", async () => {
    mocks.readChat.mockResolvedValueOnce({ data: chat });
    mocks.deleteChat.mockResolvedValueOnce({ data: undefined, status: 204 });
    const client = createTestClient();

    expect(await client.chats.get(chatId)).toEqual(chat);
    expect(await client.chats.delete(chatId)).toBeUndefined();
    expect(mocks.readChat).toHaveBeenCalledWith({ chatId });
    expect(mocks.deleteChat).toHaveBeenCalledWith({ chatId });
  });

  test("sends a message to a chat", async () => {
    mocks.sendMessage.mockResolvedValueOnce({ data: acceptedMessage });

    const result = await createTestClient().chats.sendMessage(chatId, {
      prompt: "Also include the salary",
      threadId,
      idempotencyKey: "55555555-5555-4555-8555-555555555555",
    });

    expect(mocks.sendMessage).toHaveBeenCalledWith({
      chatId,
      sendMessageRequest: {
        prompt: "Also include the salary",
        threadId,
        idempotencyKey: "55555555-5555-4555-8555-555555555555",
      },
    });
    expect(result).toEqual(acceptedMessage);
  });

  test("reads a chat's timeline", async () => {
    const timeline = {
      items: [
        {
          kind: "assistant_message" as const,
          id: "1-0",
          time: "2026-07-28T10:00:00.000Z",
          role: "assistant" as const,
          text: "Done.",
        },
      ],
      pagination: { nextCursor: null, hasMore: false },
    };
    mocks.readTimeline.mockResolvedValueOnce({ data: timeline });

    const result = await createTestClient().chats.getTimeline(chatId, {
      limit: 50,
    });

    expect(mocks.readTimeline).toHaveBeenCalledWith({ chatId, limit: 50 });
    expect(result).toEqual(timeline);
  });

  test("answers the open question", async () => {
    mocks.answer.mockResolvedValueOnce({ data: undefined, status: 204 });

    await createTestClient().chats.answer(chatId, {
      questionId: "question-1",
      answers: { "0": "Use the US store." },
    });

    expect(mocks.answer).toHaveBeenCalledWith({
      chatId,
      answerRequest: {
        questionId: "question-1",
        answers: { "0": "Use the US store." },
      },
    });
  });

  test("uses the public freeform answer key for a chat reply", async () => {
    await createTestClient().chats.answer(chatId, {
      questionId: "question-1",
      answers: { [FREEFORM_CHAT_ANSWER_KEY]: "Use the US store." },
    });

    expect(mocks.answer).toHaveBeenCalledWith({
      chatId,
      answerRequest: {
        questionId: "question-1",
        answers: { _freeform: "Use the US store." },
      },
    });
  });

  test("controls a chat's turn", async () => {
    mocks.interrupt.mockResolvedValueOnce({
      data: { delivery: "already_paused" },
    });
    mocks.resume.mockResolvedValueOnce({ data: { chatId, jobId: null } });
    mocks.stop.mockResolvedValueOnce({
      data: { success: true, delivery: "episode_stale" },
    });
    const client = createTestClient();

    expect(await client.chats.interrupt(chatId)).toEqual({
      delivery: "already_paused",
    });
    expect(await client.chats.resume(chatId)).toEqual({ chatId, jobId: null });
    expect(await client.chats.stop(chatId)).toEqual({
      success: true,
      delivery: "episode_stale",
    });
  });
});
