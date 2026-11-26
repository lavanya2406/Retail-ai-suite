# --- Build Stage ---
FROM node:18-alpine AS build

WORKDIR /app

# Copy package descriptors and install npm layers
COPY package.json ./
RUN npm install

# Copy source code and build production bundler
COPY . .
RUN npm run build

# --- Production Stage ---
FROM nginx:alpine

# Copy built bundle from build stage to Nginx html directory
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration to support React routing on port 3000
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
