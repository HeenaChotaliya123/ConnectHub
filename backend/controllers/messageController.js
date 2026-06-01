import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

// @route GET /api/messages/conversations
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'username profilePic isOnline')
      .sort({ updatedAt: -1 });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/messages/:conversationId
export const getMessages = async (req, res) => {
  try {
    const conv = await Conversation.findOne({
      _id: req.params.conversationId,
      participants: req.user._id,
    });
    if (!conv) return res.status(404).json({ message: 'Conversation not found' });

    const messages = await Message.find({ conversation: req.params.conversationId })
      .populate('sender', 'username profilePic')
      .sort({ createdAt: 1 });

    // Mark messages from the other party as seen
    await Message.updateMany(
      { conversation: req.params.conversationId, sender: { $ne: req.user._id }, seen: false },
      { seen: true }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route POST /api/messages
export const sendMessage = async (req, res) => {
  try {
    const { recipientId, content, conversationId } = req.body;

    if (!content?.trim())
      return res.status(400).json({ message: 'Message content is required' });

    let conversation;

    if (conversationId) {
      conversation = await Conversation.findOne({ _id: conversationId, participants: req.user._id });
    } else if (recipientId) {
      conversation = await Conversation.findOne({
        participants: { $all: [req.user._id, recipientId], $size: 2 },
      });
      if (!conversation) {
        conversation = await Conversation.create({ participants: [req.user._id, recipientId] });
      }
    }

    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      content,
    });

    conversation.lastMessage = { text: content, sender: req.user._id, seen: false };
    conversation.updatedAt = new Date();
    await conversation.save();

    const populated = await message.populate('sender', 'username profilePic');

    // Emit to online participants
    const io = req.app.get('io');
    const onlineUsers = req.app.get('onlineUsers');

    conversation.participants.forEach((pId) => {
      if (pId.toString() !== req.user._id.toString()) {
        const sid = onlineUsers?.get(pId.toString());
        if (sid) io.to(sid).emit('newMessage', { message: populated, conversationId: conversation._id });
      }
    });

    res.status(201).json({ message: populated, conversationId: conversation._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
