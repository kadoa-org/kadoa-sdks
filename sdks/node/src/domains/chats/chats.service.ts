import type {
  AcceptedChatMessage,
  AgentChatsApiInterface,
  Chat,
  ChatAnswerInput,
  ChatInterruptResult,
  ChatPage,
  ChatPauseState,
  ChatResumeAccepted,
  ChatStopResult,
  ChatStrategy,
  ChatTimeline,
  ChatTimelineInput,
  ListChatsInput,
  SendChatMessageInput,
  StartChatInput,
  StartChatRequest,
  StartedChat,
} from "./chats.acl";

function omitEmptyWorkflowArrays<
  T extends { tags?: string[]; notificationChannelIds?: string[] },
>({ tags, notificationChannelIds, ...rest }: T) {
  return {
    ...rest,
    ...(tags?.length && { tags }),
    ...(notificationChannelIds?.length && { notificationChannelIds }),
  };
}

function toStartChatRequest(input: StartChatInput) {
  if (input.scope === "workspace") return input;
  if (input.newWorkflow) {
    return {
      ...input,
      newWorkflow: omitEmptyWorkflowArrays(input.newWorkflow),
    };
  }
  return omitEmptyWorkflowArrays(input);
}

/**
 * Chats with the Kadoa agent (`/v6/agent/chats`): Workflow chats, which belong
 * to one workflow and its team, and Workspace chats, which belong to the
 * signed-in person who opened them.
 */
export class ChatsService {
  constructor(private readonly chatsApi: AgentChatsApiInterface) {}

  /**
   * Opens a chat: a Workspace chat, the chat of an existing legacy workflow (started
   * when it has none), or a new workflow with its chat. The work continues
   * after the answer. Keep the returned `chatId` for follow-up calls.
   */
  async start(input: StartChatInput): Promise<StartedChat> {
    const response = await this.chatsApi.startChat({
      // The generated model merges the request's anyOf branches into one
      // shape that requires both workflowId and newWorkflow.
      startChatRequest: toStartChatRequest(
        input,
      ) as unknown as StartChatRequest,
    });
    return response.data;
  }

  /**
   * Lists the Workspace chats you opened (`scope: "workspace"`), the team's
   * Workflow chats (`scope: "workflow"`), or a legacy workflow's chat
   * (`workflowId`). Lookup by next-generation workflow ID returns HTTP 409.
   */
  async list(input: ListChatsInput): Promise<ChatPage> {
    const response = await this.chatsApi.listChats(input);
    return response.data;
  }

  async get(chatId: string): Promise<Chat> {
    const response = await this.chatsApi.readChat({ chatId });
    return response.data;
  }

  async delete(chatId: string): Promise<void> {
    await this.chatsApi.deleteChat({ chatId });
  }

  async sendMessage(
    chatId: string,
    input: SendChatMessageInput,
  ): Promise<AcceptedChatMessage> {
    const response = await this.chatsApi.sendMessage({
      chatId,
      sendMessageRequest: omitEmptyWorkflowArrays(input),
    });
    return response.data;
  }

  /** The chat's messages and questions, oldest first. */
  async getTimeline(
    chatId: string,
    input: ChatTimelineInput = {},
  ): Promise<ChatTimeline> {
    const response = await this.chatsApi.readTimeline({
      chatId,
      ...(input.cursor != null && { cursor: input.cursor }),
      ...(input.limit != null && { limit: input.limit }),
    });
    return response.data;
  }

  /** Whether the chat waits on you, and its open question. */
  async getPauseState(chatId: string): Promise<ChatPauseState> {
    const response = await this.chatsApi.readPauseState({ chatId });
    return response.data;
  }

  /** Answers the chat's open question; the chat resumes on its own. */
  async answer(chatId: string, input: ChatAnswerInput): Promise<void> {
    await this.chatsApi.answer({ chatId, answerRequest: input });
  }

  /** How the agent extracts the workflow's data; null before the first build. */
  async getStrategy(chatId: string): Promise<ChatStrategy | null> {
    const response = await this.chatsApi.readStrategy({ chatId });
    return response.data.strategy;
  }

  async interrupt(chatId: string): Promise<ChatInterruptResult> {
    const response = await this.chatsApi.interrupt({ chatId });
    return response.data;
  }

  /** Resumes an inactive or interrupted chat. Answer a pending question instead of resuming. */
  async resume(chatId: string): Promise<ChatResumeAccepted> {
    const response = await this.chatsApi.resume({ chatId });
    return response.data;
  }

  async stop(chatId: string): Promise<ChatStopResult> {
    const response = await this.chatsApi.stop({ chatId });
    return response.data;
  }
}
