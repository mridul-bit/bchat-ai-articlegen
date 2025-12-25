FROM mcr.microsoft.com/playwright:v1.40.0-jammy

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .


RUN npx playwright install chromium --with-deps


CMD ["node", "processor.js" , "scraper.js"]