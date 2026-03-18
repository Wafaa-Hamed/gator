import fs from "fs";
import os from "os";
import path from "path";
import { users } from "./lib/db/schema.js";
import {db}  from "./lib/db/index.js";
import { eq } from "drizzle-orm";


export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

function getConfigFilePath(): string {
  return path.join(os.homedir(), ".gatorconfig.json");
}

function writeConfig(cfg: Config): void {
  const raw = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName || null,
  };
  fs.writeFileSync(getConfigFilePath(), JSON.stringify(raw, null, 2), "utf-8");
}

function validateConfig(rawConfig: any): Config {
  if (!rawConfig.db_url || typeof rawConfig.db_url !== "string") {
    throw new Error("Invalid config file: db_url missing or not a string");
  }
  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name || undefined,
  };
}

export function readConfig(): Config {
  const raw = fs.readFileSync(getConfigFilePath(), "utf-8");
  const parsed = JSON.parse(raw);
  return validateConfig(parsed);
}
export function setUser(name: string): void {
  const cfg = readConfig();
  cfg.currentUserName = name;
  writeConfig(cfg);
}
export async function getCurrentUser() {
  const cfg = readConfig();
  if (!cfg.currentUserName) {
    return null;
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.name, cfg.currentUserName)); 

  return user || null;
}
