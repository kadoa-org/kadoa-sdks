import type { KadoaClient } from "../../src";

declare const client: KadoaClient;
const workspace = { scope: "workspace", prompt: "Show my monitors" } as const;
const workflow = { scope: "workflow", prompt: "Track prices" } as const;
const workflowId = "11111111-1111-4111-8111-111111111111";
const newWorkflow = { productType: "realtime" } as const;

client.chats.start(workspace);
client.chats.start({ ...workflow, workflowId });
client.chats.start({ ...workflow, newWorkflow });

// @ts-expect-error A workflow chat requires a workflow target.
client.chats.start(workflow);
// @ts-expect-error A workflow chat can target only one workflow.
client.chats.start({ ...workflow, workflowId, newWorkflow });

const workspaceWithWorkflow = { ...workspace, workflowId };
// @ts-expect-error A workspace chat cannot target a workflow.
client.chats.start(workspaceWithWorkflow);

client.chats.start({
  ...workflow,
  newWorkflow: { templateId: workflowId, templateVersion: 1 },
});
// @ts-expect-error A template ID requires its published version.
client.chats.start({ ...workflow, newWorkflow: { templateId: workflowId } });
// @ts-expect-error A template version requires its template ID.
client.chats.start({ ...workflow, newWorkflow: { templateVersion: 1 } });
