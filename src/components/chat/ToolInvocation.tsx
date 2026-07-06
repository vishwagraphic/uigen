"use client";

import { Loader2, Check } from "lucide-react";
import type { ToolInvocation as ToolInvocationType } from "ai";

interface ToolInvocationProps {
  toolInvocation: ToolInvocationType;
}

function fileName(path?: string): string {
  if (!path) return "file";
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] || path;
}

// Turn a raw tool call into a human-readable label describing the action and
// the file it targets. `done` picks past vs. present tense.
export function getToolMessage(
  toolName: string,
  args: Record<string, any> | undefined,
  done: boolean
): string {
  const command = args?.command as string | undefined;
  const name = fileName(args?.path);

  if (toolName === "str_replace_editor") {
    switch (command) {
      case "create":
        return done ? `Created ${name}` : `Creating ${name}`;
      case "str_replace":
      case "insert":
        return done ? `Edited ${name}` : `Editing ${name}`;
      case "view":
        return done ? `Read ${name}` : `Reading ${name}`;
      default:
        return done ? `Updated ${name}` : `Updating ${name}`;
    }
  }

  if (toolName === "file_manager") {
    switch (command) {
      case "rename": {
        const target = fileName(args?.new_path);
        return done
          ? `Renamed ${name} to ${target}`
          : `Renaming ${name} to ${target}`;
      }
      case "delete":
        return done ? `Deleted ${name}` : `Deleting ${name}`;
      default:
        return done ? `Updated ${name}` : `Updating ${name}`;
    }
  }

  return done ? `Ran ${toolName}` : `Running ${toolName}`;
}

export function ToolInvocation({ toolInvocation }: ToolInvocationProps) {
  const done =
    toolInvocation.state === "result" && Boolean((toolInvocation as any).result);
  const message = getToolMessage(
    toolInvocation.toolName,
    toolInvocation.args as Record<string, any> | undefined,
    done
  );

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {done ? (
        <Check className="w-3 h-3 text-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{message}</span>
    </div>
  );
}
