import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeStore } from '@langchain/pinecone';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

let pinecone: Pinecone | null = null;

const initPinecone = () => {
  if (!pinecone) {
    pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY as string,
    });
  }
  return pinecone;
};

// Custom embedding class to truncate vectors for Pinecone dimension limits
class TruncatedGoogleGenerativeAIEmbeddings extends GoogleGenerativeAIEmbeddings {
  async embedDocuments(texts: string[]): Promise<number[][]> {
    const vectors = await super.embedDocuments(texts);
    // Truncate to 1024 dimensions
    return vectors.map(vec => vec.slice(0, 1024));
  }

  async embedQuery(text: string): Promise<number[]> {
    const vector = await super.embedQuery(text);
    return vector.slice(0, 1024);
  }
}

const getEmbeddings = () => {
  return new TruncatedGoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY || '',
    model: 'gemini-embedding-001',
  });
};

export const vectorizeDocument = async (
  text: string,
  fileName: string,
  documentId: string,
  userId: string
) => {
  const pc = initPinecone();
  const index = pc.Index(process.env.PINECONE_INDEX_NAME as string);
  const embeddings = getEmbeddings();

  // Split text
  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const docs = await textSplitter.createDocuments([text], [{
    sourceDocument: fileName,
    documentId,
    userId,
  }]);

  // Add chunk number to metadata
  const docsWithChunkNumbers = docs.map((doc: any, index: number) => ({
    ...doc,
    metadata: {
      ...doc.metadata,
      chunkNumber: index,
    },
  }));

  // Store in Pinecone
  await PineconeStore.fromDocuments(docsWithChunkNumbers, embeddings, {
    pineconeIndex: index,
    maxConcurrency: 5,
  });
};

export const searchChunks = async (query: string, userId: string) => {
  const pc = initPinecone();
  const index = pc.Index(process.env.PINECONE_INDEX_NAME as string);
  const embeddings = getEmbeddings();

  const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex: index,
  });

  // Search top 5 relevant chunks, filtering by userId to ensure privacy
  const results = await vectorStore.similaritySearch(query, 5, {
    userId: userId,
  });

  return results;
};
