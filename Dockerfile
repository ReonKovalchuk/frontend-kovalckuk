# Use the official Node.js 20 image as the base image
FROM node:20-alpine

# Set the working directory
WORKDIR /app

# Copy package metadata first to maximize Docker layer caching
COPY package.json package-lock.json ./

# Align npm with the version family declared in packageManager for lockfile compatibility
RUN npm install -g npm@11.11.0

# Install dependencies with npm because the project is locked with package-lock.json
RUN npm ci

# Copy the rest of the application code
COPY . .

# Build the Nuxt app
RUN npm run build

# Expose the port Nuxt runs on
EXPOSE 3000

# Run the built Nitro server in production
CMD ["node", ".output/server/index.mjs"]
