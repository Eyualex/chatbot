const chatBox = document.getElementById("chat-box");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const typingIndicator = document.getElementById("typing-indicator");
const apiConfig = document.getElementById("api-config");
const chatStatus = document.getElementById("chat-status");

// Load chat history from localStorage
let chatHistory = JSON.parse(localStorage.getItem('chatHistory')) || [];
let apiKey = localStorage.getItem('openai-api-key');
let isApiConnected = false;
let chatSessions = JSON.parse(localStorage.getItem('chatSessions')) || [];
let currentSessionId = 'current';
let uploadedImage = null;

// Possible bot responses
const fortunes = [
  "✨ You will build an amazing website today!",
  "🌍 A big opportunity is coming your way.",
  "💡 Your ideas will inspire others.",
  "🎉 Happiness will follow you this week!",
  "⚡ Unexpected luck is around the corner.",
  "🌟 Your creativity will shine bright today!",
  "🚀 Success is just around the corner!",
  "🎯 Focus and determination will lead you to victory!"
];

const jokes = [
  "Why don't scientists trust atoms? Because they make up everything! 😄",
  "Why did the scarecrow win an award? He was outstanding in his field! 🌾",
  "What do you call a fake noodle? An impasta! 🍝",
  "Why don't eggs tell jokes? They'd crack each other up! 🥚",
  "What do you call a bear with no teeth? A gummy bear! 🐻"
];

const compliments = [
  "You're absolutely amazing! 🌟",
  "Your positive energy is contagious! ⚡",
  "You have such a great sense of humor! 😄",
  "You're incredibly thoughtful and kind! 💝",
  "Your creativity knows no bounds! 🎨",
  "You make the world a better place! 🌍"
];

