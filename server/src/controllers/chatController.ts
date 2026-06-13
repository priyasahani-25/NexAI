import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import Chat from '../models/Chat';
import { generateRagResponse } from '../services/chatService';

// @desc    Send a message and get AI response
// @route   POST /api/chat
// @access  Private
export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }
    const { message, chatId } = req.body;
    const userId = req.user._id;

    if (!message) {
      res.status(400).json({ message: 'Message is required' });
      return;
    }

    let chat;
    
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, userId });
      if (!chat) {
        res.status(404).json({ message: 'Chat not found' });
        return;
      }
    } else {
      chat = new Chat({
        userId,
        title: message.substring(0, 40) + '...', // simple title generation
        messages: [],
      });
    }

    // Add user message
    chat.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date(),
    });

    // Generate AI response
    const { answer, sources } = await generateRagResponse(message, userId.toString());

    // Add AI message
    chat.messages.push({
      role: 'ai',
      content: answer,
      timestamp: new Date(),
      sources,
    });

    await chat.save();

    res.json({
      chatId: chat._id,
      message: chat.messages[chat.messages.length - 1], // Return the AI message
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all chats for a user
// @route   GET /api/chat
// @access  Private
export const getChats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }
    const chats = await Chat.find({ userId: req.user._id })
      .select('-messages') // exclude messages for the list view
      .sort({ updatedAt: -1 });
    res.json(chats);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get chat history
// @route   GET /api/chat/:id
// @access  Private
export const getChatHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }
    const chat = await Chat.findOne({ _id: req.params.id as string, userId: req.user._id as unknown as string });
    if (!chat) {
      res.status(404).json({ message: 'Chat not found' });
      return;
    }
    res.json(chat);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a chat
// @route   DELETE /api/chat/:id
// @access  Private
export const deleteChat = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }
    const chat = await Chat.findOneAndDelete({ _id: req.params.id as string, userId: req.user._id as unknown as string });
    if (!chat) {
      res.status(404).json({ message: 'Chat not found' });
      return;
    }
    res.json({ message: 'Chat removed' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
