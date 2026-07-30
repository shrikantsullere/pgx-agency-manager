
// PlayGroundX - Agency & Manager System Interactive Script

// const API_BASE_URL = API_BASE_URL + '';
const API_BASE_URL = 'https://pgxagencymanagersri-production.up.railway.app';

// ==========================================
// 1. GLOBAL STATE & DATABASE
// ==========================================
const state = {
    activeRole: 'agency', // agency, manager, creator
    currentScreen: 'dashboard',
    
    // Auth credentials database (Empty, driven by DB)
    authCredentials: [],
    
    // Core User Accounts Database
    users: {
        agency: {},
        manager: {},
        creator: {},
        otherManagers: [],
        otherCreators: []
    },

    // Recruitment & Partnership Requests
    requests: [],

    // Transaction Ledger (Live stream tips splits)
    ledger: [],

    // Chat threads & messages history
    chats: {},
    activeChatContactId: null
};

// ==========================================
// 2. BOOTSTRAP / INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    setupRoleSwitcher();
    setupNavigation();
    setupModalsAndForms();
    setupNotificationBell();
    setupMobileMenuToggle();
    setupLoginFlow();
    setupProfileDropdownMenu();
    
    // Check if session exists in localStorage
    const savedRole = localStorage.getItem('pgx_active_role');
    const savedScreen = localStorage.getItem('pgx_active_screen');
    if (savedRole) {
        switchRole(savedRole, savedScreen);
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('app-container').classList.add('logged-in');
    } else {
        renderSidebar();
        renderCurrentScreen();
        updateHeaderWalletDisplay();
    }
}

function setupMobileMenuToggle() {
    const btn = document.getElementById('mobile-menu-btn');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
        document.body.classList.toggle('sidebar-open');
        const icon = btn.querySelector('i');
        if (document.body.classList.contains('sidebar-open')) {
            icon.className = 'fa-solid fa-xmark';
        } else {
            icon.className = 'fa-solid fa-bars';
        }
        e.stopPropagation();
    });
    
    // Close sidebar when clicking outside of it
    document.addEventListener('click', (e) => {
        if (document.body.classList.contains('sidebar-open')) {
            const sidebar = document.querySelector('.app-sidebar');
            if (sidebar && !sidebar.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
                document.body.classList.remove('sidebar-open');
                btn.querySelector('i').className = 'fa-solid fa-bars';
            }
        }
    });

    // Close sidebar when sidebar menu items are clicked on mobile
    const sidebarMenu = document.getElementById('sidebar-menu');
    if (sidebarMenu) {
        sidebarMenu.addEventListener('click', () => {
            if (document.body.classList.contains('sidebar-open')) {
                document.body.classList.remove('sidebar-open');
                btn.querySelector('i').className = 'fa-solid fa-bars';
            }
        });
    }
}

// ==========================================
// 3. HEADER & ROLE SWITCHER
// ==========================================
function setupRoleSwitcher() {
    const pills = document.querySelectorAll('.role-pill');
    pills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            const role = e.currentTarget.getAttribute('data-role');
            switchRole(role);
        });
    });
}

async function switchRole(role, targetScreen) {
    state.activeRole = role;
    state.currentScreen = targetScreen || 'dashboard';
    
    localStorage.setItem('pgx_active_role', role);
    localStorage.setItem('pgx_active_screen', state.currentScreen);
    
    // --- BACKEND API CALL FOR ME & DASHBOARD DATA ---
    const token = localStorage.getItem('pgx_token');
    if (!token) {
        return forceLogout();
    }
    
    try {
        // Fetch ME
        const meRes = await fetch(API_BASE_URL + '/api/auth/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!meRes.ok) {
            console.error('Session invalid, logging out');
            return forceLogout();
        }
        
        const meData = await meRes.json();
        state.users[role] = { ...state.users[role], ...meData.user };

        // Fetch DASHBOARD
        const res = await fetch(`${API_BASE_URL}/api/dashboard/${role}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const backendData = await res.json();
                
                if (role === 'agency') {
                    state.users.agency.wallet = parseFloat(backendData.walletBalance) || 0;
                    state.users.agency.apiTotalCreators = backendData.totalCreators;
                    state.users.agency.apiLiveCreators = backendData.liveCreators;
                    state.users.agency.apiTotalManagers = backendData.totalManagers;
                    state.users.agency.apiManagers = backendData.managers || [];
                    state.users.agency.apiDirectCreators = backendData.directCreators || [];
                } else if (role === 'manager') {
                    state.users.manager.wallet = parseFloat(backendData.walletBalance) || 0;
                    state.users.manager.apiTotalCreators = backendData.totalCreators;
                    state.users.manager.apiLiveCreators = backendData.liveCreators;
                    state.users.manager.myCreators = backendData.myCreators || [];
                } else if (role === 'creator') {
                    state.users.creator.wallet = parseFloat(backendData.walletBalance) || 0;
                    state.users.creator.viewers = backendData.viewers;
                    state.users.creator.isLive = backendData.isLive;
                    if (backendData.splits) {
                        state.users.creator.splits = backendData.splits;
                    }
                }
            }
        } catch(e) {
            console.error('Failed to fetch dashboard data', e);
        }
    
    // Update active class in UI switcher
    document.querySelectorAll('.role-pill').forEach(btn => btn.classList.remove('active'));
    const roleBtn = document.getElementById(`role-btn-${role}`);
    if (roleBtn) roleBtn.classList.add('active');
    
    // Update header info dynamically
    const headerUsername = document.getElementById('header-username');
    const headerSubtitle = document.getElementById('header-subtitle');
    const headerAvatar = document.getElementById('header-avatar');
    
    const userProfile = state.users[role] || {};
    headerUsername.textContent = userProfile.name || 'User';
    headerSubtitle.textContent = userProfile.subtitle || (role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Role');
    if (userProfile.avatar) {
        headerAvatar.src = userProfile.avatar;
    } else {
        headerAvatar.src = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>';
    }
    
    // Re-render layout
    updateHeaderWalletDisplay();
    renderSidebar();
    renderCurrentScreen();
    
    // Close notifications if open
    document.getElementById('notification-dropdown').classList.remove('active');
}

function updateHeaderWalletDisplay() {
    const label = document.getElementById('wallet-label-name');
    const val = document.getElementById('header-wallet-val');
    
    const role = state.activeRole;
    const userProfile = state.users[role] || {};
    
    const walletAmt = parseFloat(userProfile.wallet) || parseFloat(userProfile.walletBalance) || 0;
    
    label.textContent = `${userProfile.name || 'User'} Wallet`;
    val.textContent = `$${walletAmt.toFixed(2)}`;
}

function forceLogout() {
    localStorage.removeItem('pgx_active_role');
    localStorage.removeItem('pgx_active_screen');
    localStorage.removeItem('pgx_token');
    window.location.reload();
}

// ==========================================
// 4. NOTIFICATION SYSTEM
// ==========================================
function setupNotificationBell() {
    const bell = document.getElementById('notification-bell-btn');
    const dropdown = document.getElementById('notification-dropdown');
    
    bell.addEventListener('click', (e) => {
        // Toggle dropdown, prevent closing immediately
        dropdown.classList.toggle('active');
        e.stopPropagation();
        renderNotifications();
    });

    document.addEventListener('click', () => {
        dropdown.classList.remove('active');
    });

    dropdown.addEventListener('click', (e) => {
        e.stopPropagation(); // Avoid closing when clicking inside dropdown
    });

    document.getElementById('mark-all-read-btn').addEventListener('click', () => {
        // Mark all as read for active role target
        const currentId = state.users[state.activeRole].id;
        state.requests.forEach(req => {
            if (req.receiverId === currentId && req.status === 'pending') {
                // Keep it pending but mark read
            }
        });
        updateNotificationBadge();
        renderNotifications();
    });

    updateNotificationBadge();
}


async function updateNotificationBadge() {
    const badge = document.getElementById('noti-count');
    const token = localStorage.getItem('pgx_token');
    if (!token) return;

    try {
        const res = await fetch(API_BASE_URL + '/api/requests/all', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            const currentId = state.users[state.activeRole].id;
            const pendingCount = data.requests.filter(req => req.receiverId === currentId && req.status === 'pending').length;
            
            if (pendingCount > 0) {
                badge.style.display = 'flex';
                badge.textContent = pendingCount;
            } else {
                badge.style.display = 'none';
            }
        }
    } catch(e) {
        console.error('Error fetching notification badge count', e);
    }
}

async function renderNotifications() {
    const list = document.getElementById('noti-list');
    const token = localStorage.getItem('pgx_token');
    
    if (!token) return;
    
    list.innerHTML = '<div style="padding: 20px; text-align: center;">Loading...</div>';

    try {
        const res = await fetch(API_BASE_URL + '/api/requests/all', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
            const data = await res.json();
            const currentId = state.users[state.activeRole].id;
            const myNotifications = data.requests.filter(req => req.receiverId === currentId);
            
            if (myNotifications.length === 0) {
                list.innerHTML = `
                    <div style="padding: 30px; text-align: center; color: var(--text-secondary); font-size: 0.8rem;">
                        <i class="fa-regular fa-bell-slash" style="font-size: 1.5rem; margin-bottom: 8px; display: block; color: var(--text-muted);"></i>
                        No notifications yet.
                    </div>
                `;
                return;
            }
            
            let html = '';
            myNotifications.forEach(req => {
                const isPending = req.status === 'pending';
                let iconHtml = '<i class="fa-solid fa-handshake noti-item-icon"></i>';
                
                let title = `${req.senderName} Partnership`;
                let desc = `Proposed revenue split agreement: <strong>A:${req.split_agency}% | M:${req.split_manager}% | C:${req.split_creator}%</strong>`;
                
                if (req.type === 'transfer') {
                    iconHtml = '<i class="fa-solid fa-shuffle noti-item-icon" style="color: var(--secondary);"></i>';
                    title = `${req.senderName} Transfer Proposal`;
                    desc = `Proposed transfer to manager. Splits: <strong>A:${req.split_agency}% | M:${req.split_manager}% | C:${req.split_creator}%</strong>`;
                }
                
                html += `
                    <div class="noti-item ${isPending ? 'unread' : ''}">
                        ${iconHtml}
                        <div class="noti-item-content">
                            <div class="noti-title">${title}</div>
                            <div class="noti-desc">${desc}</div>
                            ${isPending ? `
                                <div class="noti-actions">
                                    <button class="btn-noti-sm btn-noti-accept" onclick="respondToRequest('${req.id}', 'accepted')">Accept</button>
                                    <button class="btn-noti-sm btn-noti-decline" onclick="respondToRequest('${req.id}', 'declined')">Decline</button>
                                </div>
                            ` : `
                                <span class="noti-time">Status: ${req.status}</span>
                            `}
                        </div>
                    </div>
                `;
            });
            list.innerHTML = html;
        }
    } catch(e) {
        list.innerHTML = '<div style="padding: 20px; text-align: center; color: red;">Error loading notifications</div>';
    }
}

window.applyAcceptanceLogic = function(req) {
    // This function is obsolete as backend handles DB state.
};

window.respondToRequest = async function(reqId, action) {
    const token = localStorage.getItem('pgx_token');
    if (!token) return;
    
    try {
        const res = await fetch(`${API_BASE_URL}/api/requests/${reqId}/respond`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: action }) // action should be 'accepted' or 'declined'
        });
        
        const data = await res.json();
        
        if (res.ok) {
            alert(data.message);
            // Refresh data
            await switchRole(state.activeRole, state.currentScreen); // Re-fetch dashboard data
            updateNotificationBadge();
            renderNotifications();
        } else {
            alert('Error: ' + data.message);
        }
    } catch(e) {
        console.error('Error responding to request', e);
        alert('Server error processing request');
    }
};

// ==========================================
// 5. SIDEBAR NAVIGATION
// ==========================================
const navigationMenus = {
    agency: [
        { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
        { id: 'managers', label: 'Managers', icon: 'fa-user-tie' },
        { id: 'directcreators', label: 'Direct Creators', icon: 'fa-wand-magic-sparkles' },
        { id: 'livenow', label: 'Live Now', icon: 'fa-circle-play', badge: 'LIVE' },
        { id: 'earnings', label: 'Earnings', icon: 'fa-dollar-sign' },
        { id: 'requests', label: 'Requests', icon: 'fa-paper-plane' },
        { id: 'reports', label: 'Reports', icon: 'fa-chart-line' },
        { id: 'messages', label: 'Messages', icon: 'fa-envelope' },
        { id: 'payouts', label: 'Payouts', icon: 'fa-credit-card' },
        { id: 'settings', label: 'Settings', icon: 'fa-gear' }
    ],
    manager: [
        { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
        { id: 'mycreators', label: 'My Creators', icon: 'fa-wand-magic-sparkles' },
        { id: 'livenow', label: 'Live Now', icon: 'fa-circle-play', badge: 'LIVE' },
        { id: 'earnings', label: 'Earnings', icon: 'fa-dollar-sign' },
        { id: 'requests', label: 'Requests', icon: 'fa-paper-plane' },
        { id: 'messages', label: 'Messages', icon: 'fa-envelope' },
        { id: 'payouts', label: 'Payouts', icon: 'fa-credit-card' },
        { id: 'reports', label: 'Reports', icon: 'fa-chart-line' },
        { id: 'settings', label: 'Settings', icon: 'fa-gear' }
    ],
    creator: [
        { id: 'dashboard', label: 'Overview', icon: 'fa-chart-pie' },
        { id: 'management', label: 'Management Split', icon: 'fa-building-shield' },
        { id: 'requests', label: 'Invites & requests', icon: 'fa-paper-plane' },
        { id: 'messages', label: 'Messages', icon: 'fa-envelope' },
        { id: 'payouts', label: 'Earnings Split Ledger', icon: 'fa-credit-card' }
    ]
};

function setupNavigation() {
    const sidebar = document.getElementById('sidebar-menu');
    sidebar.addEventListener('click', (e) => {
        const item = e.target.closest('.nav-item');
        if (!item) return;
        
        const screenId = item.getAttribute('data-screen');
        state.currentScreen = screenId;
        localStorage.setItem('pgx_active_screen', screenId); // Persist screen state
        
        // Toggle active nav class
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        item.classList.add('active');
        
        renderCurrentScreen();
    });
}

function renderSidebar() {
    const sidebar = document.getElementById('sidebar-menu');
    const menuItems = navigationMenus[state.activeRole];
    
    let html = '';
    menuItems.forEach(item => {
        const isActive = item.id === state.currentScreen;
        let badgeHtml = '';
        if (item.badge) {
            badgeHtml = `<span class="nav-badge ${item.badge.toLowerCase()}">${item.badge}</span>`;
        }
        
        html += `
            <a class="nav-item ${isActive ? 'active' : ''}" data-screen="${item.id}">
                <i class="fa-solid ${item.icon}"></i>
                <span>${item.label}</span>
                ${badgeHtml}
            </a>
        `;
    });
    
    sidebar.innerHTML = html;
}

// ==========================================
// 6. SCREEN RENDER ROUTING
// ==========================================
function renderCurrentScreen() {
    const viewPort = document.getElementById('app-viewport');
    const screen = state.currentScreen;
    const role = state.activeRole;
    
    // View Switcher logic based on activeRole + activeScreen
    if (role === 'agency') {
        switch(screen) {
            case 'dashboard':
                renderAgencyDashboard(viewPort);
                break;
            case 'managers':
                renderAgencyManagersScreen(viewPort);
                break;
            case 'directcreators':
                renderAgencyDirectCreatorsScreen(viewPort);
                break;
            case 'livenow':
                renderLiveNowGrid(viewPort);
                break;
            case 'earnings':
            case 'payouts':
                renderEarningsScreen(viewPort);
                break;
            case 'requests':
                renderRequestsScreen(viewPort);
                break;
            case 'reports':
                renderReportsScreen(viewPort);
                break;
            case 'messages':
                renderMessagesScreen(viewPort);
                break;
            case 'settings':
                renderSettingsScreen(viewPort);
                break;
            default:
                viewPort.innerHTML = `<h2>Screen ${screen} coming soon</h2>`;
        }
    } else if (role === 'manager') {
        switch(screen) {
            case 'dashboard':
                renderManagerDashboard(viewPort);
                break;
            case 'mycreators':
                renderManagerCreatorsScreen(viewPort);
                break;
            case 'livenow':
                renderLiveNowGrid(viewPort);
                break;
            case 'earnings':
            case 'payouts':
                renderEarningsScreen(viewPort);
                break;
            case 'requests':
                renderRequestsScreen(viewPort);
                break;
            case 'reports':
                renderReportsScreen(viewPort);
                break;
            case 'messages':
                renderMessagesScreen(viewPort);
                break;
            case 'settings':
                renderSettingsScreen(viewPort);
                break;
            default:
                viewPort.innerHTML = `<h2>Screen ${screen} coming soon</h2>`;
        }
    } else if (role === 'creator') {
        switch(screen) {
            case 'dashboard':
                renderCreatorDashboard(viewPort);
                break;
            case 'management':
                renderCreatorManagementScreen(viewPort);
                break;
            case 'requests':
                renderRequestsScreen(viewPort);
                break;
            case 'payouts':
                renderEarningsScreen(viewPort);
                break;
            case 'messages':
                renderMessagesScreen(viewPort);
                break;
            default:
                viewPort.innerHTML = `<h2>Screen ${screen} coming soon</h2>`;
        }
    }
}

// ==========================================
// 6.1 AGENCY DASHBOARD
// ==========================================
async function renderAgencyDashboard(container) {
    container.innerHTML = `<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Loading Dashboard...</p></div>`;
    
    // Read from hydrated API state if available, else fallback to 0
    const liveCount = state.users.agency.apiLiveCreators || 0;
    const totalCreators = state.users.agency.apiTotalCreators || 0;
    const totalManagers = state.users.agency.apiTotalManagers || 0;
    
    // Earnings sums
    const totalAgencyEarnings = state.users.agency.wallet || 0;
    
    let topEarners = [];
    let trendData = [];
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            const res = await fetch(API_BASE_URL + '/api/reports', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                topEarners = data.leaderboard.creators || [];
                trendData = data.trendData || [];
            }
        } catch (e) {
            console.error('Failed to fetch reports', e);
        }
    }

    const managers = state.users.agency.apiManagers || [];
    const directCreators = state.users.agency.apiDirectCreators || [];

    let branchesHtml = '';
    managers.forEach(mgr => {
        branchesHtml += `
            <div class="tree-branch">
                <div class="tree-branch-header">
                    <span class="tree-branch-label"><i class="fa-solid fa-user-tie"></i> ${mgr.name}</span>
                    <span class="tree-root-val">Assigned Manager</span>
                </div>
                <div class="tree-leafs">
                    ${renderHierarchyLeafsDynamic(mgr.creators || [])}
                </div>
            </div>
        `;
    });
    
    branchesHtml += `
        <div class="tree-branch">
            <div class="tree-branch-header" style="background: rgba(255,255,255,0.02); border-color: rgba(255,255,255,0.05)">
                <span class="tree-branch-label" style="color: var(--text-secondary)"><i class="fa-solid fa-link-slash"></i> Direct Affiliations</span>
                <span class="tree-root-val">No Manager</span>
            </div>
            <div class="tree-leafs">
                ${renderHierarchyLeafsDynamic(directCreators)}
            </div>
        </div>
    `;

    let topEarnersHtml = '';
    if (topEarners.length === 0) {
        topEarnersHtml = '<tr><td colspan="3" style="text-align: center; color: var(--text-muted); padding: 20px;">No earnings data yet.</td></tr>';
    } else {
        topEarners.forEach(c => {
            const agencySplit = parseFloat(c.agencySplit) || 0;
            const gross = parseFloat(c.gross) || 0;
            topEarnersHtml += `
                <tr>
                    <td>
                        <div class="user-cell">
                            <img class="user-cell-avatar" src="${c.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}">
                            <div class="user-cell-info">
                                <span class="user-cell-name">${c.name}</span>
                                <span class="user-cell-sub">${c.subtitle || 'Creator'}</span>
                            </div>
                        </div>
                    </td>
                    <td>$${gross.toFixed(2)}</td>
                    <td style="color: var(--success); font-weight: 700;">$${agencySplit.toFixed(2)}</td>
                </tr>
            `;
        });
    }

    let trendHtml = '';
    if (trendData.length === 0) {
        trendHtml = '<div style="text-align:center; padding: 30px; color: var(--text-muted)">No revenue data for the past 7 days.</div>';
    } else {
        const maxRev = Math.max(...trendData.map(d => parseFloat(d.agencyRevenue) || 0));
        trendHtml = '<div style="display: flex; align-items: flex-end; gap: 12px; height: 120px; margin-top: 10px; padding: 0 10px; width: 100%; justify-content: space-between;">';
        trendData.forEach(d => {
            const rev = parseFloat(d.agencyRevenue) || 0;
            const heightPct = maxRev > 0 ? (rev / maxRev) * 100 : 0;
            trendHtml += `
                <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px;">
                    <span style="font-size: 0.65rem; color: var(--text-primary); font-weight: bold;">$${rev.toFixed(0)}</span>
                    <div style="width: 100%; height: 100px; background: rgba(255,255,255,0.02); border-radius: 4px; position: relative; display: flex; align-items: flex-end; justify-content: center; border: 1px solid rgba(255,255,255,0.05);">
                        <div style="width: 70%; background: linear-gradient(180deg, var(--primary) 0%, rgba(139,92,246,0.3) 100%); height: ${heightPct}%; border-radius: 4px 4px 0 0; transition: height 0.5s ease;" title="$${rev.toFixed(2)}"></div>
                    </div>
                    <span style="font-size: 0.65rem; color: var(--text-muted);">${new Date(d.date).toLocaleDateString(undefined, {weekday: 'short'})}</span>
                </div>
            `;
        });
        trendHtml += '</div>';
    }

    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Agency Dashboard</h1>
                <p>Welcome back! Here is a summary of your talent network.</p>
            </div>
            <button class="btn btn-primary" onclick="openRecruitModal()"><i class="fa-solid fa-user-plus"></i> Recruit Talent</button>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Total Managers</span>
                    <span class="stat-card-val">${totalManagers}</span>
                </div>
                <div class="stat-card-icon agency-style">
                    <i class="fa-solid fa-user-tie"></i>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Total Creators</span>
                    <span class="stat-card-val">${totalCreators}</span>
                </div>
                <div class="stat-card-icon agency-style">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Live Creators</span>
                    <span class="stat-card-val">${liveCount}</span>
                </div>
                <div class="stat-card-icon live-style">
                    <i class="fa-solid fa-circle-dot live-pulse"></i>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Monthly Revenue</span>
                    <span class="stat-card-val">${totalAgencyEarnings.toFixed(2)}</span>
                </div>
                <div class="stat-card-icon earnings-style">
                    <i class="fa-solid fa-chart-line"></i>
                </div>
            </div>
        </div>

        <div class="dashboard-row">
            <!-- Left Side: Hierarchy Visualizer & Charts -->
            <div style="display: flex; flex-direction: column; gap: 20px;">
                <div class="ui-card">
                    <div class="ui-card-header">
                        <h3><i class="fa-solid fa-sitemap"></i> Agency Network Hierarchy</h3>
                        <span class="info-tag">Active Structure</span>
                    </div>
                    <div class="hierarchy-tree">
                        <div class="tree-root">
                            <span class="tree-root-label"><i class="fa-solid fa-building-shield"></i> ${state.users.agency.name || state.users[state.activeRole].name || 'Your Agency'}</span>
                            <span class="tree-root-val">Parent Network</span>
                        </div>
                        
                        <div class="tree-branches">
                            ${branchesHtml}
                        </div>
                    </div>
                </div>

                <!-- Revenue Chart -->
                <div class="ui-card">
                    <div class="ui-card-header">
                        <h3><i class="fa-solid fa-chart-area"></i> Revenue Trend (Past 7 Days)</h3>
                        <span class="info-tag" style="background: rgba(34, 197, 94, 0.1); color: var(--success); font-size: 0.7rem; border: 1px solid rgba(34, 197, 94, 0.2);">Real-Time DB Data</span>
                    </div>
                    <div class="chart-container" style="padding-bottom: 10px;">
                        ${trendHtml}
                    </div>
                </div>
            </div>

            <!-- Right Side: Top Earners & Quick Actions -->
            <div style="display: flex; flex-direction: column; gap: 20px;">
                <div class="ui-card">
                    <div class="ui-card-header">
                        <h3><i class="fa-solid fa-crown" style="color: #ffd700"></i> Top Earners</h3>
                    </div>
                    <div class="table-responsive">
                        <table class="ui-table">
                            <thead>
                                <tr>
                                    <th>Creator</th>
                                    <th>Daily Gross</th>
                                    <th>Agency split</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${topEarnersHtml}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="ui-card">
                    <div class="ui-card-header">
                        <h3><i class="fa-solid fa-bolt"></i> Quick Actions</h3>
                    </div>
                    <div class="quick-actions-grid">
                        <div class="quick-btn" onclick="openRecruitModal('creator')">
                            <i class="fa-solid fa-wand-magic-sparkles"></i>
                            <span>Recruit Creator</span>
                        </div>
                        <div class="quick-btn" onclick="openInviteManagerModal()">
                            <i class="fa-solid fa-envelope"></i>
                            <span>Invite Manager</span>
                        </div>
                        <div class="quick-btn" onclick="switchTab('livenow')">
                            <i class="fa-solid fa-circle-play"></i>
                            <span>Monitor Live Rooms</span>
                        </div>
                        <div class="quick-btn" onclick="switchTab('earnings')">
                            <i class="fa-solid fa-wallet"></i>
                            <span>Payout Wallet</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderHierarchyLeafsDynamic(creators) {
    if (!creators || creators.length === 0) {
        return `<div style="padding: 6px 12px; font-size: 0.7rem; color: var(--text-muted);">No assigned creators</div>`;
    }
    
    let html = '';
    creators.forEach(c => {
        const splitText = (c.split_agency || c.split_creator) ? `A:${c.split_agency || 0}% | C:${c.split_creator || 0}%` : 'Direct Split';
        html += `
            <div class="tree-leaf" style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                <span class="tree-leaf-label" style="display: flex; align-items: center; gap: 6px;">
                    <span class="${c.isLive ? 'dot-live' : 'dot-offline'}"></span>
                    ${c.name}
                </span>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span class="tree-leaf-val">${splitText}</span>
                    <button class="btn btn-primary" onclick="openTransferModal('${c.id}')" style="padding: 2px 6px; font-size: 0.65rem; min-height: auto;" title="Transfer Representation"><i class="fa-solid fa-shuffle"></i></button>
                </div>
            </div>
        `;
    });
    return html;
}

// ==========================================
// 6.2 AGENCY MANAGERS LIST SCREEN
// ==========================================
async function renderAgencyManagersScreen(container) {
    container.innerHTML = `<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Loading managers...</p></div>`;
    
    let managers = [];
    const token = localStorage.getItem('pgx_token');
    
    try {
        if (token) {
            const res = await fetch(API_BASE_URL + '/api/dashboard/agency/managers', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                managers = data.managers || [];
            }
        }
        
        // Save to local state for any synchronous logic
        state.users.agency.apiManagers = managers;
        
        let rowsHtml = '';
        if (managers.length === 0) {
            rowsHtml = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 30px;">No managers yet. Invite your first manager!</td></tr>`;
        } else {
            managers.forEach(m => {
                const isPending = m.status === 'pending';
                const statusBadge = isPending 
                    ? `<span class="status-badge warning" style="background: rgba(255, 142, 60, 0.15); color: var(--warning); border: 1px solid rgba(255, 142, 60, 0.3);">Invitation Pending</span>` 
                    : `<span class="status-badge online">Active</span>`;
                    
                const creatorsCount = m.creatorsCount || 0;
                const creatorsText = creatorsCount === 1 ? '1 Creator' : `${creatorsCount} Creators`;
                const walletText = `$${(parseFloat(m.wallet) || 0).toFixed(2)}`;
                
                rowsHtml += `
                    <tr>
                        <td>
                            <div class="user-cell">
                                <img class="user-cell-avatar" src="${m.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}">
                                <div class="user-cell-info">
                                    <span class="user-cell-name">${m.name}</span>
                                    <span class="user-cell-sub">${m.subtitle || 'Recruiter'}</span>
                                </div>
                            </div>
                        </td>
                        <td>${statusBadge}</td>
                        <td>${isPending ? '-' : creatorsText}</td>
                        <td style="font-weight: 700;">${isPending ? '-' : walletText}</td>
                        <td>
                            <button class="btn btn-secondary btn-sm" onclick="openChatWithContact('${m.id}')" ${isPending ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>Message</button>
                        </td>
                    </tr>
                `;
            });
        }
        
        container.innerHTML = `
            <div class="screen-header">
                <div class="screen-header-left">
                    <h1>Agency Managers</h1>
                    <p>Manage the recruiters and managers linked to ${state.users.agency.name || 'your agency'}.</p>
                </div>
                <button class="btn btn-primary" onclick="openInviteManagerModal()"><i class="fa-solid fa-envelope"></i> Invite Manager</button>
            </div>

            <div class="search-filter-card" style="display: flex; gap: 12px; margin-bottom: 16px; background: rgba(255,255,255,0.02); padding: 12px; border-radius: var(--border-radius-sm); border: 1px solid var(--card-border);">
                <input type="text" class="form-control" id="search-mgr-query" placeholder="Search managers by name..." style="max-width: 250px;" oninput="filterManagersTable()">
                <select class="form-control" id="filter-mgr-status" style="max-width: 180px;" onchange="filterManagersTable()">
                    <option value="all">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Invitation Pending">Invitation Pending</option>
                </select>
            </div>

            <div class="ui-card">
                <div class="table-responsive">
                    <table class="ui-table">
                        <thead>
                            <tr>
                                <th>Manager</th>
                                <th>Status</th>
                                <th>Active Creators</th>
                                <th>Total Earnings</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHtml}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } catch(e) {
        console.error('renderAgencyManagersScreen error:', e);
        container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--danger);"><i class="fa-solid fa-circle-exclamation fa-2x"></i><p>Error loading managers: ${e.message}</p><button class="btn btn-secondary" onclick="renderCurrentScreen()">Retry</button></div>`;
    }
}

