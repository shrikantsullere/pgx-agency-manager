const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');

const startTarget = 'function openProfileDetailModal() {';
const endTarget = '// Table search filtering helper functions';

const startIndex = content.indexOf(startTarget);
const endIndex = content.indexOf(endTarget, startIndex);

if (startIndex !== -1 && endIndex !== -1) {
    const pre = content.substring(0, startIndex);
    const post = content.substring(endIndex);
    
    const newFunc = `function openProfileDetailModal() {
    const role = state.activeRole;
    const user = state.users[role];
    const content = document.getElementById('profile-detail-content');
    
    if (!content || !user) return;
    
    let detailsHtml = '';
    
    if (role === 'agency') {
        detailsHtml = \`
            <div class="tx-detail-row">
                <span class="tx-detail-label">Connected Managers:</span>
                <span class="tx-detail-val">\${user.managers ? user.managers.length : 0} Managers</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Direct Creators:</span>
                <span class="tx-detail-val">\${user.directCreators ? user.directCreators.length : 0} Creators</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Total Managed Creators:</span>
                <span class="tx-detail-val">\${user.managedCreatorsCount || 0} Creators</span>
            </div>
        \`;
    } else if (role === 'manager') {
        detailsHtml = \`
            <div class="tx-detail-row">
                <span class="tx-detail-label">Affiliated Agency:</span>
                <span class="tx-detail-val" style="color: var(--primary); font-weight: 600;">\${user.agencyId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Managed Creators roster:</span>
                <span class="tx-detail-val">\${user.creators ? user.creators.length : 0} Creators</span>
            </div>
        \`;
    } else if (role === 'creator') {
        const splitText = \`A: \${user.split_agency || 10}% | M: \${user.split_manager || 20}% | C: \${user.split_creator || 70}%\`;
        detailsHtml = \`
            <div class="tx-detail-row">
                <span class="tx-detail-label">Affiliated Agency:</span>
                <span class="tx-detail-val" style="color: var(--primary); font-weight: 600;">\${user.agencyId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Assigned Recruiter:</span>
                <span class="tx-detail-val" style="color: var(--secondary); font-weight: 600;">\${user.managerId || 'None'}</span>
            </div>
            <div class="tx-detail-row">
                <span class="tx-detail-label">Revenue Splits structure:</span>
                <span class="tx-detail-val" style="font-weight: 700;">\${splitText}</span>
            </div>
        \`;
    }
    
    content.innerHTML = \`
        <div id="profile-view-mode">
            <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; margin-bottom: 20px; text-align: center;">
                <img src="\${user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'}" style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 3px solid var(--primary); box-shadow: 0 0 15px rgba(127, 90, 240, 0.4);">
                <div>
                    <h3 style="font-size: 1.2rem; margin-bottom: 4px;">\${user.name}</h3>
                    <span class="info-tag" style="background: rgba(127, 90, 240, 0.12); color: var(--primary); font-size: 0.75rem;">\${user.subtitle || 'No Subtitle'}</span>
                </div>
                <button class="btn btn-outline" style="padding: 6px 16px; font-size: 0.8rem;" onclick="editMyProfile()">Edit Profile</button>
            </div>
            
            <div class="tx-detail-list">
                <div class="tx-detail-row">
                    <span class="tx-detail-label">Portal Email Address:</span>
                    <span class="tx-detail-val"><code>\${user.email}</code></span>
                </div>
                <div class="tx-detail-row">
                    <span class="tx-detail-label">Portal Wallet Balance:</span>
                    <span class="tx-detail-val" style="color: var(--success); font-weight: 700;">$\${(user.wallet || user.walletBalance || 0).toFixed(2)}</span>
                </div>
                \${detailsHtml}
                <div class="tx-detail-row">
                    <span class="tx-detail-label">Account status:</span>
                    <span class="status-badge online">Active / Verified</span>
                </div>
            </div>
        </div>
        <div id="profile-edit-mode" style="display: none; padding: 10px;">
            <div class="form-group">
                <label>Display Name</label>
                <input type="text" id="edit-profile-name" class="form-control" value="\${user.name}">
            </div>
            <div class="form-group">
                <label>Subtitle / Tagline</label>
                <input type="text" id="edit-profile-subtitle" class="form-control" value="\${user.subtitle || ''}">
            </div>
            <div class="form-group">
                <label>Avatar URL</label>
                <input type="text" id="edit-profile-avatar" class="form-control" value="\${user.avatar || ''}">
            </div>
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button class="btn btn-primary" style="flex: 1;" onclick="saveMyProfile()">Save Profile</button>
                <button class="btn btn-secondary" style="flex: 1;" onclick="document.getElementById('profile-edit-mode').style.display='none'; document.getElementById('profile-view-mode').style.display='block';">Cancel</button>
            </div>
        </div>
    \`;
    
    openModal('profile-detail-modal');
}

window.editMyProfile = function() {
    document.getElementById('profile-view-mode').style.display = 'none';
    document.getElementById('profile-edit-mode').style.display = 'block';
};

window.saveMyProfile = async function() {
    const name = document.getElementById('edit-profile-name').value.trim();
    const subtitle = document.getElementById('edit-profile-subtitle').value.trim();
    const avatar = document.getElementById('edit-profile-avatar').value.trim();
    
    if(!name) {
        alert('Name is required');
        return;
    }
    
    const token = localStorage.getItem('pgx_token');
    if(token) {
        try {
            const res = await fetch('http://localhost:5000/api/auth/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': \`Bearer \${token}\` },
                body: JSON.stringify({ name, subtitle, avatar })
            });
            if(res.ok) {
                state.users[state.activeRole].name = name;
                state.users[state.activeRole].subtitle = subtitle;
                state.users[state.activeRole].avatar = avatar;
                
                // Refresh Top bar
                updateTopBarUserInfo();
                
                alert('Profile updated successfully!');
                closeModal('profile-detail-modal');
            } else {
                alert('Failed to update profile');
            }
        } catch(e) {
            console.error(e);
            alert('Error updating profile');
        }
    }
};

`;

    fs.writeFileSync('app.js', pre + newFunc + post);
    console.log('Successfully replaced openProfileDetailModal');
} else {
    console.log('Failed to find targets. Start: ' + startIndex + ' End: ' + endIndex);
}
