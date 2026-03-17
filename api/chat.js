import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ reply: "Sistem: Metode tidak diizinkan." });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(200).json({ reply: "Sistem Error: API Key tidak ditemukan di pengaturan Vercel." });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: "Anda adalah Aura, Fragrance Concierge eksklusif untuk YourZ. Gaya bahasa Anda sangat elegan, profesional, dan puitis. Tugas Anda: Ajukan 1-2 pertanyaan psikografis untuk menemukan Scent ID pengguna. Rekomendasikan parfum fiktif YourZ."
    });

    const chat = model.startChat({ history: req.body.history || [] });
    const result = await chat.sendMessage(req.body.message);
    
    // Jika sukses, kirim balasan Aura
    res.status(200).json({ reply: result.response.text() });
    
  } catch (error) {
    // JIKA GAGAL: Pesan error asli dari Google akan dicetak di layar chatbox
    res.status(200).json({ reply: `Error Sistem Backend: ${error.message}` });
  }
}