// ==========================================
// 6.3 AGENCY DIRECT CREATORS LIST SCREEN
// ==========================================
async function renderAgencyDirectCreatorsScreen(container) {
    container.innerHTML = `<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Loading direct creators...</p></div>`;
    
    let directCreators = [];
    const token = localStorage.getItem('pgx_token');
    
    try {
        if (token) {
            const res = await fetch(API_BASE_URL + '/api/dashboard/agency/direct-creators', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                directCreators = data.creators || [];
            }
        }
    
    // Save to local state for synchronous use
    state.users.agency.apiDirectCreators = directCreators;
    
    let rowsHtml = '';
    if (directCreators.length === 0) {
        rowsHtml = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 30px;">No direct creators. Recruit some or bypass managers!</td></tr>`;
    } else {
        directCreators.forEach(c => {
            const splits = c.splits || {};
            const agencyPct = parseFloat(splits.agency) || 0;
            const creatorPct = parseFloat(splits.creator) || 0;
            rowsHtml += `
                <tr>
                    <td>
                        <div class="user-cell">
                            <img class="user-cell-avatar" src="${c.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}">
                            <div class="user-cell-info">
                                <span class="user-cell-name">${c.name}</span>
                                <span class="user-cell-sub">${(c.roomTitle || 'Live Stream').substring(0, 30)}</span>
                            </div>
                        </div>
                    </td>
                    <td><span class="status-badge ${c.isLive ? 'streaming' : 'offline'}">${c.isLive ? 'LIVE' : 'Offline'}</span></td>
                    <td>A:${agencyPct}% | C:${creatorPct}%</td>
                    <td style="font-weight: 700;">$${(parseFloat(c.wallet) || 0).toFixed(2)}</td>
                    <td>
                        ${c.isLive ? `<button class="btn btn-success btn-sm" onclick="joinLiveStream('${c.id}')"><i class="fa-solid fa-play"></i> Monitor</button>` : ''}
                        <button class="btn btn-secondary btn-sm" onclick="openChatWithContact('${c.id}')">Message</button>
                        <button class="btn btn-primary btn-sm" onclick="openTransferModal('${c.id}')"><i class="fa-solid fa-shuffle"></i> Transfer</button>
                    </td>
                </tr>
            `;
        });
    }

    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Direct Creators</h1>
                <p>Creators managed directly by ${state.users.agency.name || 'your agency'}, bypassing managers.</p>
            </div>
            <button class="btn btn-primary" onclick="openRecruitModal('creator', true)"><i class="fa-solid fa-user-plus"></i> Recruit Direct Creator</button>
        </div>

        <div class="search-filter-card" style="display: flex; gap: 12px; margin-bottom: 16px; background: rgba(255,255,255,0.02); padding: 12px; border-radius: var(--border-radius-sm); border: 1px solid var(--card-border);">
            <input type="text" class="form-control" id="search-dc-query" placeholder="Search creators by name..." style="max-width: 250px;" oninput="filterDirectCreatorsTable()">
            <select class="form-control" id="filter-dc-status" style="max-width: 150px;" onchange="filterDirectCreatorsTable()">
                <option value="all">All Statuses</option>
                <option value="LIVE">Live Now</option>
                <option value="Offline">Offline</option>
            </select>
        </div>

        <div class="ui-card">
            <div class="table-responsive">
                <table class="ui-table">
                    <thead>
                        <tr>
                            <th>Creator Name</th>
                            <th>Status</th>
                            <th>Direct Revenue Split</th>
                            <th>Creator Wallet</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    } catch(e) {
        console.error('renderAgencyDirectCreatorsScreen error:', e);
        container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--danger);"><i class="fa-solid fa-circle-exclamation fa-2x"></i><p>Error loading creators: ${e.message}</p><button class="btn btn-secondary" onclick="renderCurrentScreen()">Retry</button></div>`;
    }
}

