const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');

const startTarget = 'function renderMessagesScreen(container) {';
const endTarget = '// ==========================================\r\n// 7. MODALS & WORKFLOW LOGIC';
const endTarget2 = '// ==========================================\n// 7. MODALS & WORKFLOW LOGIC';

const startIndex = content.indexOf(startTarget);
let endIndex = content.indexOf(endTarget, startIndex);
if (endIndex === -1) endIndex = content.indexOf(endTarget2, startIndex);

if (startIndex !== -1 && endIndex !== -1) {
    const pre = content.substring(0, startIndex);
    const post = content.substring(endIndex);
    
    const newFunc = `async function renderMessagesScreen(container) {
    const isAgency = state.activeRole === 'agency';
    const isManager = state.activeRole === 'manager';
    
    let headingTitle = 'Agency Messages';
    let headingSubtitle = 'Message managers and direct creators in real time.';
    if (isManager) {
        headingTitle = 'Manager Messages';
        headingSubtitle = 'Message assigned creators.';
    }

    container.innerHTML = \`
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>\${headingTitle}</h1>
                <p>\${headingSubtitle}</p>
            </div>
        </div>

        <div class="messages-layout">
            <!-- Sidebar: Threads list -->
            <div class="chat-sidebar">
                <div class="chat-sidebar-header">
                    <div style="font-size: 0.7rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">Active Contacts</div>
                </div>
                <div class="chat-threads-list" id="chat-threads-container">
                    <div style="padding: 20px; text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i></div>
                </div>
            </div>

            <!-- Main: Chat Panel -->
            <div class="chat-main-area" id="chat-main-area-container">
                <div class="chat-empty-state">
                    <i class="fa-regular fa-comments"></i>
                    <h3>Select a thread to start chatting.</h3>
                </div>
            </div>
        </div>
    \`;
    
    await loadChatContacts();
}

async function loadChatContacts() {
    const container = document.getElementById('chat-threads-container');
    if (!container) return;
    
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            const res = await fetch('http://localhost:5000/api/messages/contacts', {
                headers: { 'Authorization': \\\`Bearer \${token}\\\` }
            });
            if (res.ok) {
                const data = await res.json();
                state.chatContacts = data.contacts || [];
            }
        } catch(e) { console.error(e); }
    }
    
    if (!state.chatContacts || state.chatContacts.length === 0) {
        container.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 0.85rem;">No active contacts.</div>';
        return;
    }
    
    let html = '';
    state.chatContacts.forEach(contact => {
        const isActive = contact.id === state.activeChatContactId;
        let lastMsgText = contact.lastMessage ? contact.lastMessage.text : 'No messages yet.';
        if (lastMsgText.length > 30) lastMsgText = lastMsgText.substring(0, 30) + '...';
        
        html += \`
            <div class="chat-thread-item \${isActive ? 'active' : ''}" onclick="selectChatContact('\${contact.id}')">
                <img class="chat-thread-avatar" src="\${contact.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100'}">
                <div class="chat-thread-meta">
                    <div class="chat-thread-name-row">
                        <span class="chat-thread-name">\${contact.name}</span>
                        <span class="chat-thread-tag \${contact.role}">\${contact.role}</span>
                    </div>
                    <span class="chat-thread-lastmsg">\${lastMsgText}</span>
                </div>
            </div>
        \`;
    });
    
    container.innerHTML = html;
}

window.selectChatContact = async function(contactId) {
    state.activeChatContactId = contactId;
    
    // Update active class in sidebar
    const container = document.getElementById('chat-threads-container');
    if (container) {
        container.querySelectorAll('.chat-thread-item').forEach(el => el.classList.remove('active'));
        // We could just add class to the clicked one, but re-rendering is easy and syncs latest message
        loadChatContacts();
    }
    
    const mainArea = document.getElementById('chat-main-area-container');
    if (!mainArea) return;
    
    mainArea.innerHTML = '<div style="display:flex; justify-content:center; align-items:center; height:100%;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i></div>';
    
    const token = localStorage.getItem('pgx_token');
    let messages = [];
    if (token) {
        try {
            const res = await fetch(\\\`http://localhost:5000/api/messages/\${contactId}\\\`, {
                headers: { 'Authorization': \\\`Bearer \${token}\\\` }
            });
            if (res.ok) {
                const data = await res.json();
                messages = data.messages || [];
            }
        } catch(e) { console.error(e); }
    }
    
    const contact = state.chatContacts.find(c => c.id === contactId);
    if (!contact) return;
    
    const currentUser = state.users[state.activeRole];
    
    let html = \`
        <div class="chat-header">
            <div style="display: flex; align-items: center; gap: 12px;">
                <img src="\${contact.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100'}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                <div>
                    <div style="font-weight: 600; font-size: 1.1rem; color: var(--text-main);">\${contact.name}</div>
                    <div style="font-size: 0.75rem; color: var(--text-muted);">\${contact.role.charAt(0).toUpperCase() + contact.role.slice(1)}</div>
                </div>
            </div>
        </div>
        
        <div class="chat-messages-container" id="chat-messages-scroll-area">
    \`;
    
    if (messages.length === 0) {
        html += '<div style="text-align: center; color: var(--text-muted); margin-top: 20px; font-size: 0.85rem;">Say hello to start the conversation!</div>';
    } else {
        messages.forEach(m => {
            const isMe = m.senderId === currentUser.id;
            html += \`
                <div class="chat-bubble-row \${isMe ? 'me' : 'them'}">
                    <div class="chat-bubble">\${m.text}</div>
                    <div class="chat-time">\${new Date(m.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                </div>
            \`;
        });
    }
    
    html += \`
        </div>
        <div class="chat-input-area">
            <input type="text" id="chat-input-box" class="chat-input" placeholder="Type a message..." onkeypress="handleChatKeyPress(event, '\${contact.id}')">
            <button class="chat-send-btn" onclick="sendChatMessage('\${contact.id}')">
                <i class="fa-solid fa-paper-plane"></i>
            </button>
        </div>
    \`;
    
    mainArea.innerHTML = html;
    
    const scrollArea = document.getElementById('chat-messages-scroll-area');
    if (scrollArea) {
        scrollArea.scrollTop = scrollArea.scrollHeight;
    }
    
    // Focus input
    const input = document.getElementById('chat-input-box');
    if(input) input.focus();
};

window.handleChatKeyPress = function(e, contactId) {
    if (e.key === 'Enter') {
        sendChatMessage(contactId);
    }
};

window.sendChatMessage = async function(contactId) {
    const input = document.getElementById('chat-input-box');
    if (!input) return;
    
    const text = input.value.trim();
    if (!text) return;
    
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            // Optimistic update
            const scrollArea = document.getElementById('chat-messages-scroll-area');
            const currentUser = state.users[state.activeRole];
            if (scrollArea) {
                // Remove empty state message if exists
                if (scrollArea.innerHTML.includes('Say hello')) {
                    scrollArea.innerHTML = '';
                }
                scrollArea.innerHTML += \`
                    <div class="chat-bubble-row me">
                        <div class="chat-bubble">\${text}</div>
                        <div class="chat-time">\${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                \`;
                scrollArea.scrollTop = scrollArea.scrollHeight;
            }
            input.value = '';
            
            const res = await fetch(\\\`http://localhost:5000/api/messages/\${contactId}\\\`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': \\\`Bearer \${token}\\\` 
                },
                body: JSON.stringify({ text: text })
            });
            if (res.ok) {
                // loadChatContacts to update the last message snippet in sidebar
                loadChatContacts();
            }
        } catch(e) { console.error(e); }
    }
};

`;

    fs.writeFileSync('app.js', pre + newFunc + post);
    console.log('Successfully replaced renderMessagesScreen');
} else {
    console.log('Failed to find targets. Start: ' + startIndex + ' End: ' + endIndex);
}
