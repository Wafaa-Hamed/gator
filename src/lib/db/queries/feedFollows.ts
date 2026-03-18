import { db } from "..";
import { feedFollows, feeds, users } from "../schema.js";
import { eq } from "drizzle-orm";

export async function createFeedFollow(userId: string, feedId: string) {
  const [result] = await db
    .insert(feedFollows)
    .values({ userId, feedId })
    .onConflictDoNothing()
    .returning({
      userId: feedFollows.userId,
      feedId: feedFollows.feedId,
    });
  return result;
}

export async function getFeedFollowsForUser(userId: string) {
  const follows = await db
    .select({
      feedName: feeds.name,
      feedUrl: feeds.url,
      userName: users.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(feedFollows.userId, userId));

  return follows;
}
export async function deleteFeedFollow(userId: string, feedId: string) {
  await db.delete(feedFollows)
    .where(eq(feedFollows.userId, userId))
    .where(eq(feedFollows.feedId,feedId));
}
