const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// Menyimpan riwayat percakapan untuk dikirim ke backend
let chatHistory = [];

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Tampilkan pesan user di layar
    appendMessage(text, 'user-message');
    userInput.value = '';

    // Indikator loading
    const loadingId = appendMessage('Aura sedang menganalisis...', 'bot-message');

    try {
        // Kirim permintaan ke Vercel Serverless Function
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: text,
                history: chatHistory
            })
        });

        const data = await response.json();

        // Hapus pesan loading
        document.getElementById(loadingId).remove();

        if (data.reply) {
            appendMessage(data.reply, 'bot-message');
            
            // Simpan riwayat untuk konteks Gemini
            chatHistory.push({ role: "user", parts: [{ text: text }] });
            chatHistory.push({ role: "model", parts: [{ text: data.reply }] });
        } else {
            appendMessage('Mohon maaf, terjadi kendala komunikasi.', 'bot-message');
        }

    } catch (error) {
        document.getElementById(loadingId).remove();
        appendMessage('Koneksi terputus. Silakan coba lagi.', 'bot-message');
    }
}

function appendMessage(text, className) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', className);
    msgDiv.innerHTML = text.replace(/\n/g, '<br>'); // Mengubah enter menjadi baris baru HTML
    
    // Memberikan ID unik untuk keperluan menghapus pesan loading
    const id = 'msg-' + Date.now();
    msgDiv.id = id;

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    
    return id;
}

sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});