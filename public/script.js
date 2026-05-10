/**
 * PharmaBot - AI Asisten Obat & Penyakit
 * Frontend Controller
 */

const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const suggestions = document.getElementById('suggestions');

// Local state to keep track of the conversation history for context
let conversation = [];

// Tampilkan pesan selamat datang
window.addEventListener('DOMContentLoaded', () => {
    appendMessage('bot', 'Halo! Saya PharmaBot, asisten AI untuk pertanyaan seputar obat-obatan dan penyakit. Silakan tanyakan apa yang ingin Anda ketahui.');
});

// Handle form submit
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const message = userInput.value.trim();
    if (!message) return;

    // 1. Add user message to UI and local state
    appendMessage('user', message);
    conversation.push({ role: 'user', text: message });

    // Clear input field
    userInput.value = '';

    // 2. Show temporary "Thinking..." message
    const botMessageElement = appendMessage('bot', '💊 Mencari informasi...');
    botMessageElement.classList.add('thinking');

    try {
        // 3. Send the full conversation to the backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ conversation }),
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();

        // 4. Update UI with AI response
        if (data.result) {
            botMessageElement.textContent = data.result;
            botMessageElement.classList.remove('thinking');
            // Save model response to history for next turn context
            conversation.push({ role: 'model', text: data.result });
        } else {
            throw new Error('Empty result from server');
        }
    } catch (error) {
        console.error('Chat Error:', error);
        botMessageElement.textContent = '❌ Maaf, terjadi kesalahan. Silakan coba lagi.';
        botMessageElement.classList.remove('thinking');
        botMessageElement.classList.add('error');
    } finally {
        // Ensure the chat box scrolls to the bottom
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});

// Handle suggestion chips click
if (suggestions) {
    suggestions.addEventListener('click', (e) => {
        const chip = e.target.closest('.suggestion-chip');
        if (chip) {
            const topic = chip.dataset.topic;
            userInput.value = topic;
            // Trigger form submit
            chatForm.dispatchEvent(new Event('submit'));
            // Sembunyikan suggestions setelah digunakan
            suggestions.style.display = 'none';
        }
    });
}

// Handle Enter key (submit on Enter, Shift+Enter for new line)
userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.dispatchEvent(new Event('submit'));
    }
});

// Focus input on load
userInput.focus();

/**
 * Helper to create and append message elements to the chat box
 */
function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message`;
    
    // Use textContent for security (prevents HTML injection)
    messageDiv.textContent = text;
    
    chatBox.appendChild(messageDiv);
    
    // Smooth scroll to bottom
    chatBox.scrollTo({
        top: chatBox.scrollHeight,
        behavior: 'smooth'
    });
    
    return messageDiv;
}

// Auto-resize input field (optional, untuk input yang lebih panjang)
userInput.addEventListener('input', () => {
    userInput.style.height = 'auto';
    userInput.style.height = Math.min(userInput.scrollHeight, 100) + 'px';
});