// Get current time
function getCurrentTime() {
  return new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

// Add message to chat
function addMessage(message, className) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add(className);
  
  const messageContent = document.createElement("div");
  messageContent.textContent = message;
  msgDiv.appendChild(messageContent);
  
  const timeDiv = document.createElement("div");
  timeDiv.classList.add("message-time");
  timeDiv.textContent = getCurrentTime();
  msgDiv.appendChild(timeDiv);
  
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight; // Auto scroll
  
  // Save to chat history
  chatHistory.push({
    message: message,
    className: className,
    timestamp: getCurrentTime()
  });
  localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

// Add message with image to chat
function addMessageWithImage(message, imageSrc, className) {
  const msgDiv = document.createElement("div");
  msgDiv.classList.add(className);
  
  const messageContent = document.createElement("div");
  messageContent.textContent = message;
  msgDiv.appendChild(messageContent);
  
  // Add image if provided
  if (imageSrc) {
    const imageDiv = document.createElement("div");
    imageDiv.style.marginTop = "10px";
    imageDiv.style.borderRadius = "10px";
    imageDiv.style.overflow = "hidden";
    imageDiv.style.maxWidth = "200px";
    
    const img = document.createElement("img");
    img.src = imageSrc;
    img.style.width = "100%";
    img.style.height = "auto";
    img.style.maxHeight = "150px";
    img.style.objectFit = "cover";
    
    imageDiv.appendChild(img);
    msgDiv.appendChild(imageDiv);
  }
  
  const timeDiv = document.createElement("div");
  timeDiv.classList.add("message-time");
  timeDiv.textContent = getCurrentTime();
  msgDiv.appendChild(timeDiv);
  
  chatBox.appendChild(msgDiv);
  chatBox.scrollTop = chatBox.scrollHeight; // Auto scroll
  
  // Save to chat history
  chatHistory.push({
    message: message,
    image: imageSrc,
    className: className,
    timestamp: getCurrentTime()
  });
  localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

// Show typing indicator
function showTypingIndicator() {
  typingIndicator.style.display = 'flex';
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Hide typing indicator
function hideTypingIndicator() {
  typingIndicator.style.display = 'none';
}

// API Key Management
function saveApiKey() {
  const apiKeyInput = document.getElementById("api-key-input");
  const key = apiKeyInput.value.trim();
  
  if (!key) {
    alert("Please enter a valid API key");
    return;
  }
  
  if (!key.startsWith('sk-')) {
    alert("Please enter a valid OpenAI API key (should start with 'sk-')");
    return;
  }
  
  apiKey = key;
  localStorage.setItem('openai-api-key', key);
  isApiConnected = true;
  
  // Hide config and update status
  apiConfig.classList.remove('show');
  updateChatStatus();
  
  // Add success message
  addMessage("✅ Connected to ChatGPT! I'm now powered by AI!", "bot-message");
}

function updateChatStatus() {
  if (isApiConnected && apiKey) {
    chatStatus.textContent = "Online (ChatGPT)";
    chatStatus.className = "chat-status online";
  } else {
    chatStatus.textContent = "Offline (Basic Mode)";
    chatStatus.className = "chat-status offline";
  }
}

// Clear chat function
function clearChat() {
  chatBox.innerHTML = '';
  chatHistory = [];
  localStorage.removeItem('chatHistory');
  
  // Add welcome message back
  const welcomeMsg = document.createElement("div");
  welcomeMsg.classList.add("bot-message");
  const mode = isApiConnected ? "AI-powered" : "enhanced";
  welcomeMsg.innerHTML = `
    🤖 Hi! I'm your ${mode} chatbot. Ask me anything!
    <div class="message-time">${getCurrentTime()}</div>
  `;
  chatBox.appendChild(welcomeMsg);
}

// ChatGPT API Integration
async function callChatGPT(userMessage) {
  if (!apiKey || !isApiConnected) {
    console.log('API key not available or not connected');
    return null;
  }

  try {
    console.log('Calling ChatGPT API...');
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a knowledgeable, helpful AI assistant. Provide detailed, accurate, and comprehensive responses. Be thorough in your explanations while keeping them engaging. Use emojis occasionally to make conversations more fun.'
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      })
    });

    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error Response:', errorText);
      
      if (response.status === 429) {
        return "🚫 Rate limit exceeded! Please wait a few minutes and try again, or check your OpenAI account usage.";
      } else if (response.status === 401) {
        return "🔑 Invalid API key! Please check your OpenAI API key.";
      } else if (response.status === 402) {
        return "💳 Payment required! Please add credits to your OpenAI account.";
      } else {
        throw new Error(`API Error: ${response.status} - ${errorText}`);
      }
    }

    const data = await response.json();
    console.log('API Response:', data);
    
    if (data.choices && data.choices[0] && data.choices[0].message) {
      return data.choices[0].message.content;
    } else {
      console.error('Unexpected API response format:', data);
      return null;
    }
  } catch (error) {
    console.error('ChatGPT API Error:', error);
    return null;
  }
}

// Bot logic
function botResponse(userMsg) {
  const msg = userMsg.toLowerCase();

  // Greetings
  if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    return "👋 Hey there! How's your day going?";
  } 
  
  // How are you responses
  else if (msg.includes("how are you") || msg.includes("how's it going")) {
    return "🤖 I'm doing fantastic, thanks for asking! Ready to chat about anything!";
  } 
  
  // Future/fortune telling
  else if (msg.includes("future") || msg.includes("fortune") || msg.includes("predict")) {
    return fortunes[Math.floor(Math.random() * fortunes.length)];
  } 
  
  // Jokes
  else if (msg.includes("joke") || msg.includes("funny") || msg.includes("laugh")) {
    return jokes[Math.floor(Math.random() * jokes.length)];
  }
  
  // Compliments
  else if (msg.includes("compliment") || msg.includes("nice") || msg.includes("good")) {
    return compliments[Math.floor(Math.random() * compliments.length)];
  }
  
  // Weather
  else if (msg.includes("weather")) {
    return "🌤️ I'd love to help with weather, but I'm not connected to weather services yet! Try asking your local weather app!";
  }
  
  // Time
  else if (msg.includes("time") || msg.includes("what time")) {
    return `🕐 The current time is ${getCurrentTime()}`;
  }
  
  // Date
  else if (msg.includes("date") || msg.includes("what day")) {
    const today = new Date().toLocaleDateString();
    return `📅 Today is ${today}`;
  }
  
  // Help
  else if (msg.includes("help") || msg.includes("what can you do")) {
    return "🤖 I can tell jokes, give compliments, predict fortunes, tell time, and have friendly conversations! Try asking me for a joke or compliment!";
  }
  
  // Goodbye
  else if (msg.includes("bye") || msg.includes("goodbye") || msg.includes("see you")) {
    return "👋 Goodbye! It was great chatting with you. Come back soon!";
  }
  
  // Thank you
  else if (msg.includes("thank") || msg.includes("thanks")) {
    return "😊 You're very welcome! Happy to help anytime!";
  }
  
  // Name
  else if (msg.includes("name") || msg.includes("who are you")) {
    return "🤖 I'm your fun chatbot! I don't have a specific name, but you can call me whatever you'd like!";
  }
  
  // Age
  else if (msg.includes("age") || msg.includes("old")) {
    return "🤖 I'm brand new and learning every day! Age is just a number anyway!";
  }
  
  // Default response
  else {
    const randomResponses = [
      "🤔 That's interesting! Tell me more about that.",
      "😊 I'm still learning, but I'd love to hear more!",
      "🎯 That sounds fascinating! Can you explain a bit more?",
      "💭 Hmm, that's a great point! What do you think about it?",
      "🌟 I'm intrigued! Tell me more about your thoughts on this."
    ];
    return randomResponses[Math.floor(Math.random() * randomResponses.length)];
  }
}

