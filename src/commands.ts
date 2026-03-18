import { setUser,readConfig ,getCurrentUser  } from "./config.js";
import { createUser, getUserByName ,resetUsers,getUsersl } from "./lib/db/queries/users.js";
import { fetchFeed } from "./lib/rss/fetchFeed.js";
import { users } from "./lib/db/schema.js";
import { createFeed, printFeed,getAllFeeds ,getFeedByUrl } from "./lib/db/queries/feeds.js"
import { createFeedFollow, getFeedFollowsForUser,deleteFeedFollow } from "./lib/db/queries/feedFollows.js";
import { fetchFeed } from "./lib/rss/fetchFeed.js";
import { getNextFeedToFetch, markFeedFetched } from "./lib/db/queries/feeds.js";
import { createPost,getPostsForUser } from "./lib/db/queries/posts";



export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;
export type CommandsRegistry = Record<string, CommandHandler>;
export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>


export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler
) {
  registry[cmdName] = handler;
}

export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
) {
  const handler = registry[cmdName];
  if (!handler) {
    console.error(`Error: Command "${cmdName}" not found`);
    process.exit(1);
  }
  await handler(cmdName, ...args);
}


export async function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    console.error(`Error: ${cmdName} expects a username as argument`);
    process.exit(1);
  }

  const username = args[0];

  const existing = await getUserByName(username);
  if (!existing) {
    console.error(`Error: User "${username}" does not exist`);
    process.exit(1);
  }

  await setUser(username);
  console.log(`User set to: ${username}`);
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    console.error(`Error: ${cmdName} expects a username as argument`);
    process.exit(1);
  }

  const username = args[0];

  const existing = await getUserByName(username);
  if (existing) {
    console.error(`Error: User "${username}" already exists`);
    process.exit(1);
  }

  const user = await createUser(username);
  await setUser(username); 

  console.log(`User created:`, user);
}
export async function handlerReset(cmdName: string) {
  try {
    await resetUsers();
    console.log("Database has been reset successfully.");
    process.exit(0);
  } catch (err: any) {
    console.error("Error resetting database:", err.message);
    process.exit(1);
  }
}

export async function handlerUsers(cmdName: string) {
  try {
    const allUsers = await getUsers();       
    const config = readConfig();             
    const currentUser = config.currentUserName;

    allUsers.forEach((user) => {
      if (user.name === currentUser) {
        console.log(`* ${user.name} (current)`);
      } else {
        console.log(`* ${user.name}`);
      }
    });

    process.exit(0);
  } catch (err: any) {
    console.error("Error fetching users:", err.message);
    process.exit(1);
  }
}

export async function handlerAgg(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    console.error(`Error: ${cmdName} expects a time_between_reqs argument`);
    process.exit(1);
  }

  const durationStr = args[0];
  const timeBetweenRequests = parseDuration(durationStr);

  console.log(`Collecting feeds every ${durationStr}`);

 
  await scrapeFeeds().catch(err => console.error(err));

  const interval = setInterval(() => {
    scrapeFeeds().catch(err => console.error(err));
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("\nShutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}
export async function handlerAddFeed(cmdName: string, user: User, ...args: string[]) {
  if (args.length < 2) {
    console.error(`Error: ${cmdName} expects 2 arguments: <name> <url>`);
    process.exit(1);
  }

  const [name, url] = args;

  const feed = await createFeed(name, url, user.id);
  printFeed(feed, user);

  await createFeedFollow(user.id, feed.id);

  console.log(`User "${user.name}" automatically follows "${feed.name}"`);
}

export async function handlerFeeds(cmdName: string, ...args: string[]) {
  const feeds = await getAllFeeds();

  if (feeds.length === 0) {
    console.log("No feeds found.");
    return;
  }

  feeds.forEach(f => {
    console.log(`* ${f.feedName} (${f.feedUrl}) - added by ${f.userName}`);
  });
}

export async function handlerFollow(cmdName: string, user: User, ...args: string[]) {
  if (args.length === 0) {
    console.error(`Error: ${cmdName} expects a feed URL as argument`);
    process.exit(1);
  }

  const url = args[0];
  const feed = await getFeedByUrl(url);

  if (!feed) {
    console.error(`Error: Feed with URL "${url}" not found`);
    process.exit(1);
  }

  await createFeedFollow(user.id, feed.id);

  console.log(`User "${user.name}" is now following "${feed.name}"`);
}
export async function handlerFollowing(cmdName: string, ...args: string[]) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    console.error("Error: No user logged in");
    process.exit(1);
  }

  const follows = await getFeedFollowsForUser(currentUser.id);

  if (follows.length === 0) {
    console.log("You are not following any feeds.");
    return;
  }

  follows.forEach(f => {
    console.log(`* ${f.feedName} (${f.feedUrl})`);
  });
}


export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
  return async function(cmdName: string, ...args: string[]) {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      console.error("Error: No user logged in");
      process.exit(1);
    }

    await handler(cmdName, currentUser, ...args);
  };
}

export async function handlerUnfollow(cmdName: string, user: User, ...args: string[]) {
  if (args.length === 0) {
    console.error(`Error: ${cmdName} expects a feed URL as argument`);
    process.exit(1);
  }

  const url = args[0];

  const feed = await getFeedByUrl(url);
  if (!feed) {
    console.error(`Error: Feed with URL "${url}" not found`);
    process.exit(1);
  }

  await deleteFeedFollow(user.id, feed.id);

  console.log(`User "${user.name}" has unfollowed "${feed.name}"`);
}

export async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) return;

  console.log(`Fetching feed: ${feed.name} (${feed.url})`);
  const rssFeed = await fetchFeed(feed.url);

  if (!rssFeed?.channel?.item || rssFeed.channel.item.length === 0) {
    console.log(`No posts found for feed: ${feed.name}`);
    await markFeedFetched(feed.id);
    return;
  }

  for (const item of rssFeed.channel.item) {
    try {
      await createPost({
        title: item.title,
        url: item.link,
        description: item.description,
        publishedAt: new Date(item.pubDate),
        feedId: feed.id
      });
      console.log(`Saved post: ${item.title}`);
    } catch (err) {
      if (err.code === "23505") {
        // تكرار URL
        console.log(`Post already exists: ${item.title}`);
      } else {
        console.error(err);
      }
    }
  }

  await markFeedFetched(feed.id);
} 
export function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);

  if (!match) throw new Error(`Invalid duration: ${durationStr}`);

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case "ms": return value;
    case "s": return value * 1000;
    case "m": return value * 60 * 1000;
    case "h": return value * 60 * 60 * 1000;
    default: throw new Error(`Unknown unit: ${unit}`);
  }

}


export async function handlerBrowse(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const limit = args[0] ? parseInt(args[0]) : 2;

  const posts = await getPostsForUser(user.id, limit);

  if (posts.length === 0) {
    console.log("No posts found for your feeds.");
    return;
  }

  for (const post of posts) {
    console.log(`- ${post.title} (${post.feedName})`);
    console.log(`  ${post.url}`);
    console.log(`  Published: ${post.publishedAt}`);
    console.log(`  Description: ${post.description}`);
    console.log("");
  }
}
