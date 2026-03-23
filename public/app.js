const chatForm = document.getElementById('chat-form');
const promptInput = document.getElementById('prompt');
const chatStream = document.getElementById('chat-stream');
const sendButton = document.getElementById('send-button');
const statusPill = document.getElementById('status-pill');
const messageTemplate = document.getElementById('message-template');

const messages = [];

const resizeTextarea = () => {
  promptInput.style.height = 'auto';
  promptInput.style.height = `${Math.min(promptInput.scrollHeight, 180)}px`;
};

const appendMessage = (role, content) => {
  const fragment = messageTemplate.content.cloneNode(true);
  const article = fragment.querySelector('.message');
  const roleEl = fragment.querySelector('.message-role');
  const textEl = fragment.querySelector('p');

  article.classList.add(role);
  roleEl.textContent = role === 'user' ? 'You' : 'Assistant';
  textEl.textContent = content;

  chatStream.appendChild(fragment);
  chatStream.scrollTop = chatStream.scrollHeight;
};

const setLoadingState = (isLoading) => {
  sendButton.disabled = isLoading;
  sendButton.textContent = isLoading ? 'Thinking…' : 'Send';
  promptInput.disabled = isLoading;
};

const updateStatus = async () => {
  try {
    const response = await fetch('/api/health');
    const data = await response.json();

    if (data.configured) {
      statusPill.textContent = `Ready · ${data.model}`;
      statusPill.classList.add('ready');
    } else {
      statusPill.textContent = 'Missing API key';
      statusPill.classList.add('warning');
    }
  } catch (_error) {
    statusPill.textContent = 'Server unavailable';
    statusPill.classList.add('warning');
  }
};

chatForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const prompt = promptInput.value.trim();
  if (!prompt) {
    return;
  }

  messages.push({ role: 'user', content: prompt });
  appendMessage('user', prompt);
  promptInput.value = '';
  resizeTextarea();
  setLoadingState(true);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ messages })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong while contacting the server.');
    }

    messages.push({ role: 'assistant', content: data.reply });
    appendMessage('assistant', data.reply);
  } catch (error) {
    appendMessage('assistant', `Sorry — ${error.message}`);
  } finally {
    setLoadingState(false);
    promptInput.focus();
  }
});

promptInput.addEventListener('input', resizeTextarea);
promptInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

resizeTextarea();
updateStatus();
