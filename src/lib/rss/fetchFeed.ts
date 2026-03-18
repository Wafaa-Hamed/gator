 
import { XMLParser } from "fast-xml-parser";
import { RSSFeed, RSSItem } from "./types.js";

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  
  const res = await fetch(feedURL, {
    headers: { "User-Agent": "gator" },
  });
  const xmlText = await res.text();

  const parser = new XMLParser({ ignoreAttributes: false });
  const parsed = parser.parse(xmlText);

  if (!parsed.rss || !parsed.rss.channel) {
    throw new Error("Invalid RSS feed: channel not found");
  }

  const channel = parsed.rss.channel;

  let items: RSSItem[] = [];
  if (channel.item) {
    if (Array.isArray(channel.item)) {
      items = channel.item
        .map((i: any) => ({
          title: i.title,
          link: i.link,
          description: i.description,
          pubDate: i.pubDate,
        }))
        .filter((i) => i.title && i.link && i.description && i.pubDate);
    } else if (typeof channel.item === "object") {
      const i = channel.item;
      if (i.title && i.link && i.description && i.pubDate) {
        items = [
          {
            title: i.title,
            link: i.link,
            description: i.description,
            pubDate: i.pubDate,
          },
        ];
      }
    }
  }

  return {
    channel: {
      title: channel.title,
      link: channel.link,
      description: channel.description,
      item: items,
    },
  };
}
