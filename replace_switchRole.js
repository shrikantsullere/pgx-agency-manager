const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');

const startTarget = 'async function switchRole(role, targetScreen) {';
const endTarget = '// Update active class in UI switcher';

const startIndex = content.indexOf(startTarget);
const endIndex = content.indexOf(endTarget, startIndex);

if (startIndex !== -1 && endIndex !== -1) {
    const pre = content.substring(0, startIndex);
    const post = content.substring(endIndex);
    
    const newFunc = `async function switchRole(role, targetScreen) {
    state.activeRole = role;
    state.currentScreen = targetScreen || 'dashboard';
    
    localStorage.setItem('pgx_active_role', role);
    localStorage.setItem('pgx_active_screen', state.currentScreen);
    
    // --- BACKEND API CALL FOR ME & DASHBOARD DATA ---
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            // Fetch ME
            const meRes = await fetch('http://localhost:5000/api/auth/me', {
                headers: { 'Authorization': \`Bearer \${token}\` }
            });
            if (meRes.ok) {
                const meData = await meRes.json();
                state.users[role] = { ...state.users[role], ...meData.user };
            }

            // Fetch DASHBOARD
            const res = await fetch(\`http://localhost:5000/api/dashboard/\${role}\`, {
                headers: { 'Authorization': \`Bearer \${token}\` }
            });
            if (res.ok) {
                const backendData = await res.json();
                
                if (role === 'agency') {
                    state.users.agency.wallet = parseFloat(backendData.walletBalance) || 0;
                    state.users.agency.apiTotalCreators = backendData.totalCreators;
                    state.users.agency.apiLiveCreators = backendData.liveCreators;
                    state.users.agency.apiTotalManagers = backendData.totalManagers;
                } else if (role === 'manager') {
                    state.users.manager.wallet = parseFloat(backendData.walletBalance) || 0;
                    state.users.manager.apiTotalCreators = backendData.totalCreators;
                    state.users.manager.apiLiveCreators = backendData.liveCreators;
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
    }
    
    `;
    
    fs.writeFileSync('app.js', pre + newFunc + post);
    console.log('Successfully replaced switchRole');
} else {
    console.log('Failed to find targets. Start: ' + startIndex + ' End: ' + endIndex);
}
