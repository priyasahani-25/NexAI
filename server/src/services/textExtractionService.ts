import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
const pdfParse = require('pdf-parse');

export const extractTextFromFile = async (filePath: string, fileType: string): Promise<string> => {
  const ext = path.extname(filePath).toLowerCase();
  console.log(`Extracting text from: ${filePath} (Type: ${fileType})`);
  
  try {
    if (ext === '.pdf' || fileType === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return cleanText(data.text);
    } else if (ext === '.docx' || fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ path: filePath });
      return cleanText(result.value);
    } else if (ext === '.txt' || fileType === 'text/plain') {
      const text = fs.readFileSync(filePath, 'utf8');
      return cleanText(text);
    } else {
      throw new Error(`Unsupported file type: ${ext || fileType}`);
    }
  } catch (error: any) {
    throw new Error(`Failed to extract text: ${error.message}`);
  }
};

const cleanText = (text: string): string => {
  return text
    .replace(/\s+/g, ' ') // Remove extra spaces and newlines
    .replace(/[^\x20-\x7E]/g, '') // Remove non-printable characters
    .trim();
};
