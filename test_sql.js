const db = require('./backend/config/db');

async function test() {
    try {
        const agencyId = 'agency_1';
        let agencyFilter = 'WHERE (t.agencyId = ? OR u.agencyId = ?)';
        let params = [agencyId, agencyId];
        const [revenueRows] = await db.query(`
            SELECT 
                SUM(t.creatorAmount) as totalCreatorShare,
                SUM(t.managerAmount) as totalManagerShare,
                SUM(t.agencyAmount) as totalAgencyShare,
                SUM(t.netAmount) as totalNet
            FROM transactions t
            LEFT JOIN users u ON t.creatorId = u.id
            ${agencyFilter}
        `, params);
        console.log('Rev done', revenueRows);
        
        const [topCreators] = await db.query(`
            SELECT u.id, u.name, u.avatar, u.subtitle, SUM(t.creatorAmount) as earnings
            FROM transactions t
            JOIN users u ON t.creatorId = u.id
            ${agencyFilter}
            GROUP BY u.id
            ORDER BY earnings DESC
            LIMIT 5
        `, params);
        console.log('Creators done');
        
        const [topManagers] = await db.query(`
            SELECT u.id, u.name, u.avatar, u.subtitle, SUM(t.managerAmount) as commission
            FROM transactions t
            JOIN users u ON t.managerId = u.id
            WHERE u.role = 'manager' AND u.agencyId = ?
            GROUP BY u.id
            ORDER BY commission DESC
            LIMIT 5
        `, [agencyId]);
        console.log('Managers done');
        process.exit(0);
    } catch(e) {
        console.error('SQL ERROR:', e.message);
        process.exit(1);
    }
}
test();
