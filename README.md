# Gator CLI

Gator is a command-line tool that allows you to manage and browse RSS feeds directly from your terminal. It lets you register users, add feeds, follow them, and view posts in a simple and efficient way.

## 🚀 Requirements

- Node.js (version 18+ or 22 recommended)
- npm
- PostgreSQL database

## ⚙️ Setup

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/gator.git
cd gator

``Install dependencies:
npm install

``Create a .env file in the root directory:
DB_URL=your_database_connection_string

``Running the App
npm run start

``Development mode:
npm run dev

``Features
Register users
Add RSS feeds
Follow feeds
Browse posts

``Example Commands
Register a user:
gator register "your_name"

Add a feed:
gator addfeed "Feed Name" "https://example.com/rss"

Follow a feed:
gator follow "Feed Name"

Browse posts:
gator browse

``Development
Run tests:
npm run test

Format code:
npm run format:write

``Lint code:

npm run lint
Tech Stack
TypeScript
Node.js
PostgreSQL
ESLint
Prettier

``Repository
https://github.com/Wafaa-Hamed/learn-cicd-typescript-starter
