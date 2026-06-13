import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { searchChunks } from './vectorStoreService';

const getChatModel = () => {
  return new ChatGoogleGenerativeAI({
    model: 'gemini-2.5-flash',
    maxOutputTokens: 2048,
    apiKey: process.env.GEMINI_API_KEY || '',
  });
};

export const generateRagResponse = async (query: string, userId: string) => {
  try {
    // 1. Retrieve relevant chunks from Pinecone
    const relevantChunks = await searchChunks(query, userId);

    // 2. Format chunks into context string
    let context = '';
    const sources = relevantChunks.map((chunk) => {
      context += `[Source: ${chunk.metadata.sourceDocument}]\n${chunk.pageContent}\n\n`;
      return {
        document: chunk.metadata.sourceDocument,
        chunkNumber: chunk.metadata.chunkNumber,
        content: chunk.pageContent,
      };
    });

    // 3. Construct prompt
    const prompt = `You are a helpful AI assistant. Answer the user's question only using the provided context. 
If the answer is not present in the context, say: "I could not find that information in the uploaded documents."

Context:
${context}

Question:
${query}

Answer:`;

    // 4. Call Gemini
    const model = getChatModel();
    const response = await model.invoke(prompt);

    return {
      answer: response.content as string,
      sources,
    };
  } catch (error: any) {
    throw new Error(`Failed to generate response: ${error.message}`);
  }
};
