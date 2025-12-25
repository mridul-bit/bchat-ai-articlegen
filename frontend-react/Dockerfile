FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173
# --host is required for Docker port mapping to work
CMD ["npm", "run", "dev", "--", "--host"]