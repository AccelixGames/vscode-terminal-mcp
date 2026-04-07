import type { SessionManager } from "../../terminal/session-manager.js";
import type { McpToolResponse } from "../../types/index.js";
import { terminalSendInputSchema } from "./schemas.js";

export async function handleTerminalSendInput(
  params: unknown,
  sessionManager: SessionManager,
): Promise<McpToolResponse> {
  const input = terminalSendInputSchema.parse(params);

  const session = sessionManager.getSession(input.sessionId);
  if (!session) {
    return {
      content: [
        {
          type: "text",
          text: `Error: Session "${input.sessionId}" not found. Use terminal_list to see active sessions.`,
        },
      ],
      isError: true,
    };
  }

  // Security: validate input against blocklist (same as exec/run)
  const validation = sessionManager.validateCommand(input.input);
  if (!validation.valid) {
    return {
      content: [
        {
          type: "text",
          text: `Input blocked: ${validation.reason}`,
        },
      ],
      isError: true,
    };
  }

  session.sendInput(input.input, input.pressEnter ?? true);

  return {
    content: [
      {
        type: "text",
        text: `Input sent to ${input.sessionId} (${input.input.length} chars${input.pressEnter ?? true ? " + Enter" : ""})`,
      },
    ],
  };
}
