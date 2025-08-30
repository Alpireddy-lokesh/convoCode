// ConvoCode Chat - CLEAN VERSION
let socket = null;
let accessCode = null;
let username = null;
let roomName = null;
let messageCount = 0;

    // Sender name
    const senderDiv = document.createElement('div');
    senderDiv.className = 'message-author';
    senderDiv.textContent = isMyMessage ? 'You' : message.username;
    senderDiv.style.color = '#0D47A1';
    senderDiv.style.fontWeight = '700';
    contentDiv.appendChild(senderDiv);
    
    // Message text
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.textContent = message.content || message.message || '';
    textDiv.style.color = '#1565C0';
    textDiv.style.fontWeight = '600';
    contentDiv.appendChild(textDiv);e text
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.textContent = message.content || message.message || '';
    textDiv.style.color = '#1565C0';
    textDiv.style.fontWeight = '600';
    contentDiv.appendChild(textDiv);lize chat application
function initializeChat() {
    console.log('🚀 Starting ConvoCode Chat...');
    
    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    accessCode = urlParams.get('access_code');
    username = urlParams.get('username');
    roomName = urlParams.get('room_name');

    console.log('Chat info:', { accessCode, username, roomName });

    if (!accessCode || !username) {
        alert('Missing chat info. Going back to home.');
        window.location.href = '/';
        return;
    }

    // Set page title
    document.title = `${roomName || 'Chat'} - ConvoCode`;

    // Update avatar with random emoji
    const emojis = ['🎮', '🚀', '⭐', '🌟', '💫', '🦄', '🐱', '🐶', '🔥', '✨'];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    const avatarEl = document.getElementById('userAvatar');
    if (avatarEl) {
        avatarEl.textContent = randomEmoji;
        console.log('Avatar set to:', randomEmoji);
    }

    // Update room code in menu
    const menuCode = document.getElementById('menuAccessCode');
    if (menuCode) {
        menuCode.textContent = accessCode;
    }

    // Load old messages
    loadMessages();

    // Connect WebSocket
    connectWebSocket();

    // Setup form
    setupMessageForm();
    
    console.log('✅ Chat ready!');
}

// Load previous messages
function loadMessages() {
    console.log('📨 Loading messages...');
    
    fetch(`/api/rooms/${accessCode}/messages/`)
        .then(response => response.json())
        .then(messages => {
            console.log('Got messages:', messages);
            const messagesArea = document.getElementById('messagesArea');
            if (!messagesArea) return;
            
            // Clear loading
            const loading = document.getElementById('loadingMessages');
            if (loading) loading.style.display = 'none';
            
            // Show messages
            messages.forEach(msg => showMessage(msg, false));
            
            // Scroll to bottom
            scrollToBottom();
        })
        .catch(error => {
            console.error('Error loading messages:', error);
            const loading = document.getElementById('loadingMessages');
            if (loading) loading.textContent = 'Error loading messages';
        });
}

// Connect to WebSocket
function connectWebSocket() {
    console.log('🔌 Connecting WebSocket...');
    
    const wsUrl = `ws://${window.location.host}/ws/chat/${accessCode}/`;
    socket = new WebSocket(wsUrl);

    socket.onopen = function(event) {
        console.log('✅ WebSocket connected');
        updateStatus('connected');
        enableMessageInput();
    };

    socket.onmessage = function(event) {
        const data = JSON.parse(event.data);
        console.log('📨 New message:', data);
        
        showMessage({
            username: data.username,
            content: data.message,
            timestamp: data.timestamp
        }, true);
    };

    socket.onclose = function(event) {
        console.log('❌ WebSocket closed');
        updateStatus('disconnected');
        disableMessageInput();
        
        // Try to reconnect after 3 seconds
        setTimeout(() => {
            console.log('🔄 Reconnecting...');
            connectWebSocket();
        }, 3000);
    };

    socket.onerror = function(error) {
        console.error('💥 WebSocket error:', error);
        updateStatus('error');
    };
}

// Show message in chat
function showMessage(message, isNew = false) {
    const messagesArea = document.getElementById('messagesArea');
    if (!messagesArea) return;
    
    const isMyMessage = message.username === username;
    
    // Create message bubble
    const messageDiv = document.createElement('div');
    messageDiv.className = `message-bubble ${isMyMessage ? 'message-sent' : 'message-received'}`;
    
    // Create content
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.style.padding = '0.4rem 0.6rem';
    contentDiv.style.color = '#2d3748';
    
    // Sender name
    const senderDiv = document.createElement('div');
    senderDiv.className = 'message-author';
    senderDiv.textContent = isMyMessage ? 'You' : message.username;
    senderDiv.style.color = '#4a5568';
    senderDiv.style.fontWeight = '700';
    contentDiv.appendChild(senderDiv);
    
    // Message text
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.textContent = message.content || message.message || '';
    textDiv.style.color = '#2d3748';
    textDiv.style.fontWeight = '600';
    contentDiv.appendChild(textDiv);
    
    // Time
    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    const time = new Date(message.timestamp || Date.now());
    timeDiv.textContent = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    timeDiv.style.color = '#718096';
    contentDiv.appendChild(timeDiv);
    
    messageDiv.appendChild(contentDiv);
    messagesArea.appendChild(messageDiv);
    
    // Hide welcome if first message
    const welcome = document.getElementById('welcomeMessage');
    if (welcome && messageCount === 0) {
        welcome.classList.remove('d-none');
    }
    
    messageCount++;
    scrollToBottom();
    
    console.log('Message shown:', message.content || message.message);
}

// Setup message form
function setupMessageForm() {
    const form = document.getElementById('messageForm');
    const input = document.getElementById('messageInput');
    
    if (!form || !input) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        sendMessage();
    });
    
    // Enter key sends message
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
}

// Send message
function sendMessage() {
    const input = document.getElementById('messageInput');
    if (!input || !socket) return;
    
    const message = input.value.trim();
    if (!message) return;
    
    console.log('📤 Sending:', message);
    
    // Send via WebSocket
    socket.send(JSON.stringify({
        username: username,
        message: message
    }));
    
    // Clear input
    input.value = '';
    input.focus();
}

// Update connection status
function updateStatus(status) {
    console.log('Status:', status);
    const statusEl = document.getElementById('connectionStatus');
    if (statusEl) {
        switch(status) {
            case 'connected':
                statusEl.textContent = 'Connected';
                break;
            case 'disconnected':
                statusEl.textContent = 'Disconnected';
                break;
            case 'connecting':
                statusEl.textContent = 'Connecting...';
                break;
            default:
                statusEl.textContent = 'Unknown';
        }
    }
}

// Enable/disable input
function enableMessageInput() {
    const input = document.getElementById('messageInput');
    const button = document.getElementById('sendButton');
    
    if (input) {
        input.disabled = false;
        input.placeholder = 'Type a message...';
    }
    if (button) button.disabled = false;
}

function disableMessageInput() {
    const input = document.getElementById('messageInput');
    const button = document.getElementById('sendButton');
    
    if (input) {
        input.disabled = true;
        input.placeholder = 'Connecting...';
    }
    if (button) button.disabled = true;
}

// Scroll to bottom
function scrollToBottom() {
    const container = document.getElementById('messagesContainer');
    if (container) {
        container.scrollTop = container.scrollHeight;
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Page loaded, starting chat...');
    initializeChat();
});
