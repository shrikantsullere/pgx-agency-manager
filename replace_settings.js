const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');

const startTarget = 'function renderSettingsScreen(container) {';
const endTarget = 'async function renderMessagesScreen(container) {';

const startIndex = content.indexOf(startTarget);
const endIndex = content.indexOf(endTarget, startIndex);

if (startIndex !== -1 && endIndex !== -1) {
    const pre = content.substring(0, startIndex);
    const post = content.substring(endIndex);
    
    const newFunc = `function renderSettingsScreen(container) {
    const currentUser = state.users[state.activeRole];
    
    container.innerHTML = \`
        <div class="screen-header">
            <div class="screen-header-left">
                <h1>Settings</h1>
                <p>System splits configuration, platform payout options, and API keys.</p>
            </div>
        </div>

        <div class="settings-grid">
            <div class="ui-card">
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
                                <input type="number" id="settings-agency-split" class="form-control" value="\${currentUser.split_agency || 10}">
                            </div>
                            <div style="flex: 1;">
                                <label style="font-size: 0.7rem;">Manager %</label>
                                <input type="number" id="settings-manager-split" class="form-control" value="\${currentUser.split_manager || 20}">
                            </div>
                            <div style="flex: 1;">
                                <label style="font-size: 0.7rem;">Creator %</label>
                                <input type="number" id="settings-creator-split" class="form-control" value="\${currentUser.split_creator || 70}">
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="saveSettings()">Save Defaults</button>
                </div>
            </div>

            <div class="settings-sidebar">
                <div class="settings-tab active">General Settings</div>
                <div class="settings-tab">Payout Wallets</div>
                <div class="settings-tab">Manager Permissions</div>
                <div class="settings-tab">API Integrations</div>
            </div>
        </div>
    \`;
}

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
            const res = await fetch('http://localhost:5000/api/auth/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': \`Bearer \${token}\` },
                body: JSON.stringify({ split_agency: agency, split_manager: manager, split_creator: creator })
            });
            if(res.ok) {
                // update local state
                state.users[state.activeRole].split_agency = agency;
                state.users[state.activeRole].split_manager = manager;
                state.users[state.activeRole].split_creator = creator;
                alert('Default settings splits updated successfully.');
            } else {
                alert('Failed to update settings');
            }
        } catch(e) { console.error(e); }
    }
};

`;

    fs.writeFileSync('app.js', pre + newFunc + post);
    console.log('Successfully replaced Settings functions');
} else {
    console.log('Failed to find targets. Start: ' + startIndex + ' End: ' + endIndex);
}
