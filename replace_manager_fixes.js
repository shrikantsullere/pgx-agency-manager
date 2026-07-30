const fs = require('fs');
let content = fs.readFileSync('app.js', 'utf8');

// 1. Update switchRole to save myCreators
content = content.replace(
    /state\.users\.manager\.apiLiveCreators = backendData\.liveCreators;/g,
    `state.users.manager.apiLiveCreators = backendData.liveCreators;\n                    state.users.manager.myCreators = backendData.myCreators || [];`
);

// 2. Update renderManagerDashboard
content = content.replace(
    /const myCreators = \[\.\.\.state\.users\.otherCreators, state\.users\.creator\]\.filter\(c => c\.managerId === 'mgr_mike'\);/g,
    `const myCreators = state.users.manager.myCreators || [];`
);
content = content.replace(
    /const liveCount = myCreators\.filter\(c => c\.isLive\)\.length;/g,
    `const liveCount = state.users.manager.apiLiveCreators || 0;`
);
content = content.replace(
    /const totalManagerEarnings = state\.ledger\.reduce\(\(sum, item\) => sum \+ \(item\.splits\.manager \|\| 0\), 0\) \+ 616\.00;/g,
    `const totalManagerEarnings = state.ledger.reduce((sum, item) => sum + (item.splits.manager || 0), 0) + (state.users.manager.wallet || 0);`
);

// 3. Update openRecruitModal for manager logic
const startTarget = `if (state.activeRole === 'manager') {`;
const endTarget = `document.getElementById('recruit-split-manager').disabled = false;\n    }`;
const startIndex = content.indexOf(startTarget);
const endIndex = content.indexOf(endTarget, startIndex);

if (startIndex !== -1 && endIndex !== -1) {
    const pre = content.substring(0, startIndex);
    const post = content.substring(endIndex + endTarget.length);
    
    const newFunc = `if (state.activeRole === 'manager') {
        document.getElementById('section-management-assignment').style.display = 'none';
        
        const agencySplit = state.users.manager.split_agency || 10;
        const managerSplit = state.users.manager.split_manager || 20;
        const creatorSplit = state.users.manager.split_creator || 70;
        
        document.getElementById('recruit-split-agency').value = agencySplit;
        document.getElementById('recruit-split-agency').disabled = true;
        document.getElementById('recruit-split-manager').value = managerSplit;
        document.getElementById('recruit-split-creator').value = creatorSplit;
        document.getElementById('recruit-split-manager').disabled = false;
    }`;
    
    content = pre + newFunc + post;
} else {
    console.log("Failed to replace openRecruitModal manager section");
}

fs.writeFileSync('app.js', content);
console.log("Replaced manager logic");
