const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface AIResponse {
  success: boolean;
  model: string;
  answer: string;
  phones: {
    id: number;
    name: string;
    brand: string;
  }[];
}

export async function askAI(
  message: string,
  phoneIds?: number[],
  history?: { role: string; content: string }[],
): Promise<AIResponse> {
  const response = await fetch(`${API_URL}/api/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message, phoneIds, history }),
    signal: AbortSignal.timeout(120000),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || "Unable to connect to CellSense AI");
  }

  return data;
}