// ==========================================
// 6.4 MANAGER DASHBOARD
// ==========================================
function renderManagerDashboard(container) {
    const myCreators = state.users.manager.myCreators || [];
    const liveCount = state.users.manager.apiLiveCreators || 0;
    
    // Sum manager earnings
    const totalManagerEarnings = state.ledger.reduce((sum, item) => sum + (item.splits.manager || 0), 0) + (state.users.manager.wallet || 0);
    
    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Manager Dashboard</h1>
                <p>Welcome back ${state.users.manager.name}! Monitoring performance for your assigned talent roster.</p>
            </div>
            <button class="btn btn-primary" onclick="openRecruitModal('creator')"><i class="fa-solid fa-user-plus"></i> Recruit Creator</button>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">My Roster</span>
                    <span class="stat-card-val">${myCreators.length} Creators</span>
                </div>
                <div class="stat-card-icon manager-style">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Live Roster</span>
                    <span class="stat-card-val">${liveCount} Live</span>
                </div>
                <div class="stat-card-icon live-style">
                    <i class="fa-solid fa-circle-dot live-pulse"></i>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Monthly Earnings (Commission)</span>
                    <span class="stat-card-val">$${totalManagerEarnings.toFixed(2)}</span>
                </div>
                <div class="stat-card-icon earnings-style">
                    <i class="fa-solid fa-dollar-sign"></i>
                </div>
            </div>
        </div>

        <div class="dashboard-row-equal">
            <!-- Left Panel: My Creators Roster -->
            <div class="ui-card">
                <div class="ui-card-header">
                    <h3><i class="fa-solid fa-users"></i> Assigned Roster</h3>
                </div>
                <div class="table-responsive">
                    <table class="ui-table">
                        <thead>
                            <tr>
                               <th>Creator</th>
                               <th>Status</th>
                               <th>My Commission</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${myCreators.map(c => `
                                <tr>
                                    <td>
                                        <div class="user-cell">
                                            <img class="user-cell-avatar" src="${c.avatar}">
                                            <span class="user-cell-name">${c.name}</span>
                                        </div>
                                    </td>
                                    <td><span class="status-badge ${c.isLive ? 'streaming' : 'offline'}">${c.isLive ? 'LIVE' : 'Offline'}</span></td>
                                    <td style="font-weight: 700; color: var(--secondary);">${c.splits.manager}%</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Right Panel: Who's Live & Quick Actions -->
            <div style="display: flex; flex-direction: column; gap: 20px;">
                <div class="ui-card">
                    <div class="ui-card-header">
                        <h3><i class="fa-solid fa-video"></i> Live Activity monitor</h3>
                    </div>
                    <div class="hierarchy-tree">
                        ${myCreators.filter(c => c.isLive).map(c => `
                            <div class="tree-leaf" style="margin-bottom: 5px;">
                                <span class="tree-leaf-label">
                                    <span class="dot-live"></span>
                                    <strong>${c.name}</strong> - ${(c.roomTitle || 'Live Stream').substring(0, 20)}...
                                </span>
                                <button class="btn btn-success btn-sm" onclick="joinLiveStream('${c.id}')"><i class="fa-solid fa-play"></i> Monitor</button>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="ui-card" style="min-height: 120px;">
                    <div class="ui-card-header">
                        <h3><i class="fa-solid fa-bolt"></i> Quick Actions</h3>
                    </div>
                    <div class="quick-actions-grid">
                        <div class="quick-btn" onclick="openRecruitModal('creator')">
                            <i class="fa-solid fa-user-plus" style="color: var(--secondary);"></i>
                            <span>Recruit Creator</span>
                        </div>
                        <div class="quick-btn" onclick="switchTab('livenow')">
                            <i class="fa-solid fa-circle-play" style="color: var(--secondary);"></i>
                            <span>Live Streams</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// 6.5 MANAGER CREATORS LIST SCREEN
// ==========================================
function renderManagerCreatorsScreen(container) {
    const creators = state.users.manager.myCreators || [];
    
    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>My Creators</h1>
                <p>Manage split agreement values and communication with your creator portfolio.</p>
            </div>
            <button class="btn btn-primary" onclick="openRecruitModal('creator')"><i class="fa-solid fa-user-plus"></i> Recruit Creator</button>
        </div>

        <div class="search-filter-card" style="display: flex; gap: 12px; margin-bottom: 16px; background: rgba(255,255,255,0.02); padding: 12px; border-radius: var(--border-radius-sm); border: 1px solid var(--card-border);">
            <input type="text" class="form-control" id="search-mc-query" placeholder="Search creators by name..." style="max-width: 250px;" oninput="filterManagerCreatorsTable()">
            <select class="form-control" id="filter-mc-status" style="max-width: 150px;" onchange="filterManagerCreatorsTable()">
                <option value="all">All Statuses</option>
                <option value="LIVE">Live Now</option>
                <option value="Offline">Offline</option>
            </select>
        </div>

        <div class="ui-card">
            <div class="table-responsive">
                <table class="ui-table">
                    <thead>
                        <tr>
                            <th>Creator</th>
                            <th>Affiliated Agency</th>
                            <th>Revenue Split</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${creators.map(c => `
                            <tr>
                                <td>
                                    <div class="user-cell">
                                        <img class="user-cell-avatar" src="${c.avatar}">
                                        <div class="user-cell-info">
                                            <span class="user-cell-name">${c.name}</span>
                                            <span class="user-cell-sub">Creator Wallet: $${(parseFloat(c.wallet) || 0).toFixed(2)}</span>
                                        </div>
                                    </div>
                                </td>
                                <td><span style="font-weight: 600; color: var(--primary);"><i class="fa-solid fa-building-shield"></i> ${state.users.agency.name || 'Agency'}</span></td>
                                <td>
                                    <strong>M: ${parseFloat((c.splits || {}).manager) || 0}% | C: ${parseFloat((c.splits || {}).creator) || 0}%</strong>
                                    <div style="font-size: 0.65rem; color: var(--text-muted);">Agency share: ${parseFloat((c.splits || {}).agency) || 0}%</div>
                                </td>
                                <td><span class="status-badge ${c.isLive ? 'streaming' : 'offline'}">${c.isLive ? 'LIVE' : 'Offline'}</span></td>
                                <td>
                                    ${c.isLive ? `<button class="btn btn-success btn-sm" onclick="joinLiveStream('${c.id}')">Monitor</button>` : ''}
                                    <button class="btn btn-secondary btn-sm" onclick="openChatWithContact('${c.id}')">Message</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// ==========================================
// 6.6 CREATOR DASHBOARD
// ==========================================
function renderCreatorDashboard(container) {
    const creator = state.users.creator;
    
    // Sum creator earnings
    const myEarnings = state.ledger.reduce((sum, item) => {
        if (item.creatorId === creator.id) {
            return sum + (item.splits.creator || 0);
        }
        return sum;
    }, 0);

    const isLiveStr = creator.isLive ? 
        '<span class="status-badge streaming" style="padding: 10px 18px; font-size: 0.8rem;"><i class="fa-solid fa-tower-broadcast"></i> Live Streaming Now</span>' : 
        '<span class="status-badge offline" style="padding: 10px 18px; font-size: 0.8rem;"><i class="fa-solid fa-power-off"></i> Offline</span>';

    const agencyName = creator.agencyName || 'No Agency';
    const managerName = creator.managerName || 'No Manager';

    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Creator Overview</h1>
                <p>Welcome back ${creator.name}! Manage streaming status, payout logs and view your management team.</p>
            </div>
            <div style="display: flex; align-items: center; gap: 12px;">
                ${isLiveStr}
                <button class="btn ${creator.isLive ? 'btn-danger' : 'btn-success'}" onclick="toggleCreatorLive()" id="toggle-live-btn">
                    <i class="fa-solid ${creator.isLive ? 'fa-power-off' : 'fa-tower-broadcast'}"></i>
                    ${creator.isLive ? 'End Stream' : 'Go Live'}
                </button>
            </div>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Active Listeners / Viewers</span>
                    <span class="stat-card-val">${creator.viewers || 0} Watching</span>
                </div>
                <div class="stat-card-icon live-style">
                    <i class="fa-solid fa-eye"></i>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">My Wallet Net Share</span>
                    <span class="stat-card-val">${(creator.wallet || 0).toFixed(2)}</span>
                </div>
                <div class="stat-card-icon earnings-style">
                    <i class="fa-solid fa-wallet"></i>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Overall Split Earnings</span>
                    <span class="stat-card-val">${myEarnings.toFixed(2)}</span>
                </div>
                <div class="stat-card-icon agency-style">
                    <i class="fa-solid fa-money-check-dollar"></i>
                </div>
            </div>
        </div>

        <div class="dashboard-row-single">
            <div class="agreement-card">
                <div class="agreement-title">
                    <h3><i class="fa-solid fa-handshake-angle"></i> Current Partnership Agreement</h3>
                    <span class="info-tag" style="background: rgba(44, 182, 125, 0.15); color: var(--success);">Validated & Active</span>
                </div>
                
                <div class="agreement-grid">
                    <div class="agreement-entity">
                        <span class="role-label">Managing Agency</span>
                        <span class="entity-name"><i class="fa-solid fa-building-shield"></i> ${agencyName}</span>
                        <span class="share-val">${creator.splits ? creator.splits.agency : 0}% Split</span>
                    </div>

                    <div class="agreement-entity">
                        <span class="role-label">Assigned Manager</span>
                        <span class="entity-name"><i class="fa-solid fa-user-tie"></i> ${managerName}</span>
                        <span class="share-val">${creator.splits ? creator.splits.manager : 0}% Split</span>
                    </div>

                    <div class="agreement-entity active-node">
                        <span class="role-label">Your Share (Creator)</span>
                        <span class="entity-name"><i class="fa-solid fa-face-smile-wink"></i> ${creator.name}</span>
                        <span class="share-val">${creator.splits ? creator.splits.creator : 100}% Split</span>
                    </div>
                </div>

                <div class="agreement-actions">
                    <button class="btn btn-secondary btn-sm" onclick="switchTab('management')">Manage Agreements</button>
                    <button class="btn btn-success btn-sm" onclick="joinLiveStream('${creator.id}')"><i class="fa-solid fa-video"></i> Start Tip Simulator</button>
                </div>
            </div>
        </div>
    `;
}

function renderCreatorManagementScreen(container) {
    const creator = state.users.creator;
    const splitStr = creator.splits ? `Agency: ${creator.splits.agency}% | Manager: ${creator.splits.manager}% | Creator: ${creator.splits.creator}%` : 'No Active Agreements';
    const agencyName = creator.agencyName || 'None';
    const managerName = creator.managerName || 'None';
    const startDate = creator.created_at ? new Date(creator.created_at).toLocaleString() : 'N/A';
    
    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Management Affiliations</h1>
                <p>Cancel agreements, request agency transfers, or review active contracts.</p>
            </div>
        </div>

        <div class="ui-card">
            <div class="ui-card-header">
                <h3><i class="fa-solid fa-file-signature"></i> Active Partnership Details</h3>
            </div>
            
            <div style="display: flex; flex-direction: column; gap: 20px;">
                <div class="tx-detail-list">
                    <div class="tx-detail-row">
                        <span class="tx-detail-label">Affiliated Agency:</span>
                        <span class="tx-detail-val" style="color: var(--primary); font-weight: 700;">${agencyName}</span>
                    </div>
                    <div class="tx-detail-row">
                        <span class="tx-detail-label">Assigned Manager:</span>
                        <span class="tx-detail-val" style="color: var(--secondary); font-weight: 700;">${managerName}</span>
                    </div>
                    <div class="tx-detail-row">
                        <span class="tx-detail-label">Agreement Split Ratios:</span>
                        <span class="tx-detail-val" style="font-weight: 600;">${splitStr}</span>
                    </div>
                    <div class="tx-detail-row">
                        <span class="tx-detail-label">Start Date:</span>
                        <span class="tx-detail-val">${startDate}</span>
                    </div>
                    <div class="tx-detail-row">
                        <span class="tx-detail-label">Agreement Status:</span>
                        <span class="status-badge accepted">${creator.agencyId ? 'Approved & Active' : 'Unaffiliated'}</span>
                    </div>
                </div>

                <div class="responsive-btn-group" style="margin-top: 10px;">
                    <button class="btn btn-secondary" onclick="requestAgencyRemoval()" ${!creator.agencyId ? 'disabled' : ''}>Request Removal from Agency</button>
                    <button class="btn btn-secondary" onclick="requestManagerTransfer()" ${!creator.agencyId ? 'disabled' : ''}>Transfer Request</button>
                    <button class="btn btn-danger" onclick="terminateContract()" ${!creator.agencyId ? 'disabled' : ''}>Leave Agency & Manager</button>
                </div>
            </div>
        </div>
    `;
}

window.requestAgencyRemoval = function() {
    showConfirmDialog({
        title: `<i class="fa-solid fa-triangle-exclamation"></i> Request Removal from Agency`,
        message: `Are you sure you want to request removal from ${state.users.creator.agencyId || 'your agency'}? This will remove representation and reset splits to 100% Creator.`,
        confirmText: `Yes, Request Removal`,
        danger: true,
        onConfirm: async () => {
            const token = localStorage.getItem('pgx_token');
            try {
                const res = await fetch(API_BASE_URL + '/api/requests/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({
                        receiverId: state.users.creator.agencyId,
                        type: 'removal',
                        split_agency: 0,
                        split_manager: 0,
                        split_creator: 100
                    })
                });
                const data = await res.json();
                if (res.ok) {
                    alert('Removal request submitted to agency. Awaiting approval.');
                    renderCurrentScreen();
                } else {
                    alert('Error: ' + data.message);
                }
            } catch (e) {
                console.error(e);
            }
        }
    });
};

window.requestManagerTransfer = async function() {
    const token = localStorage.getItem('pgx_token');
    // Fetch available managers from agency
    let allManagers = [];
    try {
        const res = await fetch(API_BASE_URL + '/api/users/managers?filter=agency', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            allManagers = data.managers;
        }
    } catch(e) { console.error(e); }

    const currentMgrId = state.users.creator.managerId;
    const targetMgr = allManagers.find(m => m.id !== currentMgrId);
    
    if (!targetMgr) {
        alert('No alternative managers available under your Agency for transfer.');
        return;
    }
    
    showConfirmDialog({
        title: `<i class="fa-solid fa-shuffle"></i> Request Manager Transfer`,
        message: `Are you sure you want to request a transfer from your current manager to ${targetMgr.name}?`,
        confirmText: `Yes, Request Transfer`,
        danger: false,
        onConfirm: async () => {
            try {
                const res = await fetch(API_BASE_URL + '/api/requests/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({
                        receiverId: state.users.creator.agencyId,
                        type: 'transfer',
                        assignedManagerId: targetMgr.id,
                        split_agency: 10,
                        split_manager: 20,
                        split_creator: 70
                    })
                });
                const data = await res.json();
                if (res.ok) {
                    alert(`Transfer request submitted to Agency for ${targetMgr.name}. Awaiting approval.`);
                    renderCurrentScreen();
                } else {
                    alert('Error: ' + data.message);
                }
            } catch (e) { console.error(e); }
        }
    });
};

window.terminateContract = function() {
    showConfirmDialog({
        title: `<i class="fa-solid fa-triangle-exclamation"></i> Terminate Representation Contract`,
        message: `WARNING: Are you sure you want to terminate your contract splits? This will revert you to a solo creator with 100% earnings, removing you from Agency and Manager rosters.`,
        confirmText: `Yes, Terminate`,
        danger: true,
        onConfirm: async () => {
            const token = localStorage.getItem('pgx_token');
            try {
                const res = await fetch(API_BASE_URL + '/api/users/terminate-contract', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    alert('Contract terminated successfully. You are now a Solo Creator.');
                    await switchRole(state.activeRole, state.currentScreen); // Refresh data
                } else {
                    const data = await res.json();
                    alert('Error: ' + data.message);
                }
            } catch (e) { console.error(e); }
        }
    });
};


// ==========================================
// 6.8 LIVE NOW MONITOR GRID
// ==========================================
async function renderLiveNowGrid(container) {
    container.innerHTML = `<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Loading Live Streams...</p></div>`;
    
    let creators = [];
    const token = localStorage.getItem('pgx_token');
    
    if (token) {
        try {
            const res = await fetch(API_BASE_URL + '/api/dashboard/live', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                creators = data.creators || [];
            }
        } catch (e) {
            console.error('Failed to fetch live creators', e);
        }
    }
    
    // Save live creators globally so the simulator can access them
    state.users.apiLiveCreatorsList = creators;
    
    let html = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Live Streams</h1>
                <p>Real-time viewer numbers and streaming activities.</p>
            </div>
        </div>
        <div class="live-now-grid">
    `;
    
    if (creators.length === 0) {
        html += `
            <div style="grid-column: 1 / -1; padding: 50px; text-align: center; color: var(--text-secondary); width: 100%;">
                <i class="fa-solid fa-video-slash" style="font-size: 2.5rem; margin-bottom: 12px; display: block; color: var(--text-muted);"></i>
                No creators from your network are currently streaming live.
            </div>
        `;
    } else {
        creators.forEach(c => {
            // Check if splits are populated and format properly
            const splitStr = (c.splits && (c.splits.agency > 0 || c.splits.manager > 0 || c.splits.creator > 0)) 
                ? `A:${c.splits.agency}% | M:${c.splits.manager}% | C:${c.splits.creator}%` 
                : '100% Creator';
            
            const defaultThumb = 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1200';
            const defaultAvatar = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>';
            
            html += `
                <div class="live-card">
                    <div class="live-card-thumb-wrapper">
                        <span class="live-card-badge">Live</span>
                        <img class="live-card-thumb" src="${c.thumbnail || defaultThumb}" alt="Thumbnail">
                        <span class="live-card-viewers"><i class="fa-solid fa-eye"></i> ${c.viewers || 0}</span>
                    </div>
                    <div class="live-card-body">
                        <h4 class="live-card-title">${c.roomTitle || 'Live Gaming Stream'}</h4>
                        <div class="live-card-creator">
                            <img class="live-card-avatar" src="${c.avatar || defaultAvatar}">
                            <span class="live-card-creator-name">${c.name}</span>
                        </div>
                        <div class="live-card-stats">
                            <div class="live-stat-box">
                                <span class="live-stat-label">Active Splits</span>
                                <span class="live-stat-val" style="color: var(--primary); font-size: 0.7rem;">${splitStr}</span>
                            </div>
                            <div class="live-stat-box">
                                <span class="live-stat-label">Daily Tips</span>
                                <span class="live-stat-val" id="daily-tips-${c.id}">$${parseFloat(c.wallet).toFixed(2)}</span>
                            </div>
                        </div>
                        <div class="live-card-footer">
                            <button class="btn btn-success btn-sm btn-block" onclick="joinLiveStream('${c.id}')"><i class="fa-solid fa-video"></i> Join & Simulate Tips</button>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    html += `</div>`;
    container.innerHTML = html;
}

// ==========================================
// ==========================================
// 6.9 EARNINGS & PAYOUTS SCREEN
// ==========================================
async function renderEarningsScreen(container) {
    container.innerHTML = `<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Loading Ledger...</p></div>`;

    const isAgency = state.activeRole === 'agency';
    const isManager = state.activeRole === 'manager';
    const isCreator = state.activeRole === 'creator';
    
    // Fetch real ledger from database
    let ledger = [];
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            const res = await fetch(API_BASE_URL + '/api/transactions/ledger', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                ledger = data.transactions || [];
            }
        } catch (e) {
            console.error('Failed to fetch ledger:', e);
        }
    }
    
    // Overwrite local state ledger with real DB ledger
    state.ledger = ledger;
    
    // Sum real earnings
    const totalAgency = state.ledger.reduce((sum, item) => sum + (item.splits.agency || 0), 0) + (state.users.agency.wallet || 0);
    const totalManager = state.ledger.reduce((sum, item) => sum + (item.splits.manager || 0), 0) + (state.users.manager.wallet || 0);
    const totalCreatorObj = state.ledger.reduce((sum, item) => {
        if (item.creatorId === state.users.creator.id) return sum + (item.splits.creator || 0);
        return sum;
    }, 0) + (state.users.creator.wallet || 0);

    // Get current wallet balance which we already have in local state from the main dashboard fetch
    const currentWallet = state.users[state.activeRole].wallet || 0;
    
    // Total historical earnings (wallet + cashouts/historical total). For this demo, let's just make it wallet + current sum.
    let roleEarnings = 0;
    if (isAgency) roleEarnings = totalAgency;
    if (isManager) roleEarnings = totalManager;
    if (isCreator) roleEarnings = totalCreatorObj;

    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Earnings Ledger</h1>
                <p>Complete historical list of all fan tips, subscriptions and payouts distributions.</p>
            </div>
            <button class="btn btn-secondary" onclick="exportLedgerToCSV()"><i class="fa-solid fa-file-arrow-down"></i> Export statement</button>
        </div>

        <div class="stats-grid" style="grid-template-columns: repeat(2, 1fr);">
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Available Wallet Cashout</span>
                    <span class="stat-card-val" id="ledger-wallet-val" style="color: var(--success);">$${currentWallet.toFixed(2)}</span>
                </div>
                <div class="stat-card-icon earnings-style">
                    <i class="fa-solid fa-wallet"></i>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-card-info">
                    <span class="stat-card-label">Total Cumulative Earnings</span>
                    <span class="stat-card-val">$${roleEarnings.toFixed(2)}</span>
                </div>
                <div class="stat-card-icon agency-style">
                    <i class="fa-solid fa-chart-line"></i>
                </div>
            </div>
        </div>

        <div class="ui-card">
            <div class="ui-card-header">
                <h3><i class="fa-solid fa-receipt"></i> Transaction History</h3>
            </div>
            <div class="table-responsive">
                <table class="ui-table">
                    <thead>
                        <tr>
                            <th>Tx ID</th>
                            <th>Date / Time</th>
                            <th>Creator</th>
                            <th>Type</th>
                            <th>Gross Tip</th>
                            <th>Platform Fee (20%)</th>
                            <th>Your Split Share</th>
                            <th>Details</th>
                        </tr>
                    </thead>
                    <tbody id="payouts-table-body">
                        ${renderLedgerTableRows()}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderLedgerTableRows() {
    const isAgency = state.activeRole === 'agency';
    const isManager = state.activeRole === 'manager';
    const isCreator = state.activeRole === 'creator';
    
    let html = '';
    // Display recent items first
    const items = [...state.ledger].reverse();
    
    items.forEach(tx => {
        let roleShare = 0;
        if (isAgency) roleShare = tx.splits.agency || 0;
        if (isManager) roleShare = tx.splits.manager || 0;
        if (isCreator) {
            // Check if creator matches
            if (tx.creatorId === state.users.creator.id) {
                roleShare = tx.splits.creator || 0;
            } else {
                return; // skip if other creator tips in creator-only ledger view
            }
        }
        
        html += `
            <tr>
                <td><code style="color: var(--secondary); font-weight: 600;">#${tx.id}</code></td>
                <td>${tx.date}</td>
                <td>${tx.creatorName}</td>
                <td><span class="status-badge" style="background: rgba(255,255,255,0.03); color: var(--text-secondary);">${tx.type}</span></td>
                <td>$${tx.gross.toFixed(2)}</td>
                <td>$${tx.platformFee.toFixed(2)}</td>
                <td style="color: var(--success); font-weight: 700;">$${roleShare.toFixed(2)}</td>
                <td>
                    <button class="btn btn-secondary btn-sm" onclick="viewTxDetail('${tx.id}')">Breakdown</button>
                </td>
            </tr>
        `;
    });
    return html;
}

// ==========================================
// EXPORT LEDGER TO CSV
// ==========================================
window.exportLedgerToCSV = function() {
    if (!state.ledger || state.ledger.length === 0) {
        alert('No data to export.');
        return;
    }
    
    const isAgency = state.activeRole === 'agency';
    const isManager = state.activeRole === 'manager';
    const isCreator = state.activeRole === 'creator';
    
    // Headers
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Tx ID,Date/Time,Creator,Type,Gross Tip,Platform Fee (20%),Your Split Share,Agency Split,Manager Split,Creator Split\n";
    
    // Rows
    const items = [...state.ledger].reverse();
    items.forEach(tx => {
        let roleShare = 0;
        if (isAgency) roleShare = tx.splits.agency || 0;
        if (isManager) roleShare = tx.splits.manager || 0;
        if (isCreator) roleShare = (tx.creatorId === state.users.creator.id) ? (tx.splits.creator || 0) : 0;
        
        // Escape quotes if necessary
        const escapeCSV = (str) => typeof str === 'string' ? `"${str.replace(/"/g, '""')}"` : str;
        
        const row = [
            escapeCSV(tx.id),
            escapeCSV(tx.date),
            escapeCSV(tx.creatorName || ''),
            escapeCSV(tx.type),
            `$${parseFloat(tx.grossAmount || 0).toFixed(2)}`,
            `$${parseFloat(tx.platformFee || 0).toFixed(2)}`,
            `$${parseFloat(roleShare).toFixed(2)}`,
            `$${parseFloat(tx.splits.agency || 0).toFixed(2)}`,
            `$${parseFloat(tx.splits.manager || 0).toFixed(2)}`,
            `$${parseFloat(tx.splits.creator || 0).toFixed(2)}`
        ];
        csvContent += row.join(",") + "\n";
    });
    
    // Trigger download
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `playgroundx_ledger_${state.activeRole}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};


// ==========================================
// 6.10 PARTNERSHIP REQUESTS / OUTGOING SCREEN
// ==========================================
async function renderRequestsScreen(container) {
    container.innerHTML = `<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Loading Requests...</p></div>`;

    try {
        const currentId = state.users[state.activeRole].id;
        const currentRole = state.activeRole;
        
        let dbRequests = [];
        const token = localStorage.getItem('pgx_token');
        if (token) {
            const res = await fetch(API_BASE_URL + '/api/requests/all', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                dbRequests = data.requests || [];
                // map created_at to date, and format splits
                dbRequests = dbRequests.map(r => ({
                    ...r,
                    date: new Date(r.created_at).toLocaleString('en-US', { 
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                    }),
                    splits: { agency: r.split_agency, manager: r.split_manager, creator: r.split_creator }
                }));
            }
        }
        
        state.requests = dbRequests; // Update local state for actions
    
    // Outgoing requests: sent by this user
    const outgoing = state.requests.filter(req => req.senderId === currentId);
    
    // Incoming requests: received by this user
    const incoming = state.requests.filter(req => req.receiverId === currentId);

    let html = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Partnership Requests</h1>
                <p>Manage agreements, incoming talent contracts, and outgoing recruitment bids.</p>
            </div>
            ${currentRole !== 'creator' ? `<button class="btn btn-primary" onclick="openRecruitModal()"><i class="fa-solid fa-paper-plane"></i> New Proposal</button>` : ''}
        </div>
    `;

    if (currentRole !== 'creator') {
        // Render Outgoing Requests for Agency & Manager
        html += `
            <div class="ui-card" style="margin-bottom: 24px;">
                <div class="ui-card-header">
                    <h3><i class="fa-solid fa-paper-plane"></i> Outgoing Proposals Sent</h3>
                </div>
                <div class="table-responsive">
                    <table class="ui-table">
                        <thead>
                            <tr>
                                <th>Candidate</th>
                                <th>Date Sent</th>
                                <th>Proposed Split Ratio</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${outgoing.length === 0 ? `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 30px;">No outgoing proposals sent yet.</td></tr>` : 
                            outgoing.map(req => `
                                <tr>
                                    <td><strong>${req.receiverName}</strong></td>
                                    <td>${req.date}</td>
                                    <td>A: ${req.splits.agency}% | M: ${req.splits.manager}% | C: ${req.splits.creator}%</td>
                                    <td><span class="status-badge ${req.status}">${req.status}</span></td>
                                    <td>
                                        ${req.status === 'pending' ? `<button class="btn btn-danger btn-sm" onclick="cancelRequest('${req.id}')">Cancel</button>` : `<span style="font-size: 0.75rem; color: var(--text-muted);">Resolved</span>`}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    // Render Incoming Requests (particularly important for Creators)
    html += `
        <div class="ui-card">
            <div class="ui-card-header">
                <h3><i class="fa-solid fa-envelope-open-text"></i> Incoming Partnership Requests</h3>
            </div>
            <div class="table-responsive">
                <table class="ui-table">
                    <thead>
                        <tr>
                            <th>Sender</th>
                            <th>Date Received</th>
                            <th>Proposed Split Ratio</th>
                            <th>Status</th>
                            <th>Action Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${incoming.length === 0 ? `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 30px;">No incoming proposals received.</td></tr>` : 
                        incoming.map(req => `
                            <tr>
                                <td>
                                    <strong>${req.senderName}</strong>
                                    <div style="font-size: 0.7rem; color: var(--text-muted); text-transform: capitalize;">Role: ${req.senderRole}</div>
                                </td>
                                <td>${req.date}</td>
                                <td>A: ${req.splits.agency}% | M: ${req.splits.manager}% | C: ${req.splits.creator}%</td>
                                <td><span class="status-badge ${req.status}">${req.status}</span></td>
                                <td>
                                    ${req.status === 'pending' ? `
                                        <div style="display: flex; gap: 8px;">
                                            <button class="btn btn-success btn-sm" onclick="respondToRequest('${req.id}', 'accept')">Accept</button>
                                            <button class="btn btn-danger btn-sm" onclick="respondToRequest('${req.id}', 'decline')">Decline</button>
                                        </div>
                                    ` : `
                                        <span style="font-size: 0.75rem; color: var(--text-muted);">Contract ${req.status}</span>
                                    `}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

        container.innerHTML = html;
    } catch(e) {
        console.error('renderRequestsScreen error:', e);
        container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--danger);"><i class="fa-solid fa-circle-exclamation fa-2x"></i><p>Error loading requests: ${e.message}</p><button class="btn btn-secondary" onclick="renderCurrentScreen()">Retry</button></div>`;
    }
}

window.respondToRequest = async function(reqId, status) {
    if (!confirm(`Are you sure you want to ${status} this request?`)) return;
    
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            const res = await fetch(`${API_BASE_URL}/api/requests/respond/${reqId}`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ status: status + 'ed' }) // 'accepted' or 'declined'
            });
            
            const data = await res.json();
            if (res.ok) {
                alert(`Request ${status}ed successfully.`);
                switchRole(state.activeRole, state.currentScreen);
                updateNotificationBadge();
            } else {
                alert('Error: ' + data.message);
            }
        } catch (e) {
            console.error('Failed to respond to request', e);
            alert('Failed to process response.');
        }
    }
};

window.cancelRequest = async function(reqId) {
    if (!confirm('Are you sure you want to cancel this proposal?')) return;
    
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            const res = await fetch(`${API_BASE_URL}/api/requests/cancel/${reqId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                alert('Proposal cancelled successfully.');
                switchRole(state.activeRole, state.currentScreen);
            } else {
                const data = await res.json();
                alert('Error: ' + data.message);
            }
        } catch (e) {
            console.error(e);
        }
    }
};

// ==========================================
// 6.11 REPORTS SCREEN
// ==========================================
async function renderReportsScreen(container) {
    container.innerHTML = '<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Loading Reports...</p></div>';

    try {
        const role = state.activeRole;
        let reportData = null;
        
        const token = localStorage.getItem('pgx_token');
        if (token) {
            const res = await fetch(API_BASE_URL + '/api/reports', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                reportData = await res.json();
            }
        }
        
        if (!reportData) {
            container.innerHTML = '<div style="padding: 2rem; text-align: center; color: var(--danger);">Failed to load reports. <button class="btn btn-secondary" onclick="renderCurrentScreen()">Retry</button></div>';
            return;
        }

    let html = '';
    
    if (role === 'agency') {
        html = `
            <div class="screen-header">
                <div class="screen-header-left">
                    <h1>Agency Network Reports</h1>
                    <p>Comprehensive platform metrics, manager performance, and revenue trends.</p>
                </div>
            </div>

            <div class="stats-grid" style="margin-bottom: 24px;">
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Monthly Network Growth</span>
                        <span class="stat-card-val" style="color: var(--success);">${reportData.stats.growth}</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-arrow-up"></i> +0% vs last month</span>
                    </div>
                    <div class="stat-card-icon agency-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-chart-line" style="color: var(--primary);"></i>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Avg. Creator Live Hours</span>
                        <span class="stat-card-val">${reportData.stats.liveHours}</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-clock"></i> API Linked Data</span>
                    </div>
                    <div class="stat-card-icon live-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-hourglass-half" style="color: var(--secondary);"></i>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Top Recruiter Commission</span>
                        <span class="stat-card-val" style="color: var(--primary);">$${(reportData.stats.topRecruiterCommission || 0).toFixed(2)}</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-user-tie"></i> ${reportData.stats.topRecruiterName} portfolio</span>
                    </div>
                    <div class="stat-card-icon earnings-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-crown" style="color: #FFD700;"></i>
                    </div>
                </div>
            </div>

            <div class="dashboard-row-equal">
                <!-- Left Card: Revenue Splits Distribution -->
                <div class="ui-card">
                    <div class="ui-card-header" style="margin-bottom: 20px;">
                        <h3><i class="fa-solid fa-chart-pie"></i> Agency Revenue Distribution (Structure 1 & 2)</h3>
                    </div>
                    
                    <div class="report-bar-wrapper">
                        <div class="report-bar-info">
                            <span class="report-bar-title"><i class="fa-solid fa-circle-user" style="color: var(--success);"></i> Creator Share Pool (Avg. ${reportData.distribution.creator.pct}%)</span>
                            <span class="report-bar-value">$${(reportData.distribution.creator.amount || 0).toFixed(2)}</span>
                        </div>
                        <div class="report-bar-outer">
                            <div class="report-bar-inner success" style="width: ${reportData.distribution.creator.pct}%;"></div>
                        </div>
                    </div>
                    
                    <div class="report-bar-wrapper">
                        <div class="report-bar-info">
                            <span class="report-bar-title"><i class="fa-solid fa-user-tie" style="color: var(--secondary);"></i> Manager Commission Pool (Avg. ${reportData.distribution.manager.pct}%)</span>
                            <span class="report-bar-value">$${(reportData.distribution.manager.amount || 0).toFixed(2)}</span>
                        </div>
                        <div class="report-bar-outer">
                            <div class="report-bar-inner secondary" style="width: ${reportData.distribution.manager.pct}%;"></div>
                        </div>
                    </div>
                    
                    <div class="report-bar-wrapper">
                        <div class="report-bar-info">
                            <span class="report-bar-title"><i class="fa-solid fa-building-shield" style="color: var(--primary);"></i> Agency Net Cut (Avg. ${reportData.distribution.agency.pct}%)</span>
                            <span class="report-bar-value">$${(reportData.distribution.agency.amount || 0).toFixed(2)}</span>
                        </div>
                        <div class="report-bar-outer">
                            <div class="report-bar-inner primary" style="width: ${reportData.distribution.agency.pct}%;"></div>
                        </div>
                    </div>
                </div>

                <!-- Right Card: Gamified Leaderboards -->
                <div class="ui-card">
                    <div class="ui-card-header" style="margin-bottom: 20px;">
                        <h3><i class="fa-solid fa-ranking-star"></i> Performance Leaderboards</h3>
                    </div>
                    
                    <div class="leaderboard-list">
                        ${reportData.leaderboard.creators.length === 0 && reportData.leaderboard.managers.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem; text-align: center; padding: 20px;">No leaderboard data available yet.</p>' : ''}
                        
                        ${reportData.leaderboard.creators.map((c, i) => `
                        <div class="leaderboard-item">
                            <div class="leaderboard-rank">
                                <i class="fa-solid ${i===0 ? 'fa-trophy gold' : i===1 ? 'fa-award silver' : 'fa-medal bronze'}"></i>
                            </div>
                            <img class="leaderboard-avatar" src="${c.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}" alt="${c.name}">
                            <div class="leaderboard-info">
                                <span class="leaderboard-name">${c.name}</span>
                                <span class="leaderboard-role">Top Earner • ${c.subtitle || 'Creator'}</span>
                            </div>
                            <div class="leaderboard-score">
                                <span class="score-val">$${parseFloat(c.earnings).toFixed(2)}</span>
                                <span class="score-label">Total Tips</span>
                            </div>
                        </div>
                        `).join('')}
                        
                        ${reportData.leaderboard.managers.map((m, i) => `
                        <div class="leaderboard-item">
                            <div class="leaderboard-rank">
                                <i class="fa-solid ${i===0 ? 'fa-trophy gold' : i===1 ? 'fa-award silver' : 'fa-medal bronze'}"></i>
                            </div>
                            <img class="leaderboard-avatar" src="${m.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}" alt="${m.name}">
                            <div class="leaderboard-info">
                                <span class="leaderboard-name">${m.name}</span>
                                <span class="leaderboard-role">Top Recruiter • Manager</span>
                            </div>
                            <div class="leaderboard-score">
                                <span class="score-val">$${parseFloat(m.commission).toFixed(2)}</span>
                                <span class="score-label">Commissions</span>
                            </div>
                        </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    } else if (role === 'manager') {
        html = `
            <div class="screen-header">
                <div class="screen-header-left">
                    <h1>Manager Performance Reports</h1>
                    <p>Assigned creator statistics, live streaming hours, and commission payouts history.</p>
                </div>
            </div>

            <div class="stats-grid" style="margin-bottom: 24px;">
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Average Tip Split Share</span>
                        <span class="stat-card-val" style="color: var(--secondary);">${reportData.distribution.manager.pct}% Commission</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-percent"></i> Manager rate lock</span>
                    </div>
                    <div class="stat-card-icon manager-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-percent" style="color: var(--secondary);"></i>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Active Live Creators</span>
                        <span class="stat-card-val">${state.users.manager.apiLiveCreators || 0} Creators</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-tower-broadcast"></i> From Database</span>
                    </div>
                    <div class="stat-card-icon live-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-video" style="color: var(--success);"></i>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Total Commission Earned</span>
                        <span class="stat-card-val" style="color: var(--success);">$${(reportData.distribution.manager.amount || 0).toFixed(2)}</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-wallet"></i> My Wallet</span>
                    </div>
                    <div class="stat-card-icon earnings-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-dollar-sign" style="color: var(--success);"></i>
                    </div>
                </div>
            </div>
            
            <div class="ui-card" style="padding: 40px; text-align: center; color: var(--text-secondary);">
                <h3>Data Sync Complete</h3>
                <p>Additional manager reports will load from the database soon.</p>
            </div>
        `;
    } else {
        html = `
            <div class="screen-header">
                <div class="screen-header-left">
                    <h1>My Monetization Reports</h1>
                    <p>Track your earnings growth, tips volume, and active sharing distributions.</p>
                </div>
            </div>
            <div class="ui-card" style="padding: 40px; text-align: center; color: var(--text-secondary); align-items: center; justify-content: center; height: 350px;">
                <i class="fa-solid fa-chart-pie" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 12px;"></i>
                <h3>Creator Earnings Dashboard</h3>
                <p style="margin-top: 8px; font-size: 0.85rem; max-width: 360px;">Detailed charts and reports will load as soon as your weekly streams complete.</p>
            </div>
        `;
        }
        
        container.innerHTML = html;
    } catch(e) {
        console.error('renderReportsScreen error:', e);
        container.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--danger);"><i class="fa-solid fa-circle-exclamation fa-2x"></i><p>Error loading reports: ${e.message}</p><button class="btn btn-secondary" onclick="renderCurrentScreen()">Retry</button></div>`;
    }
}

// ==========================================
// 6.12 SETTINGS SCREEN
// ==========================================
function renderSettingsScreen(container) {
    const currentUser = state.users[state.activeRole];
    const role = state.activeRole;
    
    const generalSettingsHTML = `
        <div class="ui-card-header">
            <h3><i class="fa-solid fa-sliders"></i> Default Revenue Engine Splits</h3>
        </div>
        <div style="display: flex; flex-direction: column; gap: 14px;">
            <div class="form-group">
                <label>Default Platform Fee Allocation (%)</label>
                <input type="number" class="form-control" value="20" disabled>
                <span style="font-size: 0.7rem; color: var(--text-muted);">Platform fee is configured globally by PlayGroundX Admin panel.</span>
            </div>
            <div class="form-group">
                <label>Default Commission Splits (Creator Recruits)</label>
                <div style="display: flex; gap: 12px;">
                    <div style="flex: 1;">
                        <label style="font-size: 0.7rem;">Agency %</label>
                        <input type="number" id="settings-agency-split" class="form-control" value="${currentUser.split_agency || 10}">
                    </div>
                    <div style="flex: 1;">
                        <label style="font-size: 0.7rem;">Manager %</label>
                        <input type="number" id="settings-manager-split" class="form-control" value="${currentUser.split_manager || 20}">
                    </div>
                    <div style="flex: 1;">
                        <label style="font-size: 0.7rem;">Creator %</label>
                        <input type="number" id="settings-creator-split" class="form-control" value="${currentUser.split_creator || 70}">
                    </div>
                </div>
            </div>
            <button class="btn btn-primary" onclick="saveSettings()">Save Defaults</button>
        </div>
    `;

    let detailsHtml = '';
    if (role === 'agency') {
        detailsHtml = `
            <div class="tx-detail-row">
                <span class="tx-detail-label">Connected Managers:</span>
                <span class="tx-detail-val">${currentUser.apiTotalManagers || 0} Managers</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Direct Creators:</span>
                <span class="tx-detail-val">${currentUser.apiTotalCreators || 0} Creators</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Total Managed Creators:</span>
                <span class="tx-detail-val">${currentUser.apiTotalCreators || 0} Creators</span>
            </div>
        `;
    } else if (role === 'manager') {
        detailsHtml = `
            <div class="tx-detail-row">
                <span class="tx-detail-label">Affiliated Agency:</span>
                <span class="tx-detail-val" style="color: var(--primary); font-weight: 600;">${currentUser.agencyId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Managed Creators roster:</span>
                <span class="tx-detail-val">${currentUser.apiTotalCreators || 0} Creators</span>
            </div>
        `;
    } else if (role === 'creator') {
        const splitText = `A: ${currentUser.split_agency || 10}% | M: ${currentUser.split_manager || 20}% | C: ${currentUser.split_creator || 70}%`;
        detailsHtml = `
            <div class="tx-detail-row">
                <span class="tx-detail-label">Affiliated Agency:</span>
                <span class="tx-detail-val" style="color: var(--primary); font-weight: 600;">${currentUser.agencyId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Assigned Recruiter:</span>
                <span class="tx-detail-val" style="color: var(--secondary); font-weight: 600;">${currentUser.managerId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Revenue Splits structure:</span>
                <span class="tx-detail-val" style="font-weight: 700;">${splitText}</span>
            </div>
        `;
    }

    const myProfileHTML = `
        <div class="ui-card-header">
            <h3><i class="fa-solid fa-user"></i> My Profile</h3>
        </div>
        <div style="padding: 15px;">
            <div id="profile-view-mode">
                <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px; text-align: center;">
                    <img src="${currentUser.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 3px solid var(--primary); box-shadow: 0 0 15px rgba(127, 90, 240, 0.4);">
                    <div>
                        <h3 style="font-size: 1.2rem; margin-bottom: 4px;">${currentUser.name}</h3>
                        <span class="info-tag" style="background: rgba(127, 90, 240, 0.12); color: var(--primary); font-size: 0.75rem;">${currentUser.subtitle || 'No Subtitle'}</span>
                    </div>
                    <button class="btn btn-outline" style="padding: 6px 16px; font-size: 0.8rem;" onclick="editMyProfile()">Edit Profile</button>
                </div>
                
                <div class="tx-detail-list">
                    <div class="tx-detail-row">
                        <span class="tx-detail-label">Portal Email Address:</span>
                        <span class="tx-detail-val"><code>${currentUser.email}</code></span>
                    </div>
                    <div class="tx-detail-row">
                        <span class="tx-detail-label">Portal Wallet Balance:</span>
                        <span class="tx-detail-val" style="color: var(--success); font-weight: 700;">$${parseFloat(currentUser.wallet || currentUser.walletBalance || 0).toFixed(2)}</span>
                    </div>
                    ${detailsHtml}
                    <div class="tx-detail-row">
                        <span class="tx-detail-label">Account status:</span>
                        <span class="status-badge online">Active / Verified</span>
                    </div>
                </div>
            </div>
            <div id="profile-edit-mode" style="display: none;">
                <div class="form-group">
                    <label>Display Name</label>
                    <input type="text" id="edit-profile-name" class="form-control" value="${currentUser.name}">
                </div>
                <div class="form-group">
                    <label>Subtitle / Tagline</label>
                    <input type="text" id="edit-profile-subtitle" class="form-control" value="${currentUser.subtitle || ''}">
                </div>
                <div class="form-group">
                    <label>Profile Photo (Avatar)</label>
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <img id="edit-profile-avatar-preview" src="${currentUser.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}" style="width: 50px; height: 50px; border-radius: 50%; object-fit: cover; border: 2px solid var(--border);">
                        <input type="file" id="edit-profile-avatar-file" accept="image/*" class="form-control" style="flex: 1;" onchange="previewAvatarFile(event)">
                        <input type="hidden" id="edit-profile-avatar-base64" value="${currentUser.avatar || ''}">
                    </div>
                </div>
                <div class="form-group">
                    <label>Update Password</label>
                    <input type="password" id="edit-profile-password" class="form-control" placeholder="Leave blank to keep current password">
                </div>
                <div style="display: flex; gap: 10px; margin-top: 20px;">
                    <button class="btn btn-primary" style="flex: 1;" onclick="saveMyProfile()">Save Profile</button>
                    <button class="btn btn-secondary" style="flex: 1;" onclick="document.getElementById('profile-edit-mode').style.display='none'; document.getElementById('profile-view-mode').style.display='block';">Cancel</button>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Settings & Profile</h1>
                <p>System splits configuration and account details.</p>
            </div>
        </div>

        <div class="settings-grid">
            <div class="ui-card" id="settings-content-area">
                ${generalSettingsHTML}
            </div>

            <div class="settings-sidebar">
                <div class="settings-tab active" id="tab-general" onclick="switchSettingsTab('general', this)">General Settings</div>
                <div class="settings-tab" id="tab-profile" onclick="switchSettingsTab('profile', this)">My Profile</div>
            </div>
        </div>
    `;

    window.settingsTemplates = {
        general: generalSettingsHTML,
        profile: myProfileHTML
    };
    
    if (window.pendingSettingsTab) {
        const tabId = window.pendingSettingsTab;
        window.pendingSettingsTab = null;
        setTimeout(() => {
            const tabEl = document.getElementById('tab-' + tabId);
            if (tabEl) switchSettingsTab(tabId, tabEl);
        }, 10);
    }
}

window.switchSettingsTab = function(tabId, el) {
    const tabs = document.querySelectorAll('.settings-tab');
    tabs.forEach(t => t.classList.remove('active'));
    if (el) el.classList.add('active');
    
    const contentArea = document.getElementById('settings-content-area');
    if (contentArea && window.settingsTemplates && window.settingsTemplates[tabId]) {
        contentArea.innerHTML = window.settingsTemplates[tabId];
    }
};

window.saveSettings = async function() {
    const agency = document.getElementById('settings-agency-split').value;
    const manager = document.getElementById('settings-manager-split').value;
    const creator = document.getElementById('settings-creator-split').value;
    
    // validate total is 100%
    const total = parseFloat(agency) + parseFloat(manager) + parseFloat(creator);
    if (total !== 100) {
        alert('Splits must total exactly 100%');
        return;
    }
    
    const token = localStorage.getItem('pgx_token');
    if(token) {
        try {
            const res = await fetch(API_BASE_URL + '/api/auth/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ split_agency: agency, split_manager: manager, split_creator: creator })
            });
            if(res.ok) {
                // update local state
                state.users[state.activeRole].split_agency = parseFloat(agency);
                state.users[state.activeRole].split_manager = parseFloat(manager);
                state.users[state.activeRole].split_creator = parseFloat(creator);
                alert('Default settings splits updated successfully.');
                // Re-fetch dashboard data so all screens reflect updated splits
                await switchRole(state.activeRole, state.currentScreen);
            } else {
                const errData = await res.json();
                alert('Failed to update settings: ' + (errData.message || 'Unknown error'));
            }
        } catch(e) { console.error(e); }
    }
};

async function renderMessagesScreen(container) {
    const isAgency = state.activeRole === 'agency';
    const isManager = state.activeRole === 'manager';
    const isCreator = state.activeRole === 'creator';
    
    let headingTitle = 'Agency Messages';
    let headingSubtitle = 'Message managers and direct creators in real time.';
    if (isManager) {
        headingTitle = 'Manager Messages';
        headingSubtitle = 'Message your agency and assigned creators.';
    } else if (isCreator) {
        headingTitle = 'Creator Messages';
        headingSubtitle = 'Message your manager and agency.';
    }

    container.innerHTML = `
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>${headingTitle}</h1>
                <p>${headingSubtitle}</p>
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
    `;
    
    await loadChatContacts();
}

async function loadChatContacts() {
    const container = document.getElementById('chat-threads-container');
    if (!container) return;
    
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            const res = await fetch(API_BASE_URL + '/api/messages/contacts', {
                headers: { 'Authorization': `Bearer ${token}` }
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
        
        html += `
            <div class="chat-thread-item ${isActive ? 'active' : ''}" onclick="selectChatContact('${contact.id}')">
                <img class="chat-thread-avatar" src="${contact.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}">
                <div class="chat-thread-meta">
                    <div class="chat-thread-name-row">
                        <span class="chat-thread-name">${contact.name}</span>
                        <span class="chat-thread-tag ${contact.role}">${contact.role}</span>
                    </div>
                    <span class="chat-thread-lastmsg">${lastMsgText}</span>
                </div>
            </div>
        `;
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
            const res = await fetch(`${API_BASE_URL}/api/messages/${contactId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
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
    
    let html = `
        <div class="chat-main-header">
            <div class="chat-main-header-profile">
                <img src="${contact.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                <div>
                    <div class="chat-active-name">${contact.name}</div>
                    <div class="chat-active-status"><div class="dot"></div>${contact.role.charAt(0).toUpperCase() + contact.role.slice(1)}</div>
                </div>
            </div>
        </div>
        
        <div class="chat-messages-log" id="chat-messages-scroll-area">
    `;
    
    if (messages.length === 0) {
        html += '<div style="text-align: center; color: var(--text-muted); margin-top: 20px; font-size: 0.85rem;">Say hello to start the conversation!</div>';
    } else {
        messages.forEach(m => {
            const isMe = m.senderId === currentUser.id;
            html += `
                <div class="chat-msg-bubble ${isMe ? 'outgoing' : 'incoming'}">
                    <span>${m.text}</span>
                    <span class="chat-msg-time">${new Date(m.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
            `;
        });
    }
    
    html += `
        </div>
        <div class="chat-input-bar">
            <input type="text" id="chat-input-box" class="chat-input-field" placeholder="Type a message..." onkeypress="handleChatKeyPress(event, '${contact.id}')">
            <button class="btn btn-primary" onclick="sendChatMessage('${contact.id}')">
                <i class="fa-solid fa-paper-plane"></i>
            </button>
        </div>
    `;
    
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
                scrollArea.innerHTML += `
                    <div class="chat-msg-bubble outgoing">
                        <span>${text}</span>
                        <span class="chat-msg-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                `;
                scrollArea.scrollTop = scrollArea.scrollHeight;
            }
            input.value = '';
            
            const res = await fetch(`${API_BASE_URL}/api/messages/${contactId}`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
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

// ==========================================
// 7. MODALS & WORKFLOW LOGIC
// ==========================================

// Global functions accessible from HTML onClick attributes
window.openModal = function(modalId) {
    document.getElementById(modalId).classList.add('active');
};

window.closeModal = function(modalId) {
    document.getElementById(modalId).classList.remove('active');
};

window.showConfirmDialog = function(options) {
    const modal = document.getElementById('confirm-modal');
    if (!modal) return;
    
    document.getElementById('confirm-modal-title').innerHTML = options.title || `<i class="fa-solid fa-triangle-exclamation"></i> Confirm Action`;
    document.getElementById('confirm-modal-message').textContent = options.message || '';
    
    const confirmBtn = document.getElementById('confirm-modal-confirm');
    const cancelBtn = document.getElementById('confirm-modal-cancel');
    
    if (options.danger === false) {
        confirmBtn.style.background = 'var(--primary)';
        confirmBtn.className = 'btn btn-primary';
    } else {
        confirmBtn.style.background = '#ff4a5a'; // Danger warning red
        confirmBtn.className = 'btn btn-danger';
    }
    
    confirmBtn.textContent = options.confirmText || 'Yes, Proceed';
    
    // Setup listeners
    confirmBtn.onclick = () => {
        closeModal('confirm-modal');
        if (options.onConfirm) options.onConfirm();
    };
    
    cancelBtn.onclick = () => {
        closeModal('confirm-modal');
        if (options.onCancel) options.onCancel();
    };
    
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) {
        closeBtn.onclick = () => {
            closeModal('confirm-modal');
            if (options.onCancel) options.onCancel();
        };
    }
    
    openModal('confirm-modal');
};

window.openInviteManagerModal = function() {
    const modal = document.getElementById('invite-manager-modal');
    if (!modal) return;
    
    const form = document.getElementById('invite-manager-form');
    if (form) form.reset();
    
    openModal('invite-manager-modal');
};

// --- recruitment modal ---
let recruitModalState = { type: 'creator' };

window.openRecruitModal = function(preSelectType = 'creator', isDirectOnly = false) {
    const modal = document.getElementById('recruit-modal');
    if (!modal) return;
    
    recruitModalState.type = preSelectType;
    
    // Reset forms
    const recruitForm = document.getElementById('recruit-form');
    if (recruitForm) recruitForm.reset();
    
    // Reset target select inputs
    document.getElementById('recruit-target-select').value = '';
    document.getElementById('creator-search-input').value = '';
    
    // Reset management assign pills
    document.querySelectorAll('input[name="assign-mgr-type"]').forEach(r => {
        r.checked = (r.value === 'direct');
    });
    document.getElementById('assign-direct-label').classList.add('active');
    document.getElementById('assign-manager-label').classList.remove('active');
    
    document.getElementById('group-assign-manager').style.display = 'none';
    document.getElementById('recruit-manager-assign-select').value = 'none';
    document.getElementById('manager-search-input').value = '';
    
    // Enable/disable sliders
    document.getElementById('recruit-split-agency').disabled = false;
    document.getElementById('recruit-split-manager').disabled = false;
    document.getElementById('recruit-split-creator').disabled = false;
    
    // Setup labels and section headers dynamically based on Type
    const section1Title = document.querySelector('#recruit-modal .modal-form-section:nth-of-type(1) .section-title');
    const existingLabel = document.querySelector('label[for="creator-search-input"]');
    
    // Auto-select presets default
    document.querySelectorAll('.preset-pill').forEach(btn => btn.classList.remove('active'));
    const defPreset = document.querySelector('.preset-pill[data-preset="default"]');
    if (defPreset) defPreset.classList.add('active');
    document.getElementById('custom-sliders-container').style.display = 'none';

    if (preSelectType === 'manager') {
        if (section1Title) section1Title.innerHTML = `<span>1</span> Manager Selection`;
        if (existingLabel) existingLabel.textContent = `Select Manager Profile`;
        
        // Hide Section 2 (Management Assignment)
        document.getElementById('section-management-assignment').style.display = 'none';
        
        // Disable manager slider and apply splits
        document.getElementById('recruit-split-manager').disabled = true;
        applyPresetSplits('default');
    } else {
        if (section1Title) section1Title.innerHTML = `<span>1</span> Creator Selection`;
        if (existingLabel) existingLabel.textContent = `Select Creator Profile`;
        
        // Show Section 2
        document.getElementById('section-management-assignment').style.display = 'block';
        
        // Default is Direct Creator, so disable manager slider
        document.getElementById('recruit-split-manager').disabled = true;
        applyPresetSplits('default');
    }
    
    // Update dynamic preset pill labels
    updatePresetButtonLabel();
    
    // Handle specific roles
    if (state.activeRole === 'manager') {
        document.getElementById('section-management-assignment').style.display = 'none';
        
        const agencySplit = state.users.manager.split_agency || 10;
        const managerSplit = state.users.manager.split_manager || 20;
        const creatorSplit = state.users.manager.split_creator || 70;
        
        document.getElementById('recruit-split-agency').value = agencySplit;
        document.getElementById('recruit-split-agency').disabled = true;
        document.getElementById('recruit-split-manager').value = managerSplit;
        document.getElementById('recruit-split-creator').value = creatorSplit;
        document.getElementById('recruit-split-manager').disabled = false;
    }
    
    // Trigger populate searchable lists
    updateRecruitTargetOptions();
    
    // Calculate and trigger live preview update
    calculateSplits();
    updateLivePreviewSummary();
    
    openModal('recruit-modal');
};

window.updatePresetButtonLabel = function() {
    const isManagerRecruit = (recruitModalState.type === 'manager');
    const assignTypeRadio = document.querySelector('input[name="assign-mgr-type"]:checked');
    const assignType = assignTypeRadio ? assignTypeRadio.value : 'direct';
    const defaultPresetSpan = document.querySelector('.preset-pill[data-preset="default"] span');
    if (!defaultPresetSpan) return;
    
    if (isManagerRecruit) {
        defaultPresetSpan.textContent = '15 / 0 / 85';
    } else if (state.activeRole === 'manager') {
        defaultPresetSpan.textContent = '0 / 20 / 80';
    } else if (assignType === 'direct') {
        defaultPresetSpan.textContent = '10 / 0 / 90';
    } else {
        defaultPresetSpan.textContent = '10 / 20 / 70';
    }
};

function updateLivePreviewSummary() {
    const previewCard = document.getElementById('proposal-preview-card');
    if (!previewCard) return;
    
    const isManagerRecruit = (recruitModalState.type === 'manager');
    let targetName = '';
    let targetAvatar = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>';
    let hasSelected = false;
    
    const targetId = document.getElementById('recruit-target-select').value;
    if (targetId) {
        hasSelected = true;
        // Read name from the search input (already set when user clicks a dropdown item)
        const searchInput = document.getElementById('creator-search-input');
        if (searchInput && searchInput.value) {
            targetName = searchInput.value;
        }
        // Try to get avatar from the selected list item
        const selectedItem = document.querySelector('#creator-dropdown-list .dropdown-list-item.selected');
        if (selectedItem) {
            const avatarEl = selectedItem.querySelector('.item-avatar');
            if (avatarEl) targetAvatar = avatarEl.src;
        }
    }
    
    if (!hasSelected) {
        previewCard.innerHTML = `<div style="grid-column: span 2; text-align: center; color: var(--text-secondary); padding: 8px 0; font-size: 0.8rem; font-style: italic;"><i class="fa-solid fa-circle-info"></i> Select a candidate to preview proposal.</div>`;
        return;
    }
    
    let managerName = 'None (Direct Creator)';
    if (!isManagerRecruit) {
        if (state.activeRole === 'manager') {
            managerName = state.users.manager.name;
        } else {
            const assignTypeRadio = document.querySelector('input[name="assign-mgr-type"]:checked');
            const assignType = assignTypeRadio ? assignTypeRadio.value : 'direct';
            if (assignType === 'assign') {
                // Read manager name from the manager search input
                const mgrSearchInput = document.getElementById('manager-search-input');
                const mgrId = document.getElementById('recruit-manager-assign-select').value;
                if (mgrId && mgrId !== 'none' && mgrSearchInput && mgrSearchInput.value) {
                    managerName = mgrSearchInput.value;
                } else {
                    managerName = 'Select a Manager';
                }
            }
        }
    }
    
    const aVal = parseInt(document.getElementById('recruit-split-agency').value);
    const mVal = isManagerRecruit ? 0 : parseInt(document.getElementById('recruit-split-manager').value);
    const cVal = isManagerRecruit ? (100 - aVal) : parseInt(document.getElementById('recruit-split-creator').value);
    
    if (isManagerRecruit) {
        previewCard.innerHTML = `
            <div class="preview-block">
                <span class="preview-block-label">Manager Candidate</span>
                <span class="preview-block-val" style="font-size: 0.8rem;">
                    <img class="preview-avatar" src="${targetAvatar}" alt="Avatar" style="width: 18px; height: 18px;">
                    ${targetName}
                </span>
            </div>
            <div class="preview-block">
                <span class="preview-block-label">Assigned Agency</span>
                <span class="preview-block-val" style="font-size: 0.8rem;">${state.users.agency.name || state.users[state.activeRole].name || 'Your Agency'}</span>
            </div>
            <div class="preview-block" style="grid-column: span 2; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 8px;">
                <div class="preview-splits-list" style="gap: 4px;">
                    <div class="preview-split-item" style="font-size: 0.75rem;">Agency Share: <strong>${aVal}%</strong></div>
                    <div class="preview-split-item" style="font-size: 0.75rem;">Manager Share: <strong>${100 - aVal}%</strong></div>
                    <div class="preview-split-item" style="font-size: 0.75rem; margin-top: 2px;">Status: <strong style="color: var(--warning);">Pending Approval</strong></div>
                </div>
            </div>
        `;
    } else {
        previewCard.innerHTML = `
            <div class="preview-block">
                <span class="preview-block-label">Creator Name</span>
                <span class="preview-block-val" style="font-size: 0.8rem;">
                    <img class="preview-avatar" src="${targetAvatar}" alt="Avatar" style="width: 18px; height: 18px;">
                    ${targetName}
                </span>
            </div>
            <div class="preview-block">
                <span class="preview-block-label">Assigned Manager</span>
                <span class="preview-block-val" style="font-size: 0.8rem;">${managerName}</span>
            </div>
            <div class="preview-block" style="grid-column: span 2; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 8px;">
                <div class="preview-splits-list" style="gap: 4px;">
                    <div class="preview-split-item" style="font-size: 0.75rem;">Agency Share: <strong>${aVal}%</strong></div>
                    <div class="preview-split-item" style="font-size: 0.75rem;">Manager Share: <strong>${mVal}%</strong></div>
                    <div class="preview-split-item" style="font-size: 0.75rem;">Creator Share: <strong>${cVal}%</strong></div>
                    <div class="preview-split-item" style="font-size: 0.75rem; margin-top: 2px;">Status: <strong style="color: var(--warning);">Pending Approval</strong></div>
                </div>
            </div>
        `;
    }
}

function submitRecruitmentProposal() {
    const isManagerRecruit = (recruitModalState.type === 'manager');
    const targetId = document.getElementById('recruit-target-select').value;
    if (!targetId) {
        alert('Please search and select a candidate from the dropdown list.');
        return;
    }
    
    const aVal = parseInt(document.getElementById('recruit-split-agency').value);
    const mVal = isManagerRecruit ? 0 : parseInt(document.getElementById('recruit-split-manager').value);
    const cVal = isManagerRecruit ? (100 - aVal) : parseInt(document.getElementById('recruit-split-creator').value);
    
    let assignedManagerId = null;
    
    if (!isManagerRecruit) {
        if (state.activeRole === 'manager') {
            assignedManagerId = state.users.manager.id;
        } else {
            const assignTypeRadio = document.querySelector('input[name="assign-mgr-type"]:checked');
            const assignType = assignTypeRadio ? assignTypeRadio.value : 'direct';
            if (assignType === 'assign') {
                const mgrId = document.getElementById('recruit-manager-assign-select').value;
                if (mgrId && mgrId !== 'none') {
                    assignedManagerId = mgrId;
                }
            }
        }
    }
    
    const token = localStorage.getItem('pgx_token');
    if (!token) { alert('You must be logged in.'); return; }
    
    const submitBtn = document.getElementById('recruit-submit-btn');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = 'Sending...'; }
    
    fetch(API_BASE_URL + '/api/requests/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
            receiverId: targetId,
            split_agency: aVal,
            split_manager: mVal,
            split_creator: cVal,
            type: isManagerRecruit ? 'recruit' : 'recruit',
            assignedManagerId: assignedManagerId || null,
            notes: isManagerRecruit ? 'Manager Recruitment Proposal' : 'Creator Recruitment Proposal'
        })
    }).then(async (res) => {
        const data = await res.json();
        if (res.ok) {
            alert(`Proposal sent successfully! It will appear in the recipient's dashboard notifications.`);
            closeModal('recruit-modal');
            updateNotificationBadge();
            switchRole(state.activeRole, state.currentScreen);
        } else {
            alert('Error sending proposal: ' + data.message);
        }
    }).catch((err) => {
        console.error('Error sending proposal:', err);
        alert('Could not connect to backend server.');
    }).finally(() => {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerText = 'Send Partnership Proposal'; }
    });
}

async function updateRecruitTargetOptions() {
    const isManagerRecruit = (recruitModalState.type === 'manager');
    const creatorListPanel = document.getElementById('creator-dropdown-list');
    const managerListPanel = document.getElementById('manager-dropdown-list');
    
    // Clear list panels
    if (creatorListPanel) creatorListPanel.innerHTML = '';
    if (managerListPanel) managerListPanel.innerHTML = '';
    
    const token = localStorage.getItem('pgx_token');
    
    if (isManagerRecruit) {
        // Populate manager options for selection
        let managers = [];
        try {
            const res = await fetch(API_BASE_URL + '/api/users/managers?filter=unaffiliated', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                managers = data.managers;
            }
        } catch(e) { console.error(e); }
        
        if (managers.length === 0) {
            if (creatorListPanel) creatorListPanel.innerHTML = `<div class="dropdown-list-item" style="color: var(--text-secondary); cursor: default;">No managers available for recruitment</div>`;
        } else {
            managers.forEach(m => {
                const item = document.createElement('div');
                item.className = 'dropdown-list-item';
                item.dataset.id = m.id;
                item.innerHTML = `
                    <img class="item-avatar" src="${m.avatar}" alt="Avatar">
                    <div class="item-info">
                        <span class="item-name">${m.name}</span>
                        <span class="item-meta">Independent Recruiter</span>
                    </div>
                `;
                item.onclick = () => {
                    document.getElementById('recruit-target-select').value = m.id;
                    document.getElementById('creator-search-input').value = m.name;
                    creatorListPanel.classList.remove('active');
                    
                    document.querySelectorAll('#creator-dropdown-list .dropdown-list-item').forEach(el => el.classList.remove('selected'));
                    item.classList.add('selected');
                    updateLivePreviewSummary();
                };
                if (creatorListPanel) creatorListPanel.appendChild(item);
            });
        }
    } else {
        // Populate creator options
        let creators = [];
        try {
            const res = await fetch(API_BASE_URL + '/api/users/creators/unaffiliated', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                creators = data.creators;
            }
        } catch(e) { console.error(e); }
        
        if (creators.length === 0) {
            if (creatorListPanel) creatorListPanel.innerHTML = `<div class="dropdown-list-item" style="color: var(--text-secondary); cursor: default;">No creators available for recruitment</div>`;
        } else {
            creators.forEach(c => {
                const item = document.createElement('div');
                item.className = 'dropdown-list-item';
                item.dataset.id = c.id;
                item.innerHTML = `
                    <img class="item-avatar" src="${c.avatar}" alt="Avatar">
                    <div class="item-info">
                        <span class="item-name">${c.name}</span>
                        <span class="item-meta">@${c.name.toLowerCase().replace(' ', '')} • ${(c.roomTitle || 'Live Stream').substring(0,25)}...</span>
                    </div>
                    <span class="item-platform-badge">PlayGroundX</span>
                `;
                item.onclick = () => {
                    document.getElementById('recruit-target-select').value = c.id;
                    document.getElementById('creator-search-input').value = c.name;
                    creatorListPanel.classList.remove('active');
                    
                    document.querySelectorAll('#creator-dropdown-list .dropdown-list-item').forEach(el => el.classList.remove('selected'));
                    item.classList.add('selected');
                    updateLivePreviewSummary();
                };
                if (creatorListPanel) creatorListPanel.appendChild(item);
            });
        }
        
        // Populate manager assignment choices
        let agencyManagers = [];
        try {
            const res = await fetch(API_BASE_URL + '/api/users/managers?filter=agency', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                agencyManagers = data.managers;
            }
        } catch(e) { console.error(e); }
        
        // Include self if the current role is manager (in reality manager gets their own ID)
        // But for agency, it's the list of managers
        
        agencyManagers.forEach(m => {
            const item = document.createElement('div');
            item.className = 'dropdown-list-item';
            item.dataset.id = m.id;
            item.innerHTML = `
                <img class="item-avatar" src="${m.avatar}" alt="Avatar">
                <div class="item-info">
                    <span class="item-name">${m.name}</span>
                    <span class="item-meta">${m.subtitle || 'Recruiting Agent'}</span>
                </div>
            `;
            item.onclick = () => {
                document.getElementById('recruit-manager-assign-select').value = m.id;
                document.getElementById('manager-search-input').value = m.name;
                managerListPanel.classList.remove('active');
                
                document.querySelectorAll('#manager-dropdown-list .dropdown-list-item').forEach(el => el.classList.remove('selected'));
                item.classList.add('selected');
                
                // When manager is assigned, enable manager commission slider if custom, or apply preset
                const sliderManager = document.getElementById('recruit-split-manager');
                if (sliderManager) {
                    sliderManager.disabled = false;
                    const activePreset = document.querySelector('.preset-pill.active').dataset.preset;
                    if (activePreset !== 'custom') {
                        applyPresetSplits(activePreset);
                    }
                }
                
                updateLivePreviewSummary();
            };
            if (managerListPanel) managerListPanel.appendChild(item);
        });
    }
}

function setupModalsAndForms() {
    
    // 2. Searchable Dropdown lists focus and filtering triggers
    const creatorSearch = document.getElementById('creator-search-input');
    const creatorPanel = document.getElementById('creator-dropdown-list');
    if (creatorSearch && creatorPanel) {
        creatorSearch.addEventListener('focus', () => {
            creatorPanel.classList.add('active');
        });
        creatorSearch.addEventListener('input', () => {
            const query = creatorSearch.value.trim().toLowerCase();
            const items = creatorPanel.querySelectorAll('.dropdown-list-item');
            items.forEach(item => {
                const name = item.querySelector('.item-name') ? item.querySelector('.item-name').textContent.toLowerCase() : '';
                const meta = item.querySelector('.item-meta') ? item.querySelector('.item-meta').textContent.toLowerCase() : '';
                if (name.includes(query) || meta.includes(query)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }
    
    const managerSearch = document.getElementById('manager-search-input');
    const managerPanel = document.getElementById('manager-dropdown-list');
    if (managerSearch && managerPanel) {
        managerSearch.addEventListener('focus', () => {
            managerPanel.classList.add('active');
        });
        managerSearch.addEventListener('input', () => {
            const query = managerSearch.value.trim().toLowerCase();
            const items = managerPanel.querySelectorAll('.dropdown-list-item');
            items.forEach(item => {
                const name = item.querySelector('.item-name') ? item.querySelector('.item-name').textContent.toLowerCase() : '';
                if (name.includes(query)) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }
    
    // Click outside closes dropdown lists
    document.addEventListener('click', (e) => {
        if (creatorSearch && creatorPanel && !creatorSearch.contains(e.target) && !creatorPanel.contains(e.target)) {
            creatorPanel.classList.remove('active');
        }
        if (managerSearch && managerPanel && !managerSearch.contains(e.target) && !managerPanel.contains(e.target)) {
            managerPanel.classList.remove('active');
        }
    });
    
    // 3. Section 2: Management Assignment toggles
    const assignDirectLabel = document.getElementById('assign-direct-label');
    const assignManagerLabel = document.getElementById('assign-manager-label');
    
    if (assignDirectLabel && assignManagerLabel) {
        assignDirectLabel.addEventListener('click', () => {
            assignDirectLabel.classList.add('active');
            assignManagerLabel.classList.remove('active');
            document.querySelector('input[name="assign-mgr-type"][value="direct"]').checked = true;
            document.getElementById('group-assign-manager').style.display = 'none';
            document.getElementById('recruit-manager-assign-select').value = 'none';
            document.getElementById('manager-search-input').value = '';
            document.getElementById('assign-helper-text').textContent = `Creator will work directly under ${state.users.agency.name || state.users[state.activeRole].name || 'your agency'}.`;
            
            // Force manager split to 0% and adjust creator share
            const sliderManager = document.getElementById('recruit-split-manager');
            if (sliderManager) {
                sliderManager.value = 0;
                sliderManager.disabled = true;
            }
            
            const activePreset = document.querySelector('.preset-pill.active').dataset.preset;
            if (activePreset !== 'custom') {
                applyPresetSplits(activePreset);
            } else {
                balanceSliders('manager');
            }
            updatePresetButtonLabel();
            updateLivePreviewSummary();
        });
        
        assignManagerLabel.addEventListener('click', () => {
            assignManagerLabel.classList.add('active');
            assignDirectLabel.classList.remove('active');
            document.querySelector('input[name="assign-mgr-type"][value="assign"]').checked = true;
            document.getElementById('group-assign-manager').style.display = 'block';
            document.getElementById('assign-helper-text').textContent = 'Assign a recruiter manager to represent this creator.';
            
            const sliderManager = document.getElementById('recruit-split-manager');
            if (sliderManager) {
                sliderManager.disabled = false;
            }
            
            const activePreset = document.querySelector('.preset-pill.active').dataset.preset;
            if (activePreset !== 'custom') {
                applyPresetSplits(activePreset);
            } else {
                sliderManager.value = 20;
                balanceSliders('manager');
            }
            updatePresetButtonLabel();
            updateLivePreviewSummary();
        });
    }
    
    // 4. Presets Buttons triggers
    document.querySelectorAll('.preset-pill').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.preset-pill').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const preset = btn.dataset.preset;
            const customContainer = document.getElementById('custom-sliders-container');
            
            if (preset === 'custom') {
                customContainer.style.display = 'block';
            } else {
                customContainer.style.display = 'none';
                applyPresetSplits(preset);
            }
            updateLivePreviewSummary();
        });
    });
    
    // Sliders input events
    const sliderAgency = document.getElementById('recruit-split-agency');
    const sliderManager = document.getElementById('recruit-split-manager');
    const sliderCreator = document.getElementById('recruit-split-creator');
    
    if (sliderAgency) sliderAgency.addEventListener('input', () => { balanceSliders('agency'); updateLivePreviewSummary(); });
    if (sliderManager) sliderManager.addEventListener('input', () => { balanceSliders('manager'); updateLivePreviewSummary(); });
    if (sliderCreator) sliderCreator.addEventListener('input', () => { balanceSliders('creator'); updateLivePreviewSummary(); });
    
    // Instant approval checkbox changes summary live
    const instantApproveBox = document.getElementById('recruit-instant-approve');
    if (instantApproveBox) {
        instantApproveBox.addEventListener('change', updateLivePreviewSummary);
    }
    
    // Submit recruitment form
    const recruitForm = document.getElementById('recruit-form');
    if (recruitForm) {
        recruitForm.addEventListener('submit', (e) => {
            e.preventDefault();
            submitRecruitmentProposal();
        });
    }

    // Submit invite manager form
    const inviteMgrForm = document.getElementById('invite-manager-form');
    if (inviteMgrForm) {
        inviteMgrForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = inviteMgrForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'Sending...';
            
            const nameVal = document.getElementById('invite-mgr-name').value.trim();
            const emailVal = document.getElementById('invite-mgr-email').value.trim().toLowerCase();
            const usernameVal = document.getElementById('invite-mgr-username').value.trim();
            const commVal = parseInt(document.getElementById('invite-mgr-commission').value);
            const notesVal = document.getElementById('invite-mgr-notes').value.trim();
            
            try {
                const token = localStorage.getItem('pgx_token');
                const res = await fetch(API_BASE_URL + '/api/requests/invite-manager', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` 
                    },
                    body: JSON.stringify({ 
                        name: nameVal, 
                        email: emailVal, 
                        username: usernameVal, 
                        commission: commVal, 
                        notes: notesVal 
                    })
                });
                
                const data = await res.json();
                if (res.ok) {
                    alert(`Invitation sent successfully to ${nameVal}! They will appear as 'Invitation Pending' until accepted.`);
                    closeModal('invite-manager-modal');
                    // Force refresh of the managers screen by calling switchRole to same role/screen
                    switchRole(state.activeRole, state.currentScreen);
                } else {
                    alert('Error: ' + data.message);
                }
            } catch (err) {
                console.error(err);
                alert('Could not connect to backend server.');
            } finally {
                submitBtn.innerText = originalText;
            }
        });
    }


}

function applyPresetSplits(preset) {
    const isManagerRecruit = (recruitModalState.type === 'manager');
    const assignTypeRadio = document.querySelector('input[name="assign-mgr-type"]:checked');
    const assignType = assignTypeRadio ? assignTypeRadio.value : 'direct';
    const isBypassManager = !isManagerRecruit && (assignType === 'direct');
    
    const sliderAgency = document.getElementById('recruit-split-agency');
    const sliderManager = document.getElementById('recruit-split-manager');
    const sliderCreator = document.getElementById('recruit-split-creator');
    
    if (isManagerRecruit) {
        sliderManager.value = 0;
        if (preset === 'default') {
            sliderAgency.value = 15;
            sliderCreator.value = 85;
        }
    } else if (state.activeRole === 'manager') {
        sliderAgency.value = 0;
        if (preset === 'default') {
            sliderManager.value = 20;
            sliderCreator.value = 80;
        }
    } else {
        if (isBypassManager) {
            sliderManager.value = 0;
            if (preset === 'default') {
                sliderAgency.value = 10;
                sliderCreator.value = 90;
            }
        } else {
            if (preset === 'default') {
                sliderAgency.value = 10;
                sliderManager.value = 20;
                sliderCreator.value = 70;
            }
        }
    }
    
    calculateSplits();
}

function balanceSliders(lastModified) {
    const sliderAgency = document.getElementById('recruit-split-agency');
    const sliderManager = document.getElementById('recruit-split-manager');
    const sliderCreator = document.getElementById('recruit-split-creator');
    
    let aVal = parseInt(sliderAgency.value);
    let mVal = parseInt(sliderManager.value);
    let cVal = parseInt(sliderCreator.value);
    
    if (state.activeRole === 'manager') {
        aVal = 0;
        sliderAgency.value = 0;
        if (lastModified === 'manager') {
            cVal = 100 - mVal;
            sliderCreator.value = cVal;
        } else if (lastModified === 'creator') {
            mVal = 100 - cVal;
            sliderManager.value = mVal;
        }
        calculateSplits();
        return;
    }
    
    const isManagerRecruit = (recruitModalState.type === 'manager');
    const assignTypeRadio = document.querySelector('input[name="assign-mgr-type"]:checked');
    const assignType = assignTypeRadio ? assignTypeRadio.value : 'direct';
    const isBypassManager = isManagerRecruit || (assignType === 'direct');
    
    if (isBypassManager) {
        mVal = 0;
        sliderManager.value = 0;
    }
    
    if (lastModified === 'agency') {
        cVal = 100 - aVal - mVal;
        if (cVal < 0) {
            cVal = 0;
            if (isBypassManager) {
                aVal = 100;
                sliderAgency.value = 100;
            } else {
                mVal = 100 - aVal;
                sliderManager.value = mVal;
            }
        }
        sliderCreator.value = cVal;
    } else if (lastModified === 'manager') {
        if (isBypassManager) {
            mVal = 0;
            sliderManager.value = 0;
        } else {
            cVal = 100 - aVal - mVal;
            if (cVal < 0) {
                cVal = 0;
                aVal = 100 - mVal;
                sliderAgency.value = aVal;
            }
            sliderCreator.value = cVal;
        }
    } else if (lastModified === 'creator') {
        if (isBypassManager) {
            aVal = 100 - cVal;
            if (aVal < 0) {
                aVal = 0;
                sliderCreator.value = 100;
            }
            sliderAgency.value = aVal;
        } else {
            aVal = 100 - mVal - cVal;
            if (aVal < 0) {
                aVal = 0;
                mVal = 100 - cVal;
                sliderManager.value = mVal;
            }
            sliderAgency.value = aVal;
        }
    }
    
    calculateSplits();
}

function calculateSplits() {
    const aVal = parseInt(document.getElementById('recruit-split-agency').value);
    const mVal = parseInt(document.getElementById('recruit-split-manager').value);
    const cVal = parseInt(document.getElementById('recruit-split-creator').value);
    
    const sum = aVal + mVal + cVal;
    
    // Update labels text
    document.getElementById('agency-split-val').textContent = `${aVal}%`;
    document.getElementById('manager-split-val').textContent = `${mVal}%`;
    document.getElementById('creator-split-val').textContent = `${cVal}%`;
    
    // Update visualizer bars
    const barA = document.getElementById('bar-agency');
    const barM = document.getElementById('bar-manager');
    const barC = document.getElementById('bar-creator');
    
    barA.style.width = `${aVal}%`;
    barA.textContent = aVal >= 15 ? `Agency ${aVal}%` : (aVal >= 6 ? `A: ${aVal}%` : '');
    
    barM.style.width = `${mVal}%`;
    barM.textContent = mVal >= 15 ? `Manager ${mVal}%` : (mVal >= 6 ? `M: ${mVal}%` : '');
    
    barC.style.width = `${cVal}%`;
    barC.textContent = cVal >= 15 ? `Creator ${cVal}%` : (cVal >= 6 ? `C: ${cVal}%` : '');
    
    // Check validation message
    const msg = document.getElementById('split-validation-msg');
    const submitBtn = document.getElementById('recruit-submit-btn');
    
    if (sum === 100) {
        msg.className = 'validation-summary';
        msg.innerHTML = `<i class="fa-solid fa-circle-check"></i> Total: 100% (Valid Split Structure)`;
        submitBtn.disabled = false;
    } else {
        msg.className = 'validation-summary error';
        msg.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Total: ${sum}% (Must equal exactly 100%)`;
        submitBtn.disabled = true;
    }
}

async function submitRecruitmentProposal() {
    const selectTypeRadio = document.querySelector('input[name="creator-select-type"]:checked');
    const selectType = selectTypeRadio ? selectTypeRadio.value : 'existing';
    const isManagerRecruit = (recruitModalState.type === 'manager');
    
    let targetId = '';
    let targetName = '';
    let email = '';
    
    // UI Validation and Field extraction
    if (selectType === 'new') {
        const fullname = document.getElementById('new-creator-fullname').value.trim();
        const username = document.getElementById('new-creator-username').value.trim();
        email = document.getElementById('new-creator-email').value.trim();
        
        if (!fullname) {
            alert('Please enter the full name of the new candidate.');
            return;
        }
        targetName = fullname;
        targetId = 'new';
    } else {
        targetId = document.getElementById('recruit-target-select').value;
        if (!targetId) {
            alert('Please search and select a candidate from the dropdown list.');
            return;
        }
    }
    
    const aVal = parseInt(document.getElementById('recruit-split-agency').value);
    const mVal = isManagerRecruit ? 0 : parseInt(document.getElementById('recruit-split-manager').value);
    const cVal = isManagerRecruit ? (100 - aVal) : parseInt(document.getElementById('recruit-split-creator').value);
    
    let assignedManagerId = null;
    if (!isManagerRecruit) {
        if (state.activeRole === 'manager') {
            assignedManagerId = state.users.manager.id;
        } else {
            const assignTypeRadio = document.querySelector('input[name="assign-mgr-type"]:checked');
            const assignType = assignTypeRadio ? assignTypeRadio.value : 'direct';
            if (assignType === 'assign') {
                const mgrId = document.getElementById('recruit-manager-assign-select').value;
                if (mgrId && mgrId !== 'none') {
                    assignedManagerId = mgrId;
                }
            }
        }
    }
    
    const instantApproveBox = document.getElementById('recruit-instant-approve');
    const isInstantApprove = instantApproveBox ? instantApproveBox.checked : false;
    
    try {
        const token = localStorage.getItem('pgx_token');
        
        // If it's a NEW user being recruited, we use our invite API (we'll assume the manager invite API logic can handle creators or we just use it for the mockup)
        // For simplicity in this mockup API, if targetId === 'new', we will call the invite API, otherwise the send API
        let endpoint = API_BASE_URL + '/api/requests/send';
        let payload = {
            receiverId: targetId,
            split_agency: aVal,
            split_manager: mVal,
            split_creator: cVal,
            type: 'recruit',
            assignedManagerId: assignedManagerId,
            notes: 'Recruitment Proposal'
        };
        
        if (targetId === 'new') {
            // we will simulate calling invite API or we could just alert that 'new' is not fully supported in the current backend DB structure for creators without an endpoint, 
            // but we will use the invite-manager endpoint for managers, and a similar one for creators if it existed. 
            // We'll just alert for now since we didn't build a new creator endpoint yet.
            if (!isManagerRecruit) {
                alert('For this demo, please select an existing Creator from the dropdown to recruit them via API.');
                return;
            }
            // For managers, we already built invite-manager
            endpoint = API_BASE_URL + '/api/requests/invite-manager';
            payload = {
                name: targetName,
                email: email || (targetName.replace(/\s+/g, '') + '@test.com'),
                username: targetName,
                commission: mVal,
                notes: 'Recruitment'
            };
        }
        
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(payload)
        });
        
        const data = await res.json();
        
        if (res.ok) {
            alert(isInstantApprove ? `Success! Added directly to your roster.` : `Agreement request sent successfully!`);
            closeModal('recruit-modal');
            switchRole(state.activeRole, state.currentScreen); // Refresh data
        } else {
            alert('Error: ' + data.message);
        }
    } catch (err) {
        console.error(err);
        alert('Could not connect to backend server.');
    }
}

// --- Creator Transfer Modal & Sliders Logic ---
window.openTransferModal = async function(creatorId) {
    const token = localStorage.getItem('pgx_token');
    if (!token) return;
    
    // Try finding creator from all known lists
    const allCreators = [
        ...(state.users.apiLiveCreatorsList || []),
        ...(state.users.agency.apiDirectCreators || []),
        ...(state.users.manager.myCreators || []),
        state.users.creator
    ].filter(Boolean);
    
    let creator = allCreators.find(c => c.id === creatorId);
    
    // If not found locally, fetch from DB
    if (!creator) {
        try {
            const res = await fetch(API_BASE_URL + '/api/dashboard/live', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                creator = (data.creators || []).find(c => c.id === creatorId);
            }
        } catch(e) { console.error(e); }
    }
    
    if (!creator) { alert('Creator not found.'); return; }
    
    document.getElementById('transfer-creator-id').value = creator.id;
    document.getElementById('transfer-creator-name').value = creator.name;
    
    // Find current manager name from state
    let curManagerName = 'None (Direct Creator)';
    if (creator.managerId) {
        const mgr = state.users.agency.apiManagers?.find(m => m.id === creator.managerId);
        if (mgr) curManagerName = mgr.name;
    }
    document.getElementById('transfer-current-mgr').value = curManagerName;
    
    // Fetch real affiliated managers from DB
    const select = document.getElementById('transfer-target-mgr-select');
    let html = `<option value="none">None (Bypass Manager - Set as Direct Creator)</option>`;
    
    try {
        const res = await fetch(API_BASE_URL + '/api/users/managers?filter=agency', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            (data.managers || []).forEach(m => {
                if (m.id !== creator.managerId) {
                    html += `<option value="${m.id}">${m.name} (Assigned Recruiter)</option>`;
                }
            });
        }
    } catch(e) { console.error(e); }
    
    select.innerHTML = html;
    
    // Load creator's current splits into sliders
    const curSplits = creator.splits || { agency: 10, manager: 0, creator: 90 };
    document.getElementById('transfer-split-agency').value = curSplits.agency;
    document.getElementById('transfer-split-manager').value = curSplits.manager || 0;
    document.getElementById('transfer-split-creator').value = curSplits.creator;
    
    // Setup slider listeners
    setupTransferSliderListeners();
    calculateTransferSplits();
    
    openModal('transfer-modal');
};

function setupTransferSliderListeners() {
    const sliderAgency = document.getElementById('transfer-split-agency');
    const sliderManager = document.getElementById('transfer-split-manager');
    const sliderCreator = document.getElementById('transfer-split-creator');
    
    sliderAgency.oninput = () => balanceTransferSliders('agency');
    sliderManager.oninput = () => balanceTransferSliders('manager');
    sliderCreator.oninput = () => balanceTransferSliders('creator');
    
    const targetSelect = document.getElementById('transfer-target-mgr-select');
    targetSelect.onchange = () => {
        if (targetSelect.value === 'none') {
            sliderManager.value = 0;
            sliderManager.disabled = true;
            sliderAgency.value = 10;
            sliderCreator.value = 90;
        } else {
            sliderManager.disabled = false;
            sliderManager.value = 20;
            sliderAgency.value = 10;
            sliderCreator.value = 70;
        }
        calculateTransferSplits();
    };
    
    const form = document.getElementById('transfer-form');
    form.onsubmit = (e) => {
        e.preventDefault();
        submitTransferProposal();
    };
}

function balanceTransferSliders(lastModified) {
    const sliderAgency = document.getElementById('transfer-split-agency');
    const sliderManager = document.getElementById('transfer-split-manager');
    const sliderCreator = document.getElementById('transfer-split-creator');
    
    let aVal = parseInt(sliderAgency.value);
    let mVal = parseInt(sliderManager.value);
    let cVal = parseInt(sliderCreator.value);
    
    const targetSelect = document.getElementById('transfer-target-mgr-select');
    if (targetSelect && targetSelect.value === 'none') {
        mVal = 0;
        sliderManager.value = 0;
    }
    
    if (lastModified === 'agency') {
        cVal = 100 - aVal - mVal;
        if (cVal < 0) {
            cVal = 0;
            mVal = 100 - aVal;
            sliderManager.value = mVal;
        }
        sliderCreator.value = cVal;
    } else if (lastModified === 'manager') {
        cVal = 100 - aVal - mVal;
        if (cVal < 0) {
            cVal = 0;
            aVal = 100 - mVal;
            sliderAgency.value = aVal;
        }
        sliderCreator.value = cVal;
    } else if (lastModified === 'creator') {
        aVal = 100 - mVal - cVal;
        if (aVal < 0) {
            aVal = 0;
            mVal = 100 - cVal;
            sliderManager.value = mVal;
        }
        sliderAgency.value = aVal;
    }
    
    calculateTransferSplits();
}

function calculateTransferSplits() {
    const aVal = parseInt(document.getElementById('transfer-split-agency').value);
    const mVal = parseInt(document.getElementById('transfer-split-manager').value);
    const cVal = parseInt(document.getElementById('transfer-split-creator').value);
    
    const sum = aVal + mVal + cVal;
    
    document.getElementById('transfer-split-val-agency').textContent = `${aVal}%`;
    document.getElementById('transfer-split-val-manager').textContent = `${mVal}%`;
    document.getElementById('transfer-split-val-creator').textContent = `${cVal}%`;
    
    const barA = document.getElementById('transfer-bar-agency');
    const barM = document.getElementById('transfer-bar-manager');
    const barC = document.getElementById('transfer-bar-creator');
    
    barA.style.width = `${aVal}%`;
    barA.textContent = aVal >= 18 ? `Agency ${aVal}%` : (aVal >= 8 ? `${aVal}%` : '');
    
    barM.style.width = `${mVal}%`;
    barM.textContent = mVal >= 18 ? `Manager ${mVal}%` : (mVal >= 8 ? `${mVal}%` : '');
    
    barC.style.width = `${cVal}%`;
    barC.textContent = cVal >= 18 ? `Creator ${cVal}%` : (cVal >= 8 ? `${cVal}%` : '');
    
    const msg = document.getElementById('transfer-split-validation-msg');
    const submitBtn = document.getElementById('transfer-submit-btn');
    
    if (sum === 100) {
        msg.className = 'validation-summary';
        msg.innerHTML = `<i class="fa-solid fa-circle-check"></i> Total: 100% (Valid Split Structure)`;
        submitBtn.disabled = false;
    } else {
        msg.className = 'validation-summary error';
        msg.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Total: ${sum}% (Must equal exactly 100%)`;
        submitBtn.disabled = true;
    }
}

async function submitTransferProposal() {
    const creatorId = document.getElementById('transfer-creator-id').value;
    const targetManagerId = document.getElementById('transfer-target-mgr-select').value;
    
    // We only need the creatorName for the alert
    const creatorName = document.getElementById('transfer-creator-name').value;
    
    if (!creatorId) return;
    
    const aVal = parseInt(document.getElementById('transfer-split-agency').value);
    const mVal = parseInt(document.getElementById('transfer-split-manager').value);
    const cVal = parseInt(document.getElementById('transfer-split-creator').value);
    
    const instantApproveBox = document.getElementById('recruit-instant-approve');
    const isInstantApprove = instantApproveBox ? instantApproveBox.checked : false;
    
    try {
        const token = localStorage.getItem('pgx_token');
        const res = await fetch(API_BASE_URL + '/api/requests/send', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ 
                receiverId: creatorId,
                split_agency: aVal,
                split_manager: mVal,
                split_creator: cVal,
                type: 'transfer',
                assignedManagerId: targetManagerId === 'none' ? null : targetManagerId,
                notes: 'Transfer Proposal'
            })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            alert(isInstantApprove ? `Success! ${creatorName} has been transferred successfully.` : `Transfer proposal submitted to ${creatorName}!`);
            closeModal('transfer-modal');
            switchRole(state.activeRole, state.currentScreen); // Refresh screen data
        } else {
            alert('Error: ' + data.message);
        }
    } catch (err) {
        console.error(err);
        alert('Could not connect to backend server.');
    }
}

// --- Live Stream Simulator ---
window.joinLiveStream = function(creatorId) {
    const allCreators = [
        ...(state.users.apiLiveCreatorsList || []),
        ...(state.users.agency ? state.users.agency.directCreatorsList || [] : []),
        ...(state.users.manager ? state.users.manager.myCreators || [] : [])
    ];
    const creator = allCreators.find(c => c.id === creatorId);
    
    if (!creator) return;
    
    // Configure simulator content
    document.getElementById('sim-creator-name').textContent = creator.name;
    document.getElementById('sim-room-title').textContent = creator.roomTitle;
    document.getElementById('sim-viewer-count').textContent = creator.viewers;
    document.getElementById('sim-stream-thumb').src = creator.thumbnail;
    
    // Setup contract split details
    const nodeAgency = document.getElementById('sim-node-agency');
    const nodeManager = document.getElementById('sim-node-manager');
    
    const pctAgency = document.getElementById('sim-pct-agency');
    const pctManager = document.getElementById('sim-pct-manager');
    const pctCreator = document.getElementById('sim-pct-creator');
    
    if (creator.splits) {
        pctAgency.textContent = `${creator.splits.agency}%`;
        pctManager.textContent = `${creator.splits.manager}%`;
        pctCreator.textContent = `${creator.splits.creator}%`;
        
        // Hide connection elements visually if split is zero
        nodeAgency.style.display = creator.splits.agency > 0 ? 'flex' : 'none';
        nodeManager.style.display = creator.splits.manager > 0 ? 'flex' : 'none';
    } else {
        // No active contract (solo creator gets 100% after platform fees)
        pctAgency.textContent = `0%`;
        pctManager.textContent = `0%`;
        pctCreator.textContent = `100%`;
        nodeAgency.style.display = 'none';
        nodeManager.style.display = 'none';
    }
    
    // Save current active creator on simulator modal dataset
    const simModal = document.getElementById('live-simulator-modal');
    simModal.setAttribute('data-creator-id', creatorId);
    
    // Clear simulator ledger lists
    document.getElementById('sim-ledger-list').innerHTML = `
        <div class="ledger-placeholder">
            <i class="fa-solid fa-receipt"></i>
            <p>Send a tip to start testing the revenue engine splits.</p>
        </div>
    `;
    
    // Setup tipping buttons logic
    const tipBtns = document.querySelectorAll('.btn-tip');
    const customInput = document.getElementById('custom-tip-amount');
    
    tipBtns.forEach(btn => {
        btn.classList.remove('active');
        btn.addEventListener('click', (e) => {
            tipBtns.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            customInput.value = ''; // clear custom
        });
    });
    
    customInput.addEventListener('input', () => {
        tipBtns.forEach(b => b.classList.remove('active'));
    });
    
    openModal('live-simulator-modal');
};

// Handle tip sending
document.getElementById('send-tip-btn').addEventListener('click', async () => {
    const simModal = document.getElementById('live-simulator-modal');
    const creatorId = simModal.getAttribute('data-creator-id');
    
    // Find active creator split ratio structure from live state
    const allCreators = [
        ...(state.users.apiLiveCreatorsList || []),
        ...(state.users.manager.myCreators || []),
    ].filter(Boolean);
    const creator = allCreators.find(c => c.id === creatorId);
    
    if (!creator) { alert('Creator session not found. Please reopen the simulator.'); return; }
    
    // Retrieve tip value
    let tipVal = 0;
    const activeTipBtn = document.querySelector('.btn-tip.active');
    const customInput = document.getElementById('custom-tip-amount');
    
    if (activeTipBtn) {
        tipVal = parseFloat(activeTipBtn.getAttribute('data-val'));
    } else if (customInput.value) {
        tipVal = parseFloat(customInput.value);
    }
    
    if (tipVal <= 0 || isNaN(tipVal)) {
        alert('Please enter a valid tip amount.');
        return;
    }
    
    const sendBtn = document.getElementById('send-tip-btn');
    sendBtn.disabled = true;
    sendBtn.innerText = 'Processing...';
    
    const token = localStorage.getItem('pgx_token');
    
    try {
        const res = await fetch(API_BASE_URL + '/api/transactions/tip', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ creatorId, grossAmount: tipVal, type: 'Simulated Tip' })
        });
        
        const data = await res.json();
        
        if (!res.ok) {
            alert('Tip failed: ' + (data.message || 'Server error'));
            return;
        }
        
        // Use actual server-computed breakdown
        const breakdown = data.breakdown;
        const platformFee = breakdown.platformFee;
        const netAmount = breakdown.net;
        const actualAllocations = {
            agency: breakdown.agencyAmount,
            manager: breakdown.managerAmount,
            creator: breakdown.creatorAmount
        };
        
        // Update local wallet displays
        if (state.users.agency && state.users.agency.wallet !== undefined) {
            state.users.agency.wallet += actualAllocations.agency;
        }
        if (state.users.manager && state.users.manager.wallet !== undefined) {
            state.users.manager.wallet += actualAllocations.manager;
        }
        if (state.users.creator && creator.id === state.users.creator.id) {
            state.users.creator.wallet += actualAllocations.creator;
        }
        creator.wallet = (parseFloat(creator.wallet) || 0) + actualAllocations.creator;
        
        // Update sim modal daily tips display
        const dailyTipsEl = document.getElementById(`daily-tips-${creatorId}`);
        if (dailyTipsEl) dailyTipsEl.textContent = `$${creator.wallet.toFixed(2)}`;
        
        // Create new transaction ledger record for UI
        const txId = data.transactionId || `tx_${Date.now().toString().slice(-4)}`;
        const newTx = {
            id: txId,
            date: new Date().toLocaleTimeString(),
            creatorName: creator.name,
            creatorId: creator.id,
            type: 'Simulated Tip',
            gross: tipVal,
            platformFee: platformFee,
            net: netAmount,
            splits: actualAllocations
        };
        state.ledger.push(newTx);
        
        // Update live simulator activity log
        const simLedgerList = document.getElementById('sim-ledger-list');
        const placeholder = simLedgerList.querySelector('.ledger-placeholder');
        if (placeholder) placeholder.remove();
        
        const ledgerItem = document.createElement('div');
        ledgerItem.className = 'ledger-item';
        ledgerItem.innerHTML = `
            <div class="ledger-item-left">
                <span class="ledger-item-title">Fan Gift Tip (${txId})</span>
                <span class="ledger-item-splits">
                    Platform: -$${platformFee.toFixed(2)} | 
                    A: $${actualAllocations.agency.toFixed(2)} | 
                    M: $${actualAllocations.manager.toFixed(2)}
                </span>
            </div>
            <span class="ledger-item-val">+$${actualAllocations.creator.toFixed(2)}</span>
        `;
        simLedgerList.prepend(ledgerItem);
        
        // Update header wallet
        updateHeaderWalletDisplay();
        
    } catch (e) {
        console.error('Backend fetch error:', e);
        alert('Could not process tip — backend connection error.');
    } finally {
        sendBtn.disabled = false;
        sendBtn.innerText = 'Send Live Tip & Split Revenue';
        if (activeTipBtn) activeTipBtn.classList.remove('active');
        customInput.value = '';
    }
});

// --- View Transaction details ---
window.viewTxDetail = function(txId) {
    const tx = state.ledger.find(t => t.id === txId);
    if (!tx) return;
    
    const netForCalc = tx.net > 0 ? tx.net : 1;
    const pctAgency = Math.round(((tx.splits.agency || 0) / netForCalc) * 100);
    const pctManager = Math.round(((tx.splits.manager || 0) / netForCalc) * 100);
    const pctCreator = Math.round(((tx.splits.creator || 0) / netForCalc) * 100);

    const content = document.getElementById('tx-detail-content');
    content.innerHTML = `
        <div class="tx-detail-list">
            <div class="tx-detail-row">
                <span class="tx-detail-label">Transaction ID:</span>
                <span class="tx-detail-val"><code>#${tx.id}</code></span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Timestamp:</span>
                <span class="tx-detail-val">${tx.date}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Monetization Type:</span>
                <span class="tx-detail-val">${tx.type}</span>
            </div>
            <div class="tx-detail-row bold">
                <span class="tx-detail-label">Gross Amount:</span>
                <span class="tx-detail-val">$${tx.gross.toFixed(2)}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">PlayGroundX Fee (20%):</span>
                <span class="tx-detail-val" style="color: var(--danger);">-$${tx.platformFee.toFixed(2)}</span>
            </div>
            <div class="tx-detail-row bold" style="border-bottom: 2px solid var(--card-border);">
                <span class="tx-detail-label">Remaining Creator Split Pool:</span>
                <span class="tx-detail-val" style="color: var(--success);">$${tx.net.toFixed(2)}</span>
            </div>
        </div>
        
        <div class="tx-detail-split-box">
            <span class="tx-split-title">Revenue Splits Distribution</span>
            
            <div class="tx-split-share agency-share">
                <span>Agency Share <span class="pct">(${pctAgency}%)</span></span>
                <span class="amount">+$${(tx.splits.agency || 0).toFixed(2)}</span>
            </div>
            <div class="tx-split-share manager-share">
                <span>Manager Share <span class="pct">(${pctManager}%)</span></span>
                <span class="amount">+$${(tx.splits.manager || 0).toFixed(2)}</span>
            </div>
            <div class="tx-split-share creator-share">
                <span>Creator Share <span class="pct">(${pctCreator}%)</span></span>
                <span class="amount">+$${(tx.splits.creator || 0).toFixed(2)}</span>
            </div>
        </div>
    `;
    
    openModal('tx-detail-modal');
};

// Utilities
window.switchTab = function(screenId) {
    state.currentScreen = screenId;
    localStorage.setItem('pgx_active_screen', screenId);
    renderSidebar();
    renderCurrentScreen();
};

function setupLoginFlow() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loginScreen = document.getElementById('login-screen');
    const appContainer = document.getElementById('app-container');
    
    // Toggle screens
    const toggleSignup = document.getElementById('toggle-signup');
    const toggleLogin = document.getElementById('toggle-login');
    
    if (toggleSignup && toggleLogin) {
        toggleSignup.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            signupForm.style.display = 'block';
        });
        
        toggleLogin.addEventListener('click', (e) => {
            e.preventDefault();
            signupForm.style.display = 'none';
            loginForm.style.display = 'block';
        });
    }
    
    // Signup Role Selector radio buttons styling triggers
    const roleLabels = document.querySelectorAll('.role-radio-label');
    roleLabels.forEach(label => {
        label.addEventListener('click', () => {
            roleLabels.forEach(l => l.classList.remove('selected'));
            label.classList.add('selected');
            
            const radio = label.querySelector('input[type="radio"]');
            if (radio) {
                radio.checked = true;
                
                // Show/hide room title group based on role choice
                const roomGroup = document.getElementById('signup-room-group');
                if (radio.value === 'creator') {
                    roomGroup.style.display = 'block';
                } else {
                    roomGroup.style.display = 'none';
                }
            }
        });
    });
    
    // Dummy credential records (retained for autofills)
    const credentials = {
        agency: { email: 'agency@playgroundx.com', password: 'agency123' },
        manager: { email: 'manager@playgroundx.com', password: 'manager123' },
        creator: { email: 'creator@playgroundx.com', password: 'creator123' }
    };
    
    

        // Submit Sign Up registration
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = signupForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'Registering...';
            
            const nameVal = document.getElementById('signup-name').value.trim();
            const emailVal = document.getElementById('signup-email').value.trim().toLowerCase();
            const passVal = document.getElementById('signup-password').value;
            
            const selectedRoleRadio = document.querySelector('input[name="signup-role"]:checked');
            const roleVal = selectedRoleRadio ? selectedRoleRadio.value : 'creator';
            const roomVal = document.getElementById('signup-room').value.trim();
            
            try {
                const res = await fetch(API_BASE_URL + '/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        name: nameVal, 
                        email: emailVal, 
                        password: passVal, 
                        role: roleVal, 
                        roomTitle: roomVal 
                    })
                });
                
                const data = await res.json();
                
                if (res.ok) {
                    alert(`Account registered successfully as a ${roleVal.toUpperCase()}! You can now log in.`);
                    
                    // Switch to login screen and pre-fill email
                    signupForm.reset();
                    signupForm.style.display = 'none';
                    loginForm.style.display = 'block';
                    document.getElementById('login-email').value = emailVal;
                    document.getElementById('login-password').value = passVal;
                } else {
                    alert('Registration Failed: ' + data.message);
                }
            } catch (err) {
                console.error('Registration Error:', err);
                alert('Could not connect to the backend server. Is it running on port 5000?');
            } finally {
                submitBtn.innerText = originalText;
            }
        });
    }
    
    // Submit login
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const emailVal = document.getElementById('login-email').value.trim().toLowerCase();
            const passVal = document.getElementById('login-password').value;
            
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'Connecting to Backend...';
            
            try {
                // --- BACKEND API LOGIN ---
                const res = await fetch(API_BASE_URL + '/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: emailVal, password: passVal })
                });
                
                const data = await res.json();
                
                if (res.ok) {
                    // Save JWT token
                    localStorage.setItem('pgx_token', data.token);
                    
                    const targetRole = data.user.role;
                    const userId = data.user.id;
                    
                    // Fallback to local state pointer setup for legacy UI functions
                    if (targetRole === 'creator') {
                        if (userId !== 'crt_bella') {
                            const found = state.users.otherCreators.find(c => c.id === userId);
                            if (found) state.users.creator = found;
                        }
                    } else if (targetRole === 'manager') {
                        if (userId !== 'mgr_mike') {
                            const found = state.users.otherManagers.find(m => m.id === userId);
                            if (found) state.users.manager = found;
                        }
                    } else if (targetRole === 'agency') {
                        if (userId !== 'agency_diamond') {
                            const foundAgency = state.users[userId];
                            if (foundAgency) state.users.agency = foundAgency;
                        }
                    }
                    
                    // Proceed with login transition
                    localStorage.setItem('pgx_active_role', targetRole);
                    localStorage.removeItem('pgx_active_screen');
                    
                    await switchRole(targetRole, 'dashboard');
                    
                    loginScreen.classList.add('hidden');
                    appContainer.classList.add('logged-in');
                    
                    document.getElementById('login-email').value = '';
                    document.getElementById('login-password').value = '';
                } else {
                    alert('Backend Auth Error: ' + data.message);
                }
            } catch (err) {
                console.error('Backend Login Error:', err);
                alert('Could not connect to the backend server. Is it running on port 5000?');
            } finally {
                submitBtn.innerText = originalText;
            }
        });
    }

    // --- QUICK ROLE LOGIN BUTTONS ---
    const quickLoginBtns = document.querySelectorAll('.quick-login-btn');
    quickLoginBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            const role = btn.getAttribute('data-role');
            const originalHTML = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i><span class="quick-btn-label">Logging in...</span><span class="quick-btn-sub">${role}</span>`;

            try {
                const res = await fetch(API_BASE_URL + '/api/auth/quick-login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ role })
                });
                const data = await res.json();
                if (res.ok) {
                    localStorage.setItem('pgx_token', data.token);
                    const targetRole = data.user.role;
                    if (targetRole && state.users[targetRole]) {
                        state.users[targetRole] = { ...state.users[targetRole], ...data.user };
                    }
                    localStorage.setItem('pgx_active_role', targetRole);
                    localStorage.removeItem('pgx_active_screen');
                    await switchRole(targetRole, 'dashboard');
                    loginScreen.classList.add('hidden');
                    appContainer.classList.add('logged-in');
                    
                    // Reset button for next time
                    btn.innerHTML = originalHTML;
                    btn.disabled = false;
                } else {
                    alert('Quick Login Failed: ' + data.message);
                    btn.innerHTML = originalHTML;
                    btn.disabled = false;
                }
            } catch (err) {
                console.error('Quick Login Error:', err);
                alert('Could not connect to backend. Is it running on port 5000?');
                btn.innerHTML = originalHTML;
                btn.disabled = false;
            }
        });
    });
}

function setupProfileDropdownMenu() {
    const trigger = document.getElementById('profile-menu-trigger');
    const dropdown = document.getElementById('profile-dropdown');
    const profileBtn = document.getElementById('menu-btn-profile');
    const logoutBtn = document.getElementById('menu-btn-logout');
    
    if (!trigger || !dropdown) return;
    
    trigger.addEventListener('click', (e) => {
        dropdown.classList.toggle('active');
        trigger.classList.toggle('active');
        e.stopPropagation();
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        dropdown.classList.remove('active');
        trigger.classList.remove('active');
    });
    
    // Profile button logic
    if (profileBtn) {
        profileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.remove('active');
            trigger.classList.remove('active');
            
            // Navigate to Settings screen and select Profile tab
            window.pendingSettingsTab = 'profile';
            switchTab('settings');
        });
    }
    
    // Logout button logic
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.remove('active');
            trigger.classList.remove('active');
            
            showConfirmDialog({
                title: `<i class="fa-solid fa-right-from-bracket"></i> Log Out`,
                message: `Are you sure you want to log out of the current portal?`,
                confirmText: `Log Out`,
                danger: true,
                onConfirm: () => {
                    // Clear session role and active tab screen
                    localStorage.removeItem('pgx_active_role');
                    localStorage.removeItem('pgx_active_screen');
                    
                    const loginScreen = document.getElementById('login-screen');
                    const appContainer = document.getElementById('app-container');
                    
                    appContainer.classList.remove('logged-in');
                    loginScreen.classList.remove('hidden');
                    
                    // Clear inputs
                    document.getElementById('login-email').value = '';
                    document.getElementById('login-password').value = '';
                }
            });
        });
    }
}

