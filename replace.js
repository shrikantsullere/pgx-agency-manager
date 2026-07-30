const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');

const startTarget = 'function renderReportsScreen(container) {';
const endTarget = '// ==========================================\r\n// 6.12 SETTINGS SCREEN';
const endTarget2 = '// ==========================================\n// 6.12 SETTINGS SCREEN';

const startIndex = content.indexOf(startTarget);
let endIndex = content.indexOf(endTarget, startIndex);
if (endIndex === -1) endIndex = content.indexOf(endTarget2, startIndex);

if (startIndex !== -1 && endIndex !== -1) {
    const pre = content.substring(0, startIndex);
    const post = content.substring(endIndex);
    
    const newFunc = `async function renderReportsScreen(container) {
    container.innerHTML = '<div style="padding: 2rem; text-align: center;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p>Loading Reports...</p></div>';

    const role = state.activeRole;
    let reportData = null;
    
    const token = localStorage.getItem('pgx_token');
    if (token) {
        try {
            const res = await fetch('http://localhost:5000/api/reports', {
                headers: { 'Authorization': \`Bearer \${token}\` }
            });
            if (res.ok) {
                reportData = await res.json();
            }
        } catch (e) {
            console.error('Failed to fetch reports', e);
        }
    }
    
    if (!reportData) {
        container.innerHTML = '<div style="padding: 2rem; text-align: center; color: var(--danger);">Failed to load reports.</div>';
        return;
    }

    let html = '';
    
    if (role === 'agency') {
        html = \`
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
                        <span class="stat-card-val" style="color: var(--success);">\${reportData.stats.growth}</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-arrow-up"></i> +0% vs last month</span>
                    </div>
                    <div class="stat-card-icon agency-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-chart-line" style="color: var(--primary);"></i>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Avg. Creator Live Hours</span>
                        <span class="stat-card-val">\${reportData.stats.liveHours}</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-clock"></i> API Linked Data</span>
                    </div>
                    <div class="stat-card-icon live-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-hourglass-half" style="color: var(--secondary);"></i>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Top Recruiter Commission</span>
                        <span class="stat-card-val" style="color: var(--primary);">$\${(reportData.stats.topRecruiterCommission || 0).toFixed(2)}</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-user-tie"></i> \${reportData.stats.topRecruiterName} portfolio</span>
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
                            <span class="report-bar-title"><i class="fa-solid fa-circle-user" style="color: var(--success);"></i> Creator Share Pool (Avg. \${reportData.distribution.creator.pct}%)</span>
                            <span class="report-bar-value">$\${(reportData.distribution.creator.amount || 0).toFixed(2)}</span>
                        </div>
                        <div class="report-bar-outer">
                            <div class="report-bar-inner success" style="width: \${reportData.distribution.creator.pct}%;"></div>
                        </div>
                    </div>
                    
                    <div class="report-bar-wrapper">
                        <div class="report-bar-info">
                            <span class="report-bar-title"><i class="fa-solid fa-user-tie" style="color: var(--secondary);"></i> Manager Commission Pool (Avg. \${reportData.distribution.manager.pct}%)</span>
                            <span class="report-bar-value">$\${(reportData.distribution.manager.amount || 0).toFixed(2)}</span>
                        </div>
                        <div class="report-bar-outer">
                            <div class="report-bar-inner secondary" style="width: \${reportData.distribution.manager.pct}%;"></div>
                        </div>
                    </div>
                    
                    <div class="report-bar-wrapper">
                        <div class="report-bar-info">
                            <span class="report-bar-title"><i class="fa-solid fa-building-shield" style="color: var(--primary);"></i> Agency Net Cut (Avg. \${reportData.distribution.agency.pct}%)</span>
                            <span class="report-bar-value">$\${(reportData.distribution.agency.amount || 0).toFixed(2)}</span>
                        </div>
                        <div class="report-bar-outer">
                            <div class="report-bar-inner primary" style="width: \${reportData.distribution.agency.pct}%;"></div>
                        </div>
                    </div>
                </div>

                <!-- Right Card: Gamified Leaderboards -->
                <div class="ui-card">
                    <div class="ui-card-header" style="margin-bottom: 20px;">
                        <h3><i class="fa-solid fa-ranking-star"></i> Performance Leaderboards</h3>
                    </div>
                    
                    <div class="leaderboard-list">
                        \${reportData.leaderboard.creators.length === 0 && reportData.leaderboard.managers.length === 0 ? '<p style="color: var(--text-muted); font-size: 0.85rem; text-align: center; padding: 20px;">No leaderboard data available yet.</p>' : ''}
                        
                        \${reportData.leaderboard.creators.map((c, i) => \`
                        <div class="leaderboard-item">
                            <div class="leaderboard-rank">
                                <i class="fa-solid \${i===0 ? 'fa-trophy gold' : i===1 ? 'fa-award silver' : 'fa-medal bronze'}"></i>
                            </div>
                            <img class="leaderboard-avatar" src="\${c.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100'}" alt="\${c.name}">
                            <div class="leaderboard-info">
                                <span class="leaderboard-name">\${c.name}</span>
                                <span class="leaderboard-role">Top Earner • \${c.subtitle || 'Creator'}</span>
                            </div>
                            <div class="leaderboard-score">
                                <span class="score-val">$\${parseFloat(c.earnings).toFixed(2)}</span>
                                <span class="score-label">Total Tips</span>
                            </div>
                        </div>
                        \`).join('')}
                        
                        \${reportData.leaderboard.managers.map((m, i) => \`
                        <div class="leaderboard-item">
                            <div class="leaderboard-rank">
                                <i class="fa-solid \${i===0 ? 'fa-trophy gold' : i===1 ? 'fa-award silver' : 'fa-medal bronze'}"></i>
                            </div>
                            <img class="leaderboard-avatar" src="\${m.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100'}" alt="\${m.name}">
                            <div class="leaderboard-info">
                                <span class="leaderboard-name">\${m.name}</span>
                                <span class="leaderboard-role">Top Recruiter • Manager</span>
                            </div>
                            <div class="leaderboard-score">
                                <span class="score-val">$\${parseFloat(m.commission).toFixed(2)}</span>
                                <span class="score-label">Commissions</span>
                            </div>
                        </div>
                        \`).join('')}
                    </div>
                </div>
            </div>
        \`;
    } else if (role === 'manager') {
        html = \`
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
                        <span class="stat-card-val" style="color: var(--secondary);">\${reportData.distribution.manager.pct}% Commission</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-percent"></i> Manager rate lock</span>
                    </div>
                    <div class="stat-card-icon manager-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-percent" style="color: var(--secondary);"></i>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Active Live Creators</span>
                        <span class="stat-card-val">API Linked</span>
                        <span style="font-size: 0.65rem; color: var(--text-muted); margin-top: 4px; display: block;"><i class="fa-solid fa-tower-broadcast"></i> From Database</span>
                    </div>
                    <div class="stat-card-icon live-style" style="opacity: 0.85;">
                        <i class="fa-solid fa-video" style="color: var(--success);"></i>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-info">
                        <span class="stat-card-label">Total Commission Earned</span>
                        <span class="stat-card-val" style="color: var(--success);">$\${(reportData.distribution.manager.amount || 0).toFixed(2)}</span>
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
        \`;
    } else {
        html = \`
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
        \`;
    }
    
    container.innerHTML = html;
}

`;

    fs.writeFileSync('app.js', pre + newFunc + post);
    console.log('Successfully replaced renderReportsScreen');
} else {
    console.log('Failed to find targets. Start: ' + startIndex + ' End: ' + endIndex);
}
