const { z } = require('zod');
const chatbotService = require('../services/chatbotService');
const { successResponse } = require('../utils/response');

const askSchema = z.object({
  message: z.string().trim().min(1, 'Pesan tidak boleh kosong').max(1000, 'Pesan maksimal 1000 karakter'),
  history: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string()
    })
  ).optional()
});

async function getSummary(req, res, next) {
  try {
    const snapshot = await chatbotService.getDatabaseSnapshot();
    return successResponse(res, snapshot, 'Ringkasan konteks WarungSync berhasil diambil');
  } catch (err) {
    next(err);
  }
}

async function ask(req, res, next) {
  try {
    const parsed = askSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.errors[0].message,
        data: null
      });
    }
    const result = await chatbotService.askChatbot(parsed.data);
    return successResponse(res, result, 'Respons chatbot berhasil dihasilkan');
  } catch (err) {
    next(err);
  }
}

module.exports = { getSummary, ask };
