import Link from 'next/link';
import { ArrowRight, Bot, Sparkles, FileText, Lock } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-white">
      <main className="z-10 flex flex-col items-center text-center px-4 max-w-4xl mx-auto animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 mb-8 text-sm font-medium text-blue-700 border border-blue-100">
          <Sparkles className="w-4 h-4" />
          <span>Introducing NexAI 2.0</span>
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6">
          Chat with your <br className="hidden md:block" />
          <span className="text-blue-600">knowledge base.</span>
        </h1>

        <p className="text-lg text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
          Upload your PDFs, DOCX, and text files. Experience a seamless, lightning-fast RAG chatbot that grounds every answer in your secure documents.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="/register" className="btn-primary px-8 py-3.5 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-lg">
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link href="/login" className="px-8 py-3.5 rounded-lg font-semibold text-gray-700 border border-gray-300 flex items-center justify-center gap-2 transition-all hover:bg-gray-50">
            Log In to Dashboard
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
          <FeatureCard
            icon={<FileText className="w-6 h-6 text-blue-600" />}
            title="Smart Document Processing"
            description="Upload PDFs and DOCX files. We automatically extract, chunk, and vectorize the content."
          />
          <FeatureCard
            icon={<Bot className="w-6 h-6 text-purple-600" />}
            title="Generative AI Answers"
            description="Powered by Gemini, experience fluent conversations grounded strictly in your context."
          />
          <FeatureCard
            icon={<Lock className="w-6 h-6 text-emerald-600" />}
            title="Private & Secure"
            description="Your documents are securely stored and embedded. JWT auth ensures only you access your data."
          />
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="card p-6 rounded-xl transition-all duration-200 hover:shadow-md">
      <div className="w-11 h-11 rounded-lg bg-gray-50 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-1">{title}</h3>
      <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
