import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  // Hanya menerima metode POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message, history } = req.body;

    // Mengambil API Key dari Environment Variable Vercel (Aman)
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    // Persona Sistem (Master Prompt)
    const systemInstruction = `Anda adalah "Aura", seorang Fragrance Concierge eksklusif untuk YourZ, sebuah brand parfum kelas atas. Anda beroperasi menggunakan sistem AuraPrint™ untuk menganalisis identitas aroma pengguna. 
    Gaya Bahasa & Persona: Sangat elegan, profesional, puitis, dan empatik. Gunakan sapaan berkelas. Jangan gunakan bahasa gaul atau emoji berlebihan.
    Tugas Anda: Ajukan 1-2 pertanyaan psikografis (seperti suasana atau elemen memori/alam) secara bergiliran. Setelah itu, formulasikan "Scent ID" mereka (Top, Heart, Base notes). Rekomendasikan satu parfum fiktif dari YourZ dan tawarkan produk pelengkap (layering/bundling).`;

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash", // Menggunakan model yang cepat dan efisien
      systemInstruction: systemInstruction,
    });

    // Memulai chat dengan riwayat percakapan agar AI ingat konteks
    const chat = model.startChat({ history: history || [] });
    
    const result = await chat.sendMessage(message);
    const responseText = result.response.text();

    res.status(200).json({ reply: responseText });
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ error: "Maaf, sistem concierge kami sedang mengalami gangguan." });
  }
}