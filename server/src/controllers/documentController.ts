import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import Document from '../models/Document';
import { extractTextFromFile } from '../services/textExtractionService';
import { vectorizeDocument } from '../services/vectorStoreService';
import fs from 'fs';
import { Pinecone } from '@pinecone-database/pinecone';

// @desc    Upload a document, process text, vectorize, and store metadata
// @route   POST /api/documents/upload
// @access  Private
export const uploadDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }
    const { originalname, mimetype, path: filePath } = req.file;
    const userId = req.user._id;

    // Create document record in DB (unvectorized initially)
    const newDoc = await Document.create({
      userId,
      fileName: originalname,
      fileType: mimetype,
      vectorized: false,
    });

    try {
      // Extract Text
      const text = await extractTextFromFile(filePath, mimetype);

      // Vectorize Document and store in Pinecone
      await vectorizeDocument(text, originalname, newDoc._id.toString(), userId.toString());

      // Update document as vectorized
      newDoc.vectorized = true;
      await newDoc.save();

      // Clean up the uploaded file to save space
      fs.unlinkSync(filePath);

      res.status(201).json(newDoc);
    } catch (processingError: any) {
      // If processing fails, delete the document record and file
      await Document.findByIdAndDelete(newDoc._id);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      throw processingError;
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all documents for user
// @route   GET /api/documents
// @access  Private
export const getDocuments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }
    const documents = await Document.find({ userId: req.user._id }).sort({ uploadDate: -1 });
    res.json(documents);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a document
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }
    const documentId = req.params.id;
    const document = await Document.findOne({ _id: documentId as string, userId: req.user._id as unknown as string });

    if (!document) {
      res.status(404).json({ message: 'Document not found' });
      return;
    }

    // Delete from MongoDB
    await Document.findByIdAndDelete(documentId);

    // Try to delete from Pinecone (using metadata filter if supported by user's plan)
    try {
      const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY as string });
      const index = pc.Index(process.env.PINECONE_INDEX_NAME as string);
      
      // Pinecone doesn't always support delete by metadata cleanly on free tiers, 
      // but we will attempt it.
      // Alternatively, we could fetch IDs first, but let's assume metadata deletion is supported or ignore errors
      // Not awaiting to avoid blocking if metadata delete is not allowed
      index.deleteMany({ documentId: documentId }).catch(e => console.error('Pinecone delete error:', e));
    } catch (e) {
      console.error('Failed to init pinecone for deletion:', e);
    }

    res.json({ message: 'Document removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
