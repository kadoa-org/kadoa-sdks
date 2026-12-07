import type {
  AgentChatsApiInterface,
  Interrupt200Response,
  ListChats200Response,
  ListChats200ResponseChatsInner,
  ListChats200ResponseChatsInnerStatusEnum,
  ReadPauseState200Response,
  ReadPauseState200ResponsePause,
  ReadPauseState200ResponsePendingQuestion,
  ReadStrategy200ResponseStrategy,
  ReadTimeline200Response,
  ReadTimeline200ResponseItemsInner,
  Resume202Response,
  SendMessage202Response,
  StartChat202Response,
  StartChatRequest,
  Stop200Response,
} from "../../generated";

export type { AgentChatsApiInterface, StartChatRequest };

/**
 * A Workflow chat belongs to one workflow and its team. A Workspace chat
 * belongs to the person who opened it; API keys cannot reach Workspace chats.
 */
export type ChatScope = "workflow" | "workspace";
export type ChatStatus = ListChats200ResponseChatsInnerStatusEnum;
export type Chat = ListChats200ResponseChatsInner;
export type ChatPage = ListChats200Response;

interface ChatRequestOptions {
  /**
   * One request's identity: a retry with the same key is answered as the
   * first attempt was, and reaches the agent once.
   */
  idempotencyKey?: string;
}

/** Opens a Workspace chat. Needs a person signed in (bearer token). */
export interface StartWorkspaceChatInput extends ChatRequestOptions {
  scope: "workspace";
  workflowId?: never;
  newWorkflow?: never;
  prompt: string;
}

/** Continues a legacy workflow's chat, or starts it when it has none. */
export interface StartWorkflowChatInput extends ChatRequestOptions {
  scope: "workflow";
  workflowId: string;
  newWorkflow?: never;
  prompt: string;
  threadId?: string;
  tags?: string[];
  notificationChannelIds?: string[];
}

export interface NewWorkflowInput {
  /** Goes together with `templateVersion`. */
  templateId?: string;
  templateVersion?: number;
  productType?: "workflow" | "realtime";
  tags?: string[];
  notificationChannelIds?: string[];
  /** Whether the agent builds without asking. Defaults to true when a template answers its questions. */
  questionsDisabled?: boolean;
}

/** Creates a new workflow and its chat. The `idempotencyKey` also becomes the new chat's id. */
export interface StartNewWorkflowChatInput extends ChatRequestOptions {
  scope: "workflow";
  newWorkflow: NewWorkflowInput;
  workflowId?: never;
  prompt: string;
}

export type StartChatInput =
  | StartWorkspaceChatInput
  | StartWorkflowChatInput
  | StartNewWorkflowChatInput;

export type StartedChat = StartChat202Response;

/** Lists chats by scope or by the ID of a legacy workflow. */
export type ListChatsInput = (
  | { scope: ChatScope; workflowId?: never }
  | { workflowId: string; scope?: never }
) & {
  /** 1-50, defaults to 20. */
  limit?: number;
  cursor?: string;
};

export interface SendChatMessageInput extends ChatRequestOptions {
  prompt: string;
  threadId?: string;
  /** Workflow chats only. */
  tags?: string[];
  /** Workflow chats only. */
  notificationChannelIds?: string[];
}

export type AcceptedChatMessage = SendMessage202Response;

export interface ChatTimelineInput {
  cursor?: string;
  /** 1-100. */
  limit?: number;
}

export type ChatTimeline = ReadTimeline200Response;
export type ChatTimelineItem = ReadTimeline200ResponseItemsInner;

export type ChatPauseState = ReadPauseState200Response;
export type ChatPause = ReadPauseState200ResponsePause;
export type ChatPendingQuestion = ReadPauseState200ResponsePendingQuestion;

export interface ChatAnswerInput {
  questionId: string;
  threadId?: string;
  answers: Record<string, string>;
}

export type ChatStrategy = ReadStrategy200ResponseStrategy;
export type ChatInterruptResult = Interrupt200Response;
export type ChatResumeAccepted = Resume202Response;
export type ChatStopResult = Stop200Response;
