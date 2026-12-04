import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const specPath = new URL("../../../../specs/openapi.json", import.meta.url);

describe("published OpenAPI source", () => {
  test("is valid JSON without a duplicate workflow strategy field", () => {
    const source = readFileSync(specPath, "utf8");

    expect(() => JSON.parse(source)).not.toThrow();
    // JSON.parse keeps only the last of two equal keys in one object, so a
    // duplicate shows up as more keys in the source than in the parsed spec.
    let parsedKeys = 0;
    const visit = (node: unknown): void => {
      if (node === null || typeof node !== "object") return;
      for (const [key, value] of Object.entries(node)) {
        if (key === "extractionStrategySummary") parsedKeys++;
        visit(value);
      }
    };
    visit(JSON.parse(source));
    expect(parsedKeys).toBeGreaterThan(0);
    expect(source.match(/"extractionStrategySummary"\s*:/g)).toHaveLength(
      parsedKeys,
    );
  });

  test("includes the v6 agent chats used by client.chats and client.assistant", () => {
    const spec = JSON.parse(readFileSync(specPath, "utf8"));
    const operationIds = Object.entries(spec.paths)
      .filter(([path]) => path.startsWith("/v6/agent/chats"))
      .flatMap(([, operations]) =>
        Object.values(operations as Record<string, { operationId: string }>),
      )
      .map((operation) => operation.operationId)
      .sort();

    expect(operationIds).toEqual([
      "answer",
      "deleteChat",
      "interrupt",
      "listChats",
      "readChat",
      "readPauseState",
      "readStrategy",
      "readTimeline",
      "resume",
      "sendMessage",
      "startChat",
      "stop",
    ]);
  });

  test("no longer includes the retired Inbox operations", () => {
    const spec = JSON.parse(readFileSync(specPath, "utf8"));

    expect(spec.paths["/v5/inbox"]).toBeUndefined();
    expect(spec.paths["/v5/inbox/{itemId}/mark-read"]).toBeUndefined();
    const inboxSchemas = Object.keys(spec.components.schemas).filter((name) =>
      name.startsWith("Inbox"),
    );
    expect(inboxSchemas).toEqual([]);
  });

  test("documents statusFilters and awaitingUserInput on the workflow list", () => {
    const spec = JSON.parse(readFileSync(specPath, "utf8"));

    const params = spec.paths["/v4/workflows"].get.parameters as Array<{
      name: string;
    }>;
    expect(params.some((p) => p.name === "statusFilters")).toBe(true);
    const row =
      spec.paths["/v4/workflows"].get.responses["200"].content[
        "application/json"
      ].schema.properties.workflows.items.properties;
    expect(row.awaitingUserInput.properties.since.format).toBe("date-time");
  });

  test.todo(
    "statusFilters enum in the spec equals Object.values(WorkflowStatusFilter) once the backend publishes the enum (kadoa-backend#11821)",
  );

  test("documents the team activity log used by client.activity.list", () => {
    const spec = JSON.parse(readFileSync(specPath, "utf8"));

    const params = spec.paths["/v4/activity/"].get.parameters as Array<{
      name: string;
    }>;
    const names = params.map((p) => p.name).sort();
    expect(names).toEqual([
      "endDate",
      "eventTypes",
      "interfaces",
      "limit",
      "offset",
      "relativeTime",
      "resourceTypes",
      "startDate",
      "userId",
      "workflowId",
    ]);
  });

  test("documents the six workspace usage endpoints the Usage page reads", () => {
    const spec = JSON.parse(readFileSync(specPath, "utf8"));
    for (const suffix of [
      "details",
      "quotas",
      "billable-workflows",
      "monthly-active",
      "period-series",
      "activity-usage",
    ]) {
      expect(
        spec.paths[`/v5/workspaces/{workspaceId}/${suffix}`]?.get,
      ).toBeDefined();
    }
    const used =
      spec.paths["/v5/workspaces/{workspaceId}/quotas"].get.responses["200"]
        .content["application/json"].schema.properties.workspace.properties
        .usedQuotas.properties;
    expect(Object.keys(used).sort()).toEqual([
      "currentBillingActiveSlots",
      "currentBillingActiveWorkflows",
      "currentContractActiveWorkflows",
    ]);
  });

  test("documents the workflow data quality rules used by client.dataQuality", () => {
    const spec = JSON.parse(readFileSync(specPath, "utf8"));
    const schemas = spec.components.schemas;

    const kinds = schemas.FieldValidationRules.oneOf.map(
      (ref: { $ref: string }) => ref.$ref.split("/").pop(),
    );
    expect(kinds).toEqual([
      "StringFieldRules",
      "NumberFieldRules",
      "DateFieldRules",
      "ObjectFieldRules",
      "ArrayFieldRules",
      "OtherFieldRules",
    ]);
    // Every rule carries its own attribution next to its value.
    expect(schemas.PresenceRule.required).toEqual([
      "target",
      "editedBy",
      "editedAt",
    ]);
    expect(schemas.StringFormatFreeTextRule.properties.charset.$ref).toBe(
      "#/components/schemas/StringCharsetPreset",
    );
    expect(
      schemas.ObjectFieldRules.properties.additionalProperties,
    ).toBeDefined();
    expect(schemas.ArrayFieldRules.properties.minItems).toBeDefined();

    const base = "/v4/workflows/{workflowId}/schema-validation-rules";
    for (const [path, method] of [
      [base, "get"],
      [base, "put"],
      [`${base}/{fieldName}`, "delete"],
    ]) {
      const schema =
        spec.paths[path][method].responses["200"].content["application/json"]
          .schema;
      expect(schema.required).toEqual(["rules"]);
    }
  });

  test("documents the workspace observability endpoint with a 1-365 day range", () => {
    const spec = JSON.parse(readFileSync(specPath, "utf8"));
    const operation =
      spec.paths["/v5/workspaces/{workspaceId}/observability"]?.get;

    expect(operation).toBeDefined();
    const days = operation.parameters.find(
      (p: { name: string }) => p.name === "days",
    );
    expect(days.description).toContain("1-365");
  });

  test("documents the v4 ticket fields used by client.support.createIssue", () => {
    const spec = JSON.parse(readFileSync(specPath, "utf8"));

    // Ticket creation goes through the single public entry point; there is no parallel v5 route.
    expect(spec.paths["/v5/support/issues"]).toBeUndefined();
    const post = spec.paths["/v4/support/issues"].post;
    const props = Object.keys(
      post.requestBody.content["application/json"].schema.properties,
    );
    expect(props).toEqual(
      expect.arrayContaining(["workflowId", "jobId", "copilotSessionId"]),
    );
    expect(props).not.toContain("pauseWorkflow");
    const accepted = Object.keys(
      post.responses["202"].content["application/json"].schema.properties,
    );
    expect(accepted).toEqual(
      expect.arrayContaining(["supportRequestId", "skipped", "reason"]),
    );
    expect(post.responses["409"]).toBeDefined();
  });
});
