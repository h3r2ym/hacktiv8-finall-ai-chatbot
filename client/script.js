const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const sendBtn = document.getElementById('send-btn');

// Simpan riwayat percakapan
const conversation = [];

const API_URL = 'http://localhost:3001/api/chat';

// Focus input on load
window.onload = () => input.focus();

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Disable input & button while waiting
  input.disabled = true;
  sendBtn.disabled = true;
  sendBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

  // Tampilkan pesan user di UI
  appendMessage('user', userMessage);
  input.value = '';

  // Tambahkan pesan user ke conversation history
  conversation.push({ role: 'user', text: userMessage });

  // Tampilkan indikator loading (typing animation)
  const loadingHtml = `
    <div class="typing-indicator">
      <span></span><span></span><span></span>
    </div>
  `;
  const loadingEl = appendMessage('bot', loadingHtml, true);

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Terjadi kesalahan pada server.');
    }

    const botReply = data.response;

    // Update loading bubble jadi balasan asli
    updateMessageContent(loadingEl, botReply);

    // Tambahkan balasan bot ke conversation history
    conversation.push({ role: 'model', text: botReply });

  } catch (error) {
    updateMessageContent(loadingEl, `❌ Error: ${error.message}`);
    // Hapus pesan user dari history karena gagal
    conversation.pop();
  } finally {
    // Re-enable input
    input.disabled = false;
    sendBtn.disabled = false;
    sendBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i>';
    input.focus();
  }
});

function appendMessage(sender, textOrHtml, isHtml = false) {
  const msgWrapper = document.createElement('div');
  msgWrapper.classList.add('message', sender);

  const msgContent = document.createElement('div');
  msgContent.classList.add('msg-content');

  if (isHtml) {
    msgContent.innerHTML = textOrHtml;
  } else {
    // Basic formatting for Gemini markdown (bold, newlines)
    const formattedText = textOrHtml
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
    msgContent.innerHTML = formattedText;
  }

  msgWrapper.appendChild(msgContent);
  chatBox.appendChild(msgWrapper);

  scrollToBottom();

  return msgContent;
}

function updateMessageContent(element, newText) {
  const formattedText = newText
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  element.innerHTML = formattedText;
  scrollToBottom();
}

function scrollToBottom() {
  chatBox.scrollTop = chatBox.scrollHeight;
}