function openProfileDetailModal() {
    const role = state.activeRole;
    const user = state.users[role];
    const content = document.getElementById('profile-detail-content');
    
    if (!content || !user) return;
    
    let detailsHtml = '';
    
    if (role === 'agency') {
        detailsHtml = `
            <div class="tx-detail-row">
                <span class="tx-detail-label">Connected Managers:</span>
                <span class="tx-detail-val">${user.apiTotalManagers || 0} Managers</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Direct Creators:</span>
                <span class="tx-detail-val">${user.apiTotalCreators || 0} Creators</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Total Managed Creators:</span>
                <span class="tx-detail-val">${user.apiTotalCreators || 0} Creators</span>
            </div>
        `;
    } else if (role === 'manager') {
        detailsHtml = `
            <div class="tx-detail-row">
                <span class="tx-detail-label">Affiliated Agency:</span>
                <span class="tx-detail-val" style="color: var(--primary); font-weight: 600;">${user.agencyId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Managed Creators roster:</span>
                <span class="tx-detail-val">${user.apiTotalCreators || 0} Creators</span>
            </div>
        `;
    } else if (role === 'creator') {
        const splitText = `A: ${user.split_agency || 10}% | M: ${user.split_manager || 20}% | C: ${user.split_creator || 70}%`;
        detailsHtml = `
            <div class="tx-detail-row">
                <span class="tx-detail-label">Affiliated Agency:</span>
                <span class="tx-detail-val" style="color: var(--primary); font-weight: 600;">${user.agencyId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Assigned Recruiter:</span>
                <span class="tx-detail-val" style="color: var(--secondary); font-weight: 600;">${user.managerId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Revenue Splits structure:</span>
                <span class="tx-detail-val" style="font-weight: 700;">${splitText}</span>
            </div>
        `;
    }
    
    content.innerHTML = `
        <div id="profile-view-mode">
            <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px; text-align: center;">
                <img src="${user.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>'}" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 3px solid var(--primary); box-shadow: 0 0 15px rgba(127, 90, 240, 0.4);">
                <div>
                    <h3 style="font-size: 1.2rem; margin-bottom: 4px;">${user.name}</h3>
                    <span class="info-tag" style="background: rgba(127, 90, 240, 0.12); color: var(--primary); font-size: 0.75rem;">${user.subtitle || 'No Subtitle'}</span>
                </div>
                <button class="btn btn-outline" style="padding: 6px 16px; font-size: 0.8rem;" onclick="editMyProfile()">Edit Profile</button>
            </div>
            
            <div class="tx-detail-list">
                <div class="tx-detail-row">
                    <span class="tx-detail-label">Portal Email Address:</span>
                    <span class="tx-detail-val"><code>${user.email}</code></span>
                </div>
                <div class="tx-detail-row">
                    <span class="tx-detail-label">Portal Wallet Balance:</span>
                    <span class="tx-detail-val" style="color: var(--success); font-weight: 700;">$${parseFloat(user.wallet || user.walletBalance || 0).toFixed(2)}</span>
                </div>
                ${detailsHtml}
                <div class="tx-detail-row">
                    <span class="tx-detail-label">Account status:</span>
                    <span class="status-badge online">Active / Verified</span>
                </div>
            </div>
        </div>
        <div id="profile-edit-mode" style="display: none; padding: 10px;">
            <div class="form-group">
                <label>Display Name</label>
                <input type="text" id="edit-profile-name" class="form-control" value="${user.name}">
            </div>
            <div class="form-group">
                <label>Subtitle / Tagline</label>
                <input type="text" id="edit-profile-subtitle" class="form-control" value="${user.subtitle || ''}">
            </div>
            <div class="form-group">
                <label>Avatar URL</label>
                <input type="text" id="edit-profile-avatar" class="form-control" value="${user.avatar || ''}">
            </div>
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button class="btn btn-primary" style="flex: 1;" onclick="saveMyProfile()">Save Profile</button>
                <button class="btn btn-secondary" style="flex: 1;" onclick="document.getElementById('profile-edit-mode').style.display='none'; document.getElementById('profile-view-mode').style.display='block';">Cancel</button>
            </div>
        </div>
    `;
    
    openModal('profile-detail-modal');
}

