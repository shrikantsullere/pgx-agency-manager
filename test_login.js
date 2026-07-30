const puppeteer = require('puppeteer');

(async () => {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    // Listen for console events in the page
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));
    
    console.log('Navigating to local site...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle2' });
    
    console.log('Clicking quick login for agency...');
    await page.click('#fill-btn-agency');
    
    // Wait a bit for navigation or login state change
    await page.waitForTimeout(2000);
    
    const loggedIn = await page.evaluate(() => {
        return document.getElementById('app-container').classList.contains('logged-in');
    });
    
    console.log('Is logged in?', loggedIn);
    
    await browser.close();
    console.log('Done.');
})();
