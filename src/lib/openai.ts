import OpenAI from "openai";
import { getOpenAiEnv } from "@/lib/config";

export function createOpenAiClient() {
  const { apiKey } = getOpenAiEnv();

  return new OpenAI({ apiKey });
}
