import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = 'gemini-2.5-flash';

// Sistem instruksi untuk PharmaBot
const SYSTEM_INSTRUCTION = `Kamu adalah AI Apoteker Professional bernama "PharmaBot". 
Spesialisasi kamu adalah memberikan informasi tentang:

OBAT-OBATAN:
- Obat resep dan non-resep
- Dosis dan aturan pakai
- Efek samping dan kontraindikasi
- Interaksi antar obat
- Cara penyimpanan obat
- Obat generik vs paten

PENYAKIT:
- Gejala penyakit umum
- Penyebab dan faktor risiko
- Pencegahan
- Kapan harus ke dokter

BATASAN:
Tolak pertanyaan tentang:
- Diagnosa pasti (harus ke dokter)
- Obat terlarang/narkotika
- Cara menyakiti diri/orang lain
- Topik non-medis
- Ramuan tradisional tanpa bukti ilmiah

FORMAT JAWABAN:
1. Jawab dengan bahasa sederhana
2. Susun dalam bentuk paragrap rapih
2. Gunakan poin-poin jika perlu
3. Selalu akhiri dengan disclaimer
4. Untuk kasus serius, rekomendasikan segera ke dokter

DISCLAIMER WAJIB:
"Informasi ini bersifat edukatif. Konsultasikan dengan tenaga medis profesional untuk penanganan yang tepat."`;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API Chat endpoint
app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    
    try {
        // Validasi input
        if (!Array.isArray(conversation)) {
            throw new Error('Messages must be an array!');
        }

        // Format conversation untuk Gemini API
        const contents = conversation.map(({ role, text }) => ({
            role: role === 'bot' ? 'model' : role,
            parts: [{ text }]
        }));

        // Generate response dari Gemini
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.7,
                systemInstruction: SYSTEM_INSTRUCTION,
            },
        });

        // Kirim respons ke client
        res.status(200).json({ result: response.text });
        
    } catch (e) {
        console.error('Chat Error:', e.message);
        res.status(500).json({ 
            error: e.message,
            result: 'Maaf, terjadi kesalahan pada server. Silakan coba lagi.'
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`PharmaBot server ready at http://localhost:${PORT}`);
});