window.editMyProfile = function() {
    document.getElementById('profile-view-mode').style.display = 'none';
    document.getElementById('profile-edit-mode').style.display = 'block';
};

window.previewAvatarFile = function(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('edit-profile-avatar-preview').src = e.target.result;
            document.getElementById('edit-profile-avatar-base64').value = e.target.result;
        }
        reader.readAsDataURL(file);
    }
};

window.saveMyProfile = async function() {
    const name = document.getElementById('edit-profile-name').value.trim();
    const subtitle = document.getElementById('edit-profile-subtitle').value.trim();
    const avatar = document.getElementById('edit-profile-avatar-base64').value.trim();
    const password = document.getElementById('edit-profile-password').value;
    
    if(!name) {
        alert('Name is required');
        return;
    }
    
    const token = localStorage.getItem('pgx_token');
    if(token) {
        try {
            const res = await fetch(API_BASE_URL + '/api/auth/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name, subtitle, avatar, password })
            });
            if(res.ok) {
                state.users[state.activeRole].name = name;
                state.users[state.activeRole].subtitle = subtitle;
                state.users[state.activeRole].avatar = avatar;
                
                // Refresh Top bar
                window.updateTopBarUserInfo = function() {
                    const headerUsername = document.getElementById('header-username');
                    const headerSubtitle = document.getElementById('header-subtitle');
                    const headerAvatar = document.getElementById('header-avatar');
                    const userProfile = state.users[state.activeRole] || {};
                    if(headerUsername) headerUsername.textContent = userProfile.name || 'User';
                    if(headerSubtitle) headerSubtitle.textContent = userProfile.subtitle || '';
                    if(headerAvatar) {
                        if (userProfile.avatar) {
                            headerAvatar.src = userProfile.avatar;
                        } else {
                            headerAvatar.src = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%23ccc%22><path d=%22M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z%22/></svg>';
                        }
                    }
                };
                window.updateTopBarUserInfo();
                
                alert('Profile updated successfully!');
                
                // Re-render settings screen to show updated profile
                if (state.currentScreen === 'settings') {
                    window.pendingSettingsTab = 'profile';
                    renderSettingsScreen(document.getElementById('app-viewport'));
                } else {
                    closeModal('profile-detail-modal');
                }
            } else {
                alert('Failed to update profile');
            }
        } catch(e) {
            console.error(e);
            alert('Error updating profile');
        }
    }
};

