import { db } from "..";
import { feeds } from "../schema.js";
import { users } from "../schema.js";
import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";

export async function createFeed(name: string, url: string, userId: string) {
  const [result] = await db.insert(feeds).values({
    name,
    url,
    userId,
  }).returning({
    id: feeds.id,
    name: feeds.name,
    url: feeds.url,
    userId: feeds.userId,
    createdAt: feeds.createdAt,
    updatedAt: feeds.updatedAt,
  });
  return result;
}

export function printFeed(feed: typeof feeds.$inferSelect, user: typeof users.$inferSelect) {
  console.log(`Feed Name: ${feed.name}`);
  console.log(`Feed URL: ${feed.url}`);
  console.log(`Added By: ${user.name}`);
  console.log(`Created At: ${feed.createdAt}`);
}
export async function getAllFeeds() {
  const allFeeds = await db
    .select({
      feedName: feeds.name,
      feedUrl: feeds.url,
      userName: users.name,
    })
    .from(feeds)
    .leftJoin(users, eq(users.id, feeds.userId)); 

  return allFeeds;
}
export async function getFeedByUrl(url: string) {
  const [feed] = await db
    .select()
    .from(feeds)
    .where(eq(feeds.url, url));

  return feed || null;
}
export async function markFeedFetched(feedId: string) {
  await db
    .update(feeds)
    .set({
      lastFetchedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(feeds.id, feedId));
}
export async function getNextFeedToFetch() {
  const [feed] = await db
    .select()
    .from(feeds)
    .orderBy(sql`last_fetched_at NULLS FIRST`)
    .limit(1);

  return feed;
}
