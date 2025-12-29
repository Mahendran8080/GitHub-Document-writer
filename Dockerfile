# Use the latest stable Node.js version
FROM node:20-alpine

# Create app directory
WORKDIR /usr/src/app

# Copy package files first (better for caching layers)
COPY package*.json ./

# Install production dependencies
RUN npm install --production

# Copy the rest of your application code
COPY . .

# Expose the port your Express app runs on
EXPOSE 3000

# Start the application
CMD [ "node", "src/app.js" ]    