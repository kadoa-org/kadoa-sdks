import { KadoaSdkException } from "../../runtime/exceptions";
import type { StartedChat } from "../chats/chats.acl";
import type { ChatsService } from "../chats/chats.service";
import type {
  AssistantExtractionStrategy,
  AssistantInterruptResult,
  AssistantPauseState,
  AssistantQuestionAnswerInput,
  AssistantQuestionAnswerResult,
  AssistantResumeAccepted,
  AssistantStopResult,
  CreateRealtimeWorkflowInput,
  RealtimeWorkflowCreationAccepted,
  WorkflowAssistantAccepted,
  WorkflowAssistantTimeline,
  WorkflowAssistantTimelineInput,
  WorkflowAssistantUpdateAccepted,
  WorkflowAssistantUpdateInput,
} from "./assistant.acl";

/**
 * The agent, addressed by workflow. Every call goes through the chats API
 * (`client.chats`); a `sessionId` here is a chat id.
 */
export class AssistantService {
  constructor(private readonly chats: ChatsService) {}

  async createRealtimeWorkflow(
    input: CreateRealtimeWorkflowInput,
  ): Promise<RealtimeWorkflowCreationAccepted> {
    const started = await this.chats.start({
      scope: "workflow",
      prompt: input.instructions,
      newWorkflow: {
        productType: "realtime",
        notificationChannelIds: input.notificationChannelIds,
        ...(input.tags != null && { tags: input.tags }),
      },
      ...(input.newSessionId != null && { idempotencyKey: input.newSessionId }),
    });
    return toWorkflowAccepted(
      started,
      "Realtime Assistant creation response is missing required identifiers",
    );
  }

  /** Continues the workflow's chat, or starts it when the workflow has none. */
  async requestWorkflowUpdate(
    workflowId: string,
    input: WorkflowAssistantUpdateInput,
  ): Promise<WorkflowAssistantUpdateAccepted> {
    const started = await this.chats.start({
      scope: "workflow",
      workflowId,
      prompt: input.instructions,
      ...(input.threadId != null && { threadId: input.threadId }),
    });
    return toWorkflowAccepted(
      started,
      "Workflow Assistant update response is missing required identifiers",
      { workflowId },
    );
  }

  async getTimeline(
    workflowId: string,
    input: WorkflowAssistantTimelineInput = {},
  ): Promise<WorkflowAssistantTimeline> {
    const chat = await this.chats.findWorkflowChat(workflowId);
    if (!chat) {
      throw new KadoaSdkException("The workflow has no Assistant chat yet", {
        code: "NOT_FOUND",
        details: { workflowId },
      });
    }
    const timeline = await this.chats.getTimeline(chat.id, input);
    return {
      workflowId,
      sessionId: chat.id,
      items: timeline.items,
      pagination: timeline.pagination,
    };
  }

  async getPauseState(sessionId: string): Promise<AssistantPauseState> {
    return (await this.chats.getPauseState(sessionId)) as AssistantPauseState;
  }

  async answerQuestion(
    input: AssistantQuestionAnswerInput,
  ): Promise<AssistantQuestionAnswerResult> {
    await this.chats.answer(input.sessionId, {
      questionId: input.questionId,
      answers: input.answers,
      ...(input.threadId != null && { threadId: input.threadId }),
    });
    return { success: true };
  }

  async getStrategy(
    sessionId: string,
  ): Promise<AssistantExtractionStrategy | null> {
    return this.chats.getStrategy(sessionId);
  }

  async interrupt(sessionId: string): Promise<AssistantInterruptResult> {
    const result = await this.chats.interrupt(sessionId);
    return { success: true, ...result };
  }

  async resume(sessionId: string): Promise<AssistantResumeAccepted> {
    const result = await this.chats.resume(sessionId);
    return { sessionId: result.chatId, jobId: result.jobId };
  }

  async stop(sessionId: string): Promise<AssistantStopResult> {
    return this.chats.stop(sessionId);
  }
}

function toWorkflowAccepted(
  started: StartedChat | undefined,
  message: string,
  details: Record<string, unknown> = {},
): WorkflowAssistantAccepted {
  if (
    !started?.chatId ||
    !started.workflowId ||
    !started.threadId ||
    started.jobId === undefined
  ) {
    throw new KadoaSdkException(message, {
      code: "INTERNAL_ERROR",
      details: { ...details, response: started },
    });
  }

  return {
    workflowId: started.workflowId,
    sessionId: started.chatId,
    threadId: started.threadId,
    jobId: started.jobId,
    ...(started.inputEventId != null && {
      inputEventId: started.inputEventId,
    }),
    existed: started.existed,
  };
}
