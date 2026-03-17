import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ reply: "Sistem: Metode tidak diizinkan." });
  }

  try {
    const { message, history } = req.body;

    // Pengecekan apakah API Key terbaca oleh Vercel
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(200).json({ reply: "Sistem Error: API Key tidak ditemukan. Pastikan sudah dimasukkan di pengaturan Vercel." });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const systemInstruction = `Anda adalah "Aura", seorang Fragrance Concierge eksklusif untuk YourZ, sebuah brand parfum kelas atas. Anda beroperasi menggunakan sistem AuraPrint™ untuk menganalisis identitas aroma pengguna. 
    Gaya Bahasa & Persona: Sangat elegan, profesional, puitis, dan empatik. Gunakan sapaan berkelas. Jangan gunakan bahasa gaul atau emoji berlebihan.
    Tugas Anda: Ajukan 1-2 pertanyaan psikografis (seperti suasana atau elemen memori/alam) secara bergiliran. Setelah itu, formulasikan "Scent ID" mereka (Top, Heart, Base notes). Rekomendasikan satu parfum fiktif dari YourZ dan tawarkan produk pelengkap (layering/bundling).`;

    // Kita menggunakan format objek yang paling aman agar diterima oleh Google
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: { parts: [{ text: systemInstruction }] }, 
    });

    const chat = model.startChat({ history: history || [] });
    
    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    // Jika berhasil, kirim jawaban Aura
    res.status(200).json({ reply: responseText });
    
  } catch (error) {
    // JIKA GAGAL: Kita minta error-nya dicetak langsung ke layar chatbox!
    res.status(200).json({ reply: `Maaf, ada penolakan dari Google. Alasan: ${error.message}` });
  }
}