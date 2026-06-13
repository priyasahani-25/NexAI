import express from 'express';
import { sendMessage, getChats, getChatHistory, deleteChat } from '../controllers/chatController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

router.post('/', protect, sendMessage);
router.get('/', protect, getChats);
router.get('/:id', protect, getChatHistory);
router.delete('/:id', protect, deleteChat);

export default router;
