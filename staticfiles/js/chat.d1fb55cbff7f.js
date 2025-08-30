// Chat WebSocket functionality
let socket = null;
let accessCode = null;
let username = null;
let roomName = null;
let messageCount = 0;

// Update room information in UI
function updateRoomInfo() {
    console.log('Updating room info for user:', username);
    
    // Set random avatar emoji for the user - more diverse and colorful
    const avatarEmojis = [
        '😀', '😃', '😄', '😁', '😊', '😇', '🙂', '🤗', '🤔', '😎', 
        '🥳', '😺', '🤖', '👻', '🎭', '🎨', '🚀', '⭐', '🌟', '💫',
        '🦄', '🐱', '🐶', '🐺', '🦊', '🐸', '🐥', '🦉', '🐧', '🦋'
    ];
    const randomAvatar = avatarEmojis[Math.floor(Math.random() * avatarEmojis.length)];
    
    // The header is now using direct template variables, so we don't need to update much
    // Just update any elements that still exist
    console.log('Room info update complete - using template values');
    document.title = `${roomName || 'Chat Room'} - ConvoCode`;
}

// Initialize chat application
function initializeChat() {
    console.log('🚀 Initializing chat application...');
    
    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    accessCode = urlParams.get('access_code');
    username = urlParams.get('username');
    roomName = urlParams.get('room_name');

    console.log('📋 Chat parameters:', { accessCode, username, roomName });

    // Validate parameters
    if (!accessCode || !username) {
        alert('Missing required parameters. Redirecting to home page.');
        window.location.href = '/';
        return;
    }

    // Update UI with room info
    console.log('🎨 Updating room info...');
    updateRoomInfo();

    // Load previous messages
    console.log('📨 Loading previous messages...');
    loadPreviousMessages();

    // Connect to WebSocket
    console.log('🔌 Connecting to WebSocket...');
    connectWebSocket();

    // Setup message form
    console.log('📝 Setting up message form...');
    setupMessageForm();
    
    console.log('✅ Chat initialization complete!');
}

// Update room information in UI
function updateRoomInfo() {
    // Set random avatar emoji for the user - more diverse and colorful
    const avatarEmojis = [
        '�', '�', '�', '😁', '�', '�', '�', '🤗', '🤔', '�', 
        '🥳', '�', '�', '�', '🎭', '🎨', '�', '⭐', '�', '�',
        '�', '🐱', '�', '�', '🦊', '�', '�', '�', '�', '🦋'
    ];
    const randomAvatar = avatarEmojis[Math.floor(Math.random() * avatarEmojis.length)];
    document.getElementById('userAvatar').textContent = randomAvatar;
    
    // Display the actual username, not "You"
    document.getElementById('currentUsername').textContent = username;
    document.getElementById('roomName').textContent = roomName || 'Chat Room';
    document.getElementById('roomAccessCode').textContent = accessCode;
    document.getElementById('menuAccessCode').textContent = accessCode;
    document.title = `${roomName || 'Chat Room'} - ConvoCode`;
}

// Load previous messages from API
async function loadPreviousMessages() {
    try {
        const response = await fetch(`/api/rooms/${accessCode}/messages/`);
        if (response.ok) {
            const messages = await response.json();
            document.getElementById('loadingMessages').style.display = 'none';
            
            if (messages.length === 0) {
                showWelcomeMessage();
            } else {
                messages.forEach(message => {
                    displayMessage({
                        username: message.username,
                        author: message.username,
                        content: message.content,
                        message: message.content,
                        timestamp: message.timestamp
                    }, false);
                });
            }
            
            scrollToBottom();
        } else {
            console.error('Failed to load previous messages');
            document.getElementById('loadingMessages').innerHTML = 
                '<div class="text-danger text-center"><i class="bi bi-exclamation-triangle"></i> Failed to load messages</div>';
        }
    } catch (error) {
        console.error('Error loading messages:', error);
        document.getElementById('loadingMessages').innerHTML = 
            '<div class="text-danger text-center"><i class="bi bi-wifi-off"></i> Connection error</div>';
    }
}

// Show welcome message
function showWelcomeMessage() {
    document.getElementById('welcomeMessage').classList.remove('d-none');
}

