'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Bot, User, Send, Plus, MessageSquare, Loader2, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import DashboardShell from '@/components/DashboardShell';
import api from '@/lib/axios';

function ChatInterface() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const chatIdParam = searchParams.get('id');

  const [chatId, setChatId] = useState<string | null>(chatIdParam);
  const [chats, setChats] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingHistory, setFetchingHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchChats = async () => {
    try {
      const { data } = await api.get('/chat');
      setChats(data);
    } catch (error) {
      console.error('Failed to fetch chats', error);
    }
  };

  const fetchChatHistory = async (id: string) => {
    setFetchingHistory(true);
    try {
      const { data } = await api.get(`/chat/${id}`);
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Failed to fetch chat history', error);
      router.push('/chat');
    } finally {
      setFetchingHistory(false);
    }
  };

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    if (chatIdParam) {
      setChatId(chatIdParam);
      fetchChatHistory(chatIdParam);
    } else {
      setChatId(null);
      setMessages([]);
    }
  }, [chatIdParam]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input, timestamp: new Date() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/chat', {
        message: userMessage.content,
        chatId: chatId,
      });

      setMessages((prev) => [...prev, data.message]);

      if (!chatId) {
        setChatId(data.chatId);
        router.push(`/chat?id=${data.chatId}`);
        fetchChats();
      }
    } catch (error: any) {
      const errorMessage = {
        role: 'ai',
        content: `Error: ${error.response?.data?.message || 'Failed to get response.'}`,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    router.push('/chat');
  };

  return (
    <DashboardShell>
      <div className="flex h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)] -m-6 md:-m-8 bg-white overflow-hidden">

        {/* Chat History Sidebar */}
        <div className="hidden md:flex w-60 flex-col border-r border-gray-200 bg-gray-50">
          <div className="p-3 border-b border-gray-200">
            <button
              onClick={startNewChat}
              className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 py-2 rounded-lg transition-all text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              New Chat
            </button>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
            {chats.map((chat) => (
              <button
                key={chat._id}
                onClick={() => router.push(`/chat?id=${chat._id}`)}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-all text-sm ${
                  chatId === chat._id
                    ? 'bg-white text-slate-900 shadow-sm border border-gray-200 font-medium'
                    : 'text-gray-600 hover:bg-white hover:text-gray-900'
                }`}
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{chat.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col relative">

          {/* Header (Mobile only) */}
          <div className="md:hidden p-3 border-b border-gray-200 flex justify-end">
            <button
              onClick={startNewChat}
              className="flex items-center justify-center gap-1 text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg text-sm hover:bg-gray-50"
            >
              <Plus className="w-4 h-4" />
              New
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8 space-y-5">
            {fetchingHistory ? (
              <div className="flex justify-center items-center h-full">
                <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-5">
                  <Bot className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">How can I help you today?</h2>
                <p className="text-gray-500 max-w-md text-sm">
                  Ask a question about your uploaded documents. I&apos;ll search through your knowledge base to find the answer.
                </p>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex gap-3 max-w-4xl mx-auto w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'ai' && (
                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  )}

                  <div className={`
                    max-w-[80%] md:max-w-[70%] rounded-2xl px-4 py-3
                    ${msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-sm'
                      : 'bg-gray-100 text-slate-900 rounded-tl-sm'
                    }
                  `}>
                    <div className={`prose max-w-none text-sm prose-p:leading-relaxed ${
                      msg.role === 'user' ? 'prose-invert' : 'prose-slate'
                    }`}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    </div>

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-1 text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wider">
                          <Info className="w-3 h-3" />
                          Sources
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((source: any, idx: number) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-gray-200 text-xs text-gray-600"
                              title={source.content}
                            >
                              {source.document} (Chunk {source.chunkNumber})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="w-5 h-5 text-gray-600" />
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex gap-3 max-w-4xl mx-auto w-full justify-start">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 md:p-5 bg-white border-t border-gray-200">
            <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your documents..."
                className="w-full input-field rounded-xl py-3 pl-5 pr-12"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="absolute right-1.5 top-1.5 bottom-1.5 w-9 h-9 flex items-center justify-center rounded-lg btn-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </form>
            <p className="text-center text-xs text-gray-400 mt-2">
              NexAI can make mistakes. Consider verifying important information with the source documents.
            </p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <DashboardShell>
        <div className="flex h-full items-center justify-center">
          <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
        </div>
      </DashboardShell>
    }>
      <ChatInterface />
    </Suspense>
  );
}
