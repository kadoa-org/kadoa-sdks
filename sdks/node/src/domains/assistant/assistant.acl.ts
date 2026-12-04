import type {
  ChatInterruptResult,
  ChatPause,
  ChatPendingQuestion,
  ChatStopResult,
  ChatStrategy,
  ChatTimelineItem,
} from "../chats/chats.acl";

export const FREEFORM_ASSISTANT_ANSWER_KEY = "_freeform" as const;

export interface CreateRealtimeWorkflowInput {
  instructions: string;
  notificationChannelIds: string[];
  tags?: string[];
  /** Becomes the new chat's id, and makes a retry with the same id safe. */
  newSessionId?: string;
}

export interface WorkflowAssistantUpdateInput {
  instructions: string;
  threadId?: string;
}

export interface WorkflowAssistantTimelineInput {
  cursor?: string;
  limit?: number;
}

/** A message the agent accepted on a workflow's chat. `sessionId` is the chat id. */
export interface WorkflowAssistantAccepted {
  workflowId: string;
  /** The chat id. */
  sessionId: string;
  threadId: string;
  /** The execution the message started; null when it joined running work. */
  jobId: string | null;
  inputEventId?: string;
  /** The chat existed before the request. */
  existed: boolean;
}

export type RealtimeWorkflowCreationAccepted = WorkflowAssistantAccepted;
export type WorkflowAssistantUpdateAccepted = WorkflowAssistantAccepted;

export type WorkflowAssistantTimelineItem = ChatTimelineItem;

export interface WorkflowAssistantTimeline {
  workflowId: string;
  /** The chat id. */
  sessionId: string;
  /** Oldest first. */
  items: WorkflowAssistantTimelineItem[];
  pagination: { nextCursor: string | null; hasMore: boolean };
}

export interface AssistantQuestion {
  [key: string]: unknown;
  question: string;
  header: string;
  options: Array<{ label: string; description: string }>;
  answerType: "single" | "multi" | "freeform";
  metadata?: Record<string, unknown>;
}

export type AssistantPause = ChatPause;
export type AssistantPendingQuestion = Omit<
  ChatPendingQuestion,
  "questions"
> & {
  questions: AssistantQuestion[];
};

export interface AssistantPauseState {
  paused: boolean;
  pause: AssistantPause | null;
  pendingQuestion: AssistantPendingQuestion | null;
}

export type AssistantQuestionAnswers = Record<string, string>;

export interface AssistantQuestionAnswerInput {
  /** The chat id. */
  sessionId: string;
  questionId: string;
  threadId?: string;
  answers: AssistantQuestionAnswers;
}

export interface AssistantQuestionAnswerResult {
  success: true;
}

export type AssistantExtractionStrategy = ChatStrategy;

export type AssistantInterruptResult = { success: true } & ChatInterruptResult;
export type AssistantStopResult = ChatStopResult;
/** @deprecated Use {@link AssistantInterruptResult} or {@link AssistantStopResult}. */
export type AssistantControlResult =
  | AssistantInterruptResult
  | AssistantStopResult;

export interface AssistantResumeAccepted {
  /** The chat id. */
  sessionId: string;
  jobId: string | null;
}