// Connect to WebSocket
function connectWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/chat/${accessCode}/`;
    
    updateConnectionStatus('connecting');
    
    socket = new WebSocket(wsUrl);
    
    socket.onopen = function(event) {
        console.log('WebSocket connected');
        updateConnectionStatus('connected');
        enableMessageInput();
    };
    
    socket.onmessage = function(event) {
        const data = JSON.parse(event.data);
        console.log('Received WebSocket message:', data);
        console.log('Message from:', data.username, 'Current user:', username);
        
        // Create consistent message object
        const messageData = {
            username: data.username,
            author: data.username,
            content: data.message,
            message: data.message,
            timestamp: data.timestamp || new Date().toISOString()
        };
        
        console.log('Processing message data:', messageData);
        console.log('Is this my message?', data.username === username);
        
        displayMessage(messageData, true);
        scrollToBottom();
        
        // Play notification sound only for messages from others
        if (data.username !== username) {
            playNotificationSound();
        }
    };
    
    socket.onclose = function(event) {
        console.log('WebSocket disconnected');
        updateConnectionStatus('disconnected');
        disableMessageInput();
        
        // Attempt to reconnect after 3 seconds
        setTimeout(() => {
            if (socket.readyState === WebSocket.CLOSED) {
                console.log('Attempting to reconnect...');
                connectWebSocket();
            }
        }, 3000);
    };
    
    socket.onerror = function(error) {
        console.error('WebSocket error:', error);
        updateConnectionStatus('disconnected');
        disableMessageInput();
    };
}

// Update connection status in UI (using new template functions)
function updateConnectionStatus(status) {
    // Try to find status elements that might exist
    const statusElements = document.querySelectorAll('#connectionStatus, [class*="connection"], [class*="status"]');
    
    let statusText = '';
    let statusClass = '';
    
    switch (status) {
        case 'connected':
            statusText = 'Connected';
            statusClass = 'text-success';
            break;
        case 'connecting':
            statusText = 'Connecting...';
            statusClass = 'text-warning';
            break;
        case 'disconnected':
            statusText = 'Disconnected';
            statusClass = 'text-danger';
            break;
    }
    
    // Update any status elements found
    statusElements.forEach(element => {
        if (element) {
            element.textContent = statusText;
            element.className = statusClass;
        }
    });
    
    console.log('Connection status updated to:', status);
}

// Enable message input
function enableMessageInput() {
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    
    if (messageInput) {
        messageInput.disabled = false;
        messageInput.placeholder = 'Type a message...';
    }
    if (sendButton) {
        sendButton.disabled = false;
    }
}

// Disable message input
function disableMessageInput() {
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    
    if (messageInput) {
        messageInput.disabled = true;
        messageInput.placeholder = 'Connecting...';
    }
    if (sendButton) {
        sendButton.disabled = true;
    }
}

// Setup message form submission
function setupMessageForm() {
    const messageForm = document.getElementById('messageForm');
    const messageInput = document.getElementById('messageInput');
    
    if (messageForm) {
        messageForm.addEventListener('submit', function(event) {
            event.preventDefault();
            sendMessage();
        });
    }
    
    // Send message on Enter key
    if (messageInput) {
        messageInput.addEventListener('keypress', function(event) {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                sendMessage();
            }
        });
    }
}

// Send message via WebSocket
function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();
    
    if (!message || !socket || socket.readyState !== WebSocket.OPEN) {
        return;
    }
    
    console.log('Sending message:', { username, message }); // Debug log
    
    // Send message to WebSocket
    socket.send(JSON.stringify({
        username: username,
        message: message
    }));
    
    // Clear input
    messageInput.value = '';
    messageInput.focus();
}

// Display message in chat area with WhatsApp-style bubbles
function displayMessage(message, isNew = false) {
    const messagesArea = document.getElementById('messagesArea');
    if (!messagesArea) return;
    
    console.log('Displaying message:', message);
    console.log('Current logged in user:', username);
    console.log('Message sender:', message.username || message.author);
    
    // Determine if this is the current user's message
    const messageSender = message.username || message.author;
    const isOwnMessage = messageSender === username;
    console.log('Is this MY message?', isOwnMessage);
    
    // Format timestamp
    const messageTime = message.timestamp ? new Date(message.timestamp) : new Date();
    const timeString = messageTime.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    // Create message bubble with proper alignment class
    const messageDiv = document.createElement('div');
    messageDiv.className = `message-bubble ${isOwnMessage ? 'message-sent' : 'message-received'}`;
    
    if (isNew) {
        messageDiv.classList.add('message-enter');
    }
    
    // Create message content
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    
    // Add sender name for ALL messages
    const authorDiv = document.createElement('div');
    authorDiv.className = 'message-author';
    if (isOwnMessage) {
        authorDiv.textContent = 'You';
        authorDiv.style.textAlign = 'right';
    } else {
        authorDiv.textContent = messageSender || 'Unknown User';
        authorDiv.style.textAlign = 'left';
    }
    messageContent.appendChild(authorDiv);
    
    // Add message text
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    const messageText = message.content || message.message || message.text || '';
    textDiv.textContent = messageText;
    console.log('Message text displayed:', messageText);
    messageContent.appendChild(textDiv);
    
    // Add timestamp
    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    timeDiv.textContent = timeString;
    messageContent.appendChild(timeDiv);
    
    messageDiv.appendChild(messageContent);
    messagesArea.appendChild(messageDiv);
    
    messageCount++;
    
    // Hide welcome message if it's showing
    const welcomeMsg = document.getElementById('welcomeMessage');
    if (welcomeMsg && !welcomeMsg.classList.contains('d-none')) {
        welcomeMsg.classList.add('d-none');
    }
    
    // Scroll to bottom
    scrollToBottom();
}

// Scroll to bottom of messages
function scrollToBottom() {
    const messagesContainer = document.getElementById('messagesContainer');
    if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

// Play notification sound (optional)
function playNotificationSound() {
    // Create a subtle notification sound
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
        // Silently fail if audio context is not supported
        console.log('Audio notification not supported');
    }
}

// Handle page visibility change (optional feature)
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        console.log('Page hidden');
    } else {
        console.log('Page visible');
        scrollToBottom();
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    if (socket) {
        socket.close();
    }
});

// Export functions for global access
window.initializeChat = initializeChat;