// Load chat history on page load
function loadChatHistory() {
  if (chatHistory.length > 0) {
    chatBox.innerHTML = '';
    chatHistory.forEach(msg => {
      const msgDiv = document.createElement("div");
      msgDiv.classList.add(msg.className);
      
      const messageContent = document.createElement("div");
      messageContent.textContent = msg.message;
      msgDiv.appendChild(messageContent);
      
      const timeDiv = document.createElement("div");
      timeDiv.classList.add("message-time");
      timeDiv.textContent = msg.timestamp;
      msgDiv.appendChild(timeDiv);
      
      chatBox.appendChild(msgDiv);
    });
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

// Enhanced bot response with ChatGPT integration
async function getBotResponse(userMsg) {
  // Try ChatGPT first if connected
  if (isApiConnected && apiKey) {
    const chatGPTResponse = await callChatGPT(userMsg);
    if (chatGPTResponse) {
      return chatGPTResponse;
    }
  }
  
  // Fallback to original bot logic
  return botResponse(userMsg);
}

// Handle form submit
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const userMsg = userInput.value.trim();
  if (userMsg === "" && !uploadedImage) return;

  // Show user message with image if uploaded
  if (uploadedImage) {
    addMessageWithImage(userMsg || "📷 Image shared", uploadedImage, "user-message");
  } else {
    addMessage(userMsg, "user-message");
  }

  // Show typing indicator
  showTypingIndicator();

  try {
    // Get bot response (ChatGPT or fallback)
    let reply;
    if (uploadedImage && isApiConnected) {
      reply = "📷 I can see you've shared an image! Unfortunately, I can't analyze images yet, but I'm working on that feature. For now, I can help you with text-based conversations!";
    } else {
      reply = await getBotResponse(userMsg);
    }
    
    // Hide typing indicator and show response
    hideTypingIndicator();
    addMessage(reply, "bot-message");
  } catch (error) {
    // Handle errors gracefully
    hideTypingIndicator();
    addMessage("😅 Sorry, I'm having trouble right now. Please try again!", "bot-message");
    console.error('Response error:', error);
  }

  userInput.value = "";
  removeImage(); // Clear uploaded image after sending
});

// Handle Enter key in input
userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    chatForm.dispatchEvent(new Event("submit"));
  }
});

// Image Upload Functions
function handleImageUpload(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      uploadedImage = e.target.result;
      showImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
  }
}

function showImagePreview(imageSrc) {
  const preview = document.getElementById('image-preview');
  const previewImg = document.getElementById('preview-img');
  previewImg.src = imageSrc;
  preview.style.display = 'block';
}

function removeImage() {
  uploadedImage = null;
  document.getElementById('image-preview').style.display = 'none';
  document.getElementById('image-upload').value = '';
}