// Table search filtering helper functions
window.filterManagersTable = function() {
    const query = document.getElementById('search-mgr-query').value.toLowerCase().trim();
    const status = document.getElementById('filter-mgr-status').value;
    
    const rows = document.querySelectorAll('.ui-table tbody tr');
    rows.forEach(row => {
        const nameEl = row.querySelector('.user-cell-name');
        if (!nameEl) return;
        
        const name = nameEl.textContent.toLowerCase();
        const rowStatus = row.querySelector('.status-badge').textContent.trim();
        
        const matchesQuery = name.includes(query);
        const matchesStatus = status === 'all' || rowStatus === status;
        
        if (matchesQuery && matchesStatus) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
};

window.filterDirectCreatorsTable = function() {
    const query = document.getElementById('search-dc-query').value.toLowerCase().trim();
    const status = document.getElementById('filter-dc-status').value;
    
    const rows = document.querySelectorAll('.ui-table tbody tr');
    rows.forEach(row => {
        const nameEl = row.querySelector('.user-cell-name');
        if (!nameEl) return;
        
        const name = nameEl.textContent.toLowerCase();
        const rowStatus = row.querySelector('.status-badge').textContent.trim();
        
        const matchesQuery = name.includes(query);
        const matchesStatus = status === 'all' || rowStatus === status;
        
        if (matchesQuery && matchesStatus) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
};

window.filterManagerCreatorsTable = function() {
    const query = document.getElementById('search-mc-query').value.toLowerCase().trim();
    const status = document.getElementById('filter-mc-status').value;
    
    const rows = document.querySelectorAll('.ui-table tbody tr');
    rows.forEach(row => {
        const nameEl = row.querySelector('.user-cell-name');
        if (!nameEl) return;
        
        const name = nameEl.textContent.toLowerCase();
        const rowStatus = row.querySelector('.status-badge').textContent.trim();
        
        const matchesQuery = name.includes(query);
        const matchesStatus = status === 'all' || rowStatus === status;
        
        if (matchesQuery && matchesStatus) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
};

// Custom Toast notification script
window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast-item ${type}`;
    
    // Icon mapping based on type
    let iconClass = 'fa-solid fa-circle-check';
    if (type === 'error') iconClass = 'fa-solid fa-circle-exclamation';
    if (type === 'info') iconClass = 'fa-solid fa-circle-info';
    
    toast.innerHTML = `
        <span class="toast-icon"><i class="${iconClass}"></i></span>
        <span class="toast-text">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    
    container.appendChild(toast);
    
    // Force reflow and add "show" class for slide-in animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
};

// Global alert interceptor to automatically route all alert calls to custom toasts
window.alert = function(message) {
    if (!message) return;
    
    let type = 'info';
    const msgLower = message.toLowerCase();
    
    if (msgLower.includes('success') || msgLower.includes('accepted') || msgLower.includes('resolved') || msgLower.includes('updated') || msgLower.includes('live!')) {
        type = 'success';
    } else if (msgLower.includes('error') || msgLower.includes('invalid') || msgLower.includes('fail') || msgLower.includes('warning') || msgLower.includes('terminate')) {
        type = 'error';
    }
    
    window.showToast(message, type);
};

// ==========================================
// CREATOR LIVE TOGGLE
// ==========================================
window.toggleCreatorLive = async function() {
    const token = localStorage.getItem('pgx_token');
    if (!token) return;
    
    const btn = document.getElementById('toggle-live-btn');
    if (btn) { btn.disabled = true; btn.innerText = 'Processing...'; }
    
    try {
        const res = await fetch(API_BASE_URL + '/api/dashboard/toggle-live', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await res.json();
        
        if (res.ok) {
            // Update local state
            state.users.creator.isLive = data.isLive;
            state.users.creator.viewers = data.viewers;
            alert(data.message);
            // Re-render creator dashboard
            renderCurrentScreen();
        } else {
            alert('Error: ' + data.message);
            if (btn) { btn.disabled = false; }
        }
    } catch (e) {
        console.error('Toggle live error:', e);
        alert('Could not connect to server.');
        if (btn) { btn.disabled = false; }
    }
};

