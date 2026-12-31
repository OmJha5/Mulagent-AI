import type { IArtifact } from "@/redux/messageSlice";
import { api } from "@/utils/axios";

export interface ISendPromptPayload {
  prompt: string;
  conversationId: string;
  agent: string;
}

export interface ISendPromptResponse {
  botResponse: string;
  remainingCredits?: number;
  images?: string[];
  artifacts?: IArtifact[];
}

async function sendPrompt(
  payload: ISendPromptPayload,
): Promise<ISendPromptResponse | null> {
  try {
    const { data } = await api.post<ISendPromptResponse>(
      "/api/agent/chat",
      payload,
    );
    return data;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export default sendPrompt;
