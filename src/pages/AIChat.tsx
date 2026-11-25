import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Send,
  Plus,
  Smartphone,
  Camera,
  Gamepad2,
  Wallet,
  Bot,
  User,
  Loader2,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { askAI } from "../services/aiApi";
import { usePersonal, updatePersonal } from "../services/personal";

const suggestions = [
  {
    icon: Smartphone,
    title: "Compare smartphones",
    prompt: "Compare iPhone 15 Pro and Google Pixel 8 Pro",
  },
  {
    icon: Camera,
    title: "Best camera phones",
    prompt: "Recommend smartphones with excellent cameras",
  },
  {
    icon: Gamepad2,
    title: "Gaming smartphones",
    prompt: "Recommend smartphones suitable for gaming",
  },
  {
    icon: Wallet,
    title: "Budget recommendations",
    prompt: "Which smartphones have available prices under $500?",
  },
];

export default function AIChat() {
  const { personal } = usePersonal();
  const messages = personal.messages;
  const setMessages = (
    fn: typeof messages | ((p: typeof messages) => typeof messages),
  ) =>
    updatePersonal((current)=>({
      messages: (typeof fn === "function" ? fn(current.messages) : fn).slice(
        -60,
      ),
    }));
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading, error]);

  async function sendMessage(text: string) {
    const message = text.trim();

    if (!message || loading) return;

    setError("");
    setInput("");
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        role: "user",
        content: message,
      },
    ]);

    try {
      const response = await askAI(
        message,
        undefined,
        messages.map(({ role, content }) => ({ role, content })),
      );

      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.answer,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    if (loading) return;

    setMessages([]);
    setInput("");
    setError("");
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#faf9ff]">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-violet-100 bg-white px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-600 p-3 text-white">
            <Sparkles size={22} />
          </div>

          <div>
            <h1 className="font-bold text-gray-900">CellSense AI</h1>

            <p className="text-xs text-gray-500">
              Your intelligent smartphone assistant
            </p>
          </div>
        </div>

        <button
          onClick={newChat}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-violet-200 px-4 py-2 text-sm font-medium text-violet-700 disabled:opacity-50"
        >
          <Plus size={16} />
          New chat
        </button>
      </header>

      {/* Conversation */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-3xl">
          {messages.length === 0 && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-100 text-violet-600">
                <Sparkles size={36} />
              </div>

              <h2 className="text-3xl font-bold text-gray-900">
                Find your perfect smartphone
              </h2>

              <p className="mx-auto mt-3 max-w-md text-gray-500">
                Ask me about smartphones, compare specifications, explore prices
                and get intelligent recommendations.
              </p>

              <div className="mt-10 grid gap-3 sm:grid-cols-2">
                {suggestions.map((item) => (
                  <button
                    key={item.title}
                    onClick={() => sendMessage(item.prompt)}
                    className="rounded-2xl border border-violet-100 bg-white p-5 text-left transition hover:border-violet-400 hover:bg-violet-50"
                  >
                    <item.icon size={24} className="mb-3 text-violet-600" />

                    <h3 className="font-semibold text-gray-900">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">{item.prompt}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`mb-6 flex gap-3 ${
                message.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  message.role === "user"
                    ? "bg-gray-200 text-gray-700"
                    : "bg-violet-600 text-white"
                }`}
              >
                {message.role === "user" ? (
                  <User size={18} />
                ) : (
                  <Bot size={18} />
                )}
              </div>

              <div
                className={`min-w-0 max-w-[85%] rounded-2xl px-5 py-4 ${
                  message.role === "user"
                    ? "bg-violet-600 text-white"
                    : "border border-violet-100 bg-white text-gray-800"
                }`}
              >
                {message.role === "user" ? (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                  <div className="overflow-x-auto text-sm leading-relaxed [&_p]:mb-3 [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:font-semibold [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-gray-200 [&_td]:p-2 [&_th]:border [&_th]:border-gray-200 [&_th]:bg-violet-50 [&_th]:p-2">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-violet-600 p-2 text-white">
                <Bot size={20} />
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-violet-100 bg-white px-5 py-4">
                <Loader2 size={18} className="animate-spin text-violet-600" />

                <span className="text-sm text-gray-500">
                  CellSense AI is analyzing your question...
                </span>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      {/* Message input */}
      <footer className="border-t border-violet-100 bg-white p-4">
        <div className="mx-auto max-w-3xl">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage(input);
            }}
            className="flex items-end gap-3 rounded-2xl border border-violet-200 bg-white p-3 focus-within:border-violet-500"
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="Ask about a phone, budget or comparison…"
              rows={2}
              maxLength={2000}
              className="flex-1 resize-none bg-transparent px-2 py-1 text-sm text-gray-900 outline-none"
            />

            <button
              type="submit"
              aria-label="Send message"
              disabled={!input.trim() || loading}
              className="rounded-xl bg-violet-600 p-3 text-white transition hover:bg-violet-700 disabled:opacity-40"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </button>
          </form>


        </div>
      </footer>
    </div>
  );
}
