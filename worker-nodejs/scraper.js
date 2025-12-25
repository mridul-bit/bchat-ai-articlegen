import 'dotenv/config';
import { Queue } from 'bullmq';
import { chromium } from 'playwright';
import axios from 'axios';

const REDIS_HOST = process.env.REDIS_HOST || 'redis';
const LARAVEL_URL = process.env.LARAVEL_URL || 'http://laravel:8000'; 

const articleQueue = new Queue('article-queue', { 
    connection: { host: REDIS_HOST, port: 6379 } 
});

async function startScraping() {
    
    const browser = await chromium.launch({ 
        headless: true, 
        args: ['--no-sandbox','--disable-setuid-sandbox', '--disable-dev-shm-usage'] 
    });
    const page = await browser.newPage();
    let articlesFound = [];

    try {
        const existing = await axios.get(`${LARAVEL_URL}/api/articles`);
        const existingTitles = new Set(existing.data.map(a => a.title));

        await page.goto('https://beyondchats.com/blogs/', { waitUntil: 'domcontentloaded' });
        const lastPageNum = await page.locator('.page-numbers:not(.next)').last().innerText();
        
        let current = parseInt(lastPageNum);
        while (articlesFound.length < 5 && current > 0) {
            await page.goto(`https://beyondchats.com/blogs/page/${current}/`);
            const cards = await page.locator('.card-content').all();
            
            for (let i = cards.length - 1; i >= 0 && articlesFound.length < 5; i--) {
                const titleLink = cards[i].locator('.entry-title a');
                const title = (await titleLink.innerText()).trim();
                const articleUrl = await titleLink.getAttribute('href');

                if (existingTitles.has(title)) continue; 

                console.log(`🔍 Navigating to: ${title}`);
                
                
                const articlePage = await browser.newPage();
                let fullBodyText = "";

                try {
                    await articlePage.goto(articleUrl, { waitUntil: 'domcontentloaded' });
                    
                    
                    const contentSelector = '.elementor-widget-theme-post-content';
                    await articlePage.waitForSelector(contentSelector, { timeout: 5000 });
                    
                    fullBodyText = await articlePage.locator(contentSelector).innerText();
                } catch (err) {
                    console.error(`⚠️ Could not scrape body for ${title}, falling back to excerpt.`);
                    fullBodyText = await cards[i].locator('.entry-excerpt p').innerText();
                } finally {
                    await articlePage.close();
                }
                

                const res = await axios.post(`${LARAVEL_URL}/api/articles`, {
                    title, 
                    original_content: fullBodyText.trim(), 
                    status: 'original'
                });
                
                await articleQueue.add('process-llm', res.data);
                articlesFound.push(res.data);
            }
            current--;
        } 
    } catch (error) {
        console.error(" Scraper Error:", error.message);
    } finally { 
        await browser.close();
        console.log("Scrape Finished!");
        process.exit(0); 
    }
}
startScraping();