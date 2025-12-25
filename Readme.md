AI Article Generator

-An automated pipeline that scrapes professional blog articles
-scrapes last 5 articles from https://beyondchats.com/blogs AND queues article for further processing using BULL MQ
-searchs relevant articles on google using SERP apis 
-processes them using Google Gemini API
-serves them through a React which polls backend for articles using TANSTACK QUERY.

System Architecture

The system is built using a microservices architecture, orchestrated by Docker Compose:

1.  Frontend (React/Vite):Accessible at `localhost:5173`. It polls the API using TANSTACK-QUERY at `localhost:8000`to display articles and their AI-processing status in real-time.
2.  Backend (Laravel 11): The central hub at `localhost:8000` AND in docker network. It manages the PostgreSQL database, provides API endpoints for the worker/frontend, and handles business logic and everything connects internally using compose
3.  Database (PostgreSQL): Stores raw scraped content and final AI-generated articles.
4.  Message Broker (Redis): Manages the asynchronous job queue between the Scraper and the AI Processor.
5.  AI Worker (Node.js): A dual-purpose background service:
    Phase 1 (Scraper): Uses Playwright to deep-scrape full-text articles from BeyondChats and saves them to the DB. and queues them using BULLMQ for further processing
    Phase 2 (Processor):Listens to Redis, rewrites content using GEMINI  API, and appends scraped references.





1. Prerequisites
- Docker and Docker Compose installed.
- A Google Gemini API Key.

2. Environment Setup
Create a .env file in the root directory:
.env
GEMINI_API_KEY=
SERP_API_KEY=

edit .env in backend-laravel

3. RUN
-docker compose up -d --build

4. STATUS
-docker compose logs -f
