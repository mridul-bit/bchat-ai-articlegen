console.log("Worker is listening for jobs...")
import 'dotenv/config';
import { chromium } from "playwright";
import { Worker } from 'bullmq';
import axios from "axios";
import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const REDIS_HOST = process.env.REDIS_HOST || 'redis';
const LARAVEL_URL = process.env.LARAVEL_URL || 'http://bchat-laravel:8000'

const worker = new Worker('article-queue', async (job) => {
    console.log(`\n Processing Job #${job.id}: ${job.data.title}`);
    const { id, title, original_content } = job.data;

    try {
        // 1. SearchAPI.io Logic
        const url = "https://www.searchapi.io/api/v1/search";
        const params = {
            "engine": "google",
            "q": `${title}`, // Broaden search to ensure links are found
            "api_key": process.env.SERP_API_KEY, 
            "num": 3
        };

        const searchRes = await axios.get(url, { params });
        
        // SearchAPI.io returns data inside .data
        const organicResults = searchRes.data.organic_results || [];
        const referenceLinks = organicResults.map(r => r.link).slice(0, 2);

        if (referenceLinks.length === 0) {
            console.log("No reference links found.");
        }

        // 2. Scrape Competitor Content
        const browser = await chromium.launch({ headless: true });
        let referenceTexts = [];
        for (const link of referenceLinks) {
            try {
                const page = await browser.newPage();
                await page.goto(link, { waitUntil: 'domcontentloaded', timeout: 15000 });
                const text = await page.evaluate(() => document.body.innerText.slice(0, 2500));
                referenceTexts.push(text);
                await page.close();
            } catch (e) { console.log(`Skipping: ${link}`); }
        }
        await browser.close();

        // 3. LLM Rewrite
        console.log("Generating AI Content...");
        const prompt = `Rewrite this article professionally: ${original_content} \n\nReferences: ${referenceTexts.join(' ')}`;

        const result = await genAI.models.generateContent({
            model: "gemini-2.5-flash", // Use a stable model name
            contents:  prompt ,
        });

        // FIX: In the new SDK, .text is a property, NOT a function
        const updatedContent = result.text; 

        // 4. Update via Laravel API
        // FIX: Use 127.0.0.1 for local terminal execution
        const apiPath = `${LARAVEL_URL}/api/articles/${id}`;
        await axios.put(apiPath, {
            updated_content: updatedContent,
            sources: referenceLinks,
            status: 'updated'
        });

        console.log(`Job #${job.id} Successful!`);

    } catch (error) {
        console.error(`Job ${job.id} failed:`, error.response?.data || error.message || error);
    }
}, { connection: { host: REDIS_HOST, port: 6379 } });

console.log(" Worker is online and draining the queue...");