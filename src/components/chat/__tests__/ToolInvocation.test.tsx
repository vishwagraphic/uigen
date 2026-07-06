import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocation, getToolMessage } from "../ToolInvocation";
import type { ToolInvocation as ToolInvocationType } from "ai";

afterEach(() => {
  cleanup();
});

function invocation(
  overrides: Partial<ToolInvocationType> & {
    args?: Record<string, any>;
  } = {}
): ToolInvocationType {
  return {
    toolCallId: "call-1",
    toolName: "str_replace_editor",
    args: {},
    state: "call",
    ...overrides,
  } as ToolInvocationType;
}

// getToolMessage — str_replace_editor
test("getToolMessage: create shows creating/created with file name", () => {
  const args = { command: "create", path: "/components/Card.jsx" };
  expect(getToolMessage("str_replace_editor", args, false)).toBe(
    "Creating Card.jsx"
  );
  expect(getToolMessage("str_replace_editor", args, true)).toBe(
    "Created Card.jsx"
  );
});

test("getToolMessage: str_replace shows editing/edited", () => {
  const args = { command: "str_replace", path: "/App.jsx" };
  expect(getToolMessage("str_replace_editor", args, false)).toBe(
    "Editing App.jsx"
  );
  expect(getToolMessage("str_replace_editor", args, true)).toBe(
    "Edited App.jsx"
  );
});

test("getToolMessage: insert is treated as an edit", () => {
  const args = { command: "insert", path: "/App.jsx" };
  expect(getToolMessage("str_replace_editor", args, true)).toBe(
    "Edited App.jsx"
  );
});

test("getToolMessage: view shows reading/read", () => {
  const args = { command: "view", path: "/App.jsx" };
  expect(getToolMessage("str_replace_editor", args, false)).toBe(
    "Reading App.jsx"
  );
  expect(getToolMessage("str_replace_editor", args, true)).toBe("Read App.jsx");
});

// getToolMessage — file_manager
test("getToolMessage: rename shows both file names", () => {
  const args = { command: "rename", path: "/Old.jsx", new_path: "/New.jsx" };
  expect(getToolMessage("file_manager", args, false)).toBe(
    "Renaming Old.jsx to New.jsx"
  );
  expect(getToolMessage("file_manager", args, true)).toBe(
    "Renamed Old.jsx to New.jsx"
  );
});

test("getToolMessage: delete shows deleting/deleted", () => {
  const args = { command: "delete", path: "/Card.jsx" };
  expect(getToolMessage("file_manager", args, false)).toBe("Deleting Card.jsx");
  expect(getToolMessage("file_manager", args, true)).toBe("Deleted Card.jsx");
});

// getToolMessage — fallbacks
test("getToolMessage: unknown command falls back to generic verb", () => {
  const args = { command: "mystery", path: "/A.jsx" };
  expect(getToolMessage("str_replace_editor", args, false)).toBe("Updating A.jsx");
});

test("getToolMessage: unknown tool falls back to tool name", () => {
  expect(getToolMessage("some_tool", {}, false)).toBe("Running some_tool");
  expect(getToolMessage("some_tool", {}, true)).toBe("Ran some_tool");
});

test("getToolMessage: missing path defaults to 'file'", () => {
  expect(getToolMessage("str_replace_editor", { command: "create" }, true)).toBe(
    "Created file"
  );
});

test("getToolMessage: handles undefined args", () => {
  expect(getToolMessage("str_replace_editor", undefined, false)).toBe(
    "Updating file"
  );
});

// Component rendering
test("ToolInvocation renders friendly message instead of raw tool name", () => {
  render(
    <ToolInvocation
      toolInvocation={invocation({
        args: { command: "create", path: "/Card.jsx" },
        state: "result",
        result: "Success",
      } as any)}
    />
  );

  expect(screen.getByText("Created Card.jsx")).toBeDefined();
  expect(screen.queryByText("str_replace_editor")).toBeNull();
});

test("ToolInvocation shows in-progress message when not yet done", () => {
  render(
    <ToolInvocation
      toolInvocation={invocation({
        args: { command: "create", path: "/Card.jsx" },
        state: "call",
      })}
    />
  );

  expect(screen.getByText("Creating Card.jsx")).toBeDefined();
});

test("ToolInvocation treats result state without a result value as in-progress", () => {
  render(
    <ToolInvocation
      toolInvocation={invocation({
        args: { command: "create", path: "/Card.jsx" },
        state: "result",
      } as any)}
    />
  );

  expect(screen.getByText("Creating Card.jsx")).toBeDefined();
});
