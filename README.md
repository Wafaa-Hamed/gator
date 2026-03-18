# Gator - RSS Feed Aggregator CLI

Gator is a command-line application that allows users to follow RSS feeds, aggregate posts, and browse the latest articles directly from the terminal.

---

## Requirements

Make sure you have the following installed:

* Node.js (v18 or later)
* npm
* PostgreSQL

---

## Setup

1. Clone the repository:

```bash
git clone https://github.com/Wafaa-Hamed/learn-cicd-typescript-starter
cd gator
```

2. Install dependencies:

```bash
npm install
```

3. Set up your database and environment variables.

4. Run database migrations (if applicable).

---

##  User Commands

### Register a new user

```bash
npm run start register <username>
```

### Login

```bash
npm run start login <username>
```

### List users

```bash
npm run start users
```

---

## Feed Commands

### Add a new feed

```bash
npm run start addfeed "<name>" <url>
```

### Follow a feed

```bash
npm run start follow <feed_url>
```

### Unfollow a feed

```bash
npm run start unfollow <feed_url>
```

### List followed feeds

```bash
npm run start following
```

---

##  Aggregation

Fetch posts from feeds periodically:

```bash
npm run start agg 30s
```

---

##  Browse Posts

View latest posts from followed feeds:

```bash
npm run start browse
```

Or with limit:

```bash
npm run start browse 5
```

---

## Features

* User authentication
* Follow/unfollow feeds
* Background feed aggregation
* Store posts in database
* Browse latest posts via CLI

---

##Tech Stack

* TypeScript
* Node.js
* PostgreSQL
* Drizzle ORM

---

## Notes

* Make sure PostgreSQL is running before starting the app.
* Duplicate posts are ignored automatically.