// Chat History Management
function toggleSidebar() {
  const sidebar = document.getElementById('history-sidebar');
  sidebar.classList.toggle('collapsed');
}

function startNewChat() {
  // Save current chat if it has messages
  if (chatHistory.length > 0) {
    saveCurrentSession();
  }
  
  // Clear current chat
  chatBox.innerHTML = '';
  chatHistory = [];
  currentSessionId = 'current';
  
  // Add welcome message
  const welcomeMsg = document.createElement("div");
  welcomeMsg.classList.add("welcome-section");
  welcomeMsg.innerHTML = `
    <div class="welcome-avatar">👋</div>
    <div class="bot-message">
      Hi! I'm your AI chatbot. Connect to ChatGPT for intelligent conversations or use me in basic mode!
      <div class="message-time">${getCurrentTime()}</div>
    </div>
  `;
  chatBox.appendChild(welcomeMsg);
  
  updateHistoryList();
}

function saveCurrentSession() {
  if (chatHistory.length === 0) return;
  
  const sessionId = Date.now().toString();
  const sessionTitle = chatHistory[0]?.message?.substring(0, 30) + '...' || 'New Chat';
  
  const session = {
    id: sessionId,
    title: sessionTitle,
    messages: [...chatHistory],
    timestamp: new Date().toISOString()
  };
  
  chatSessions.push(session);
  localStorage.setItem('chatSessions', JSON.stringify(chatSessions));
}

function loadSession(sessionId) {
  const session = chatSessions.find(s => s.id === sessionId);
  if (!session) return;
  
  // Save current session if it has messages
  if (chatHistory.length > 0) {
    saveCurrentSession();
  }
  
  // Load session
  chatBox.innerHTML = '';
  chatHistory = [...session.messages];
  currentSessionId = sessionId;
  
  // Display messages
  session.messages.forEach(msg => {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add(msg.className);
    
    const messageContent = document.createElement("div");
    messageContent.textContent = msg.message;
    msgDiv.appendChild(messageContent);
    
    const timeDiv = document.createElement("div");
    timeDiv.classList.add("message-time");
    timeDiv.textContent = msg.timestamp;
    msgDiv.appendChild(timeDiv);
    
    chatBox.appendChild(msgDiv);
  });
  
  updateHistoryList();
  chatBox.scrollTop = chatBox.scrollHeight;
}

function updateHistoryList() {
  const historyList = document.getElementById('history-list');
  
  // Clear current items
  historyList.innerHTML = '';
  
  // Add current chat
  const currentItem = document.createElement('div');
  currentItem.className = `history-item ${currentSessionId === 'current' ? 'active' : ''}`;
  currentItem.setAttribute('data-session', 'current');
  currentItem.onclick = () => loadSession('current');
  currentItem.innerHTML = `
    <div class="history-title">Current Chat</div>
    <div class="history-time">Now</div>
  `;
  historyList.appendChild(currentItem);
  
  // Add saved sessions
  chatSessions.reverse().forEach(session => {
    const item = document.createElement('div');
    item.className = `history-item ${currentSessionId === session.id ? 'active' : ''}`;
    item.setAttribute('data-session', session.id);
    item.onclick = () => loadSession(session.id);
    item.innerHTML = `
      <div class="history-title">${session.title}</div>
      <div class="history-time">${new Date(session.timestamp).toLocaleDateString()}</div>
    `;
    historyList.appendChild(item);
  });
  
  chatSessions.reverse(); // Restore original order
}

// Load chat history when page loads
document.addEventListener("DOMContentLoaded", () => {
  // Check if API key exists
  if (apiKey && apiKey.startsWith('sk-')) {
    isApiConnected = true;
    updateChatStatus();
  } else {
    // Show API config if no key
    apiConfig.classList.add('show');
  }
  
  loadChatHistory();
  updateHistoryList();
  
  // Set welcome message time
  const welcomeTime = document.getElementById("welcome-time");
  if (welcomeTime) {
    welcomeTime.textContent = getCurrentTime();
  }
  
  // Update initial status
  updateChatStatus();
});
