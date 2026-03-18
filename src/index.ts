import { readConfig, setUser } from "./config.js";
import { CommandsRegistry, registerCommand, runCommand } from "./commands.js";
import {handlerFollow,handlerFollowing,middlewareLoggedIn, handlerLogin, handlerBrowse  ,handlerRegister,handlerReset ,handlerUsers ,handlerAgg ,handlerAddFeed,handlerFeeds,handlerUnfollow } from "./commands.js";

async function main() {
  const registry: CommandsRegistry = {};
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "feeds", handlerFeeds);
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));
  registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "browse",middlewareLoggedIn( handlerBrowse));

 const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("Error: No command provided");
    process.exit(1);
  }
    if (args.length === 0) {
    console.error("Error: No command provided");
    process.exit(1);
  }

const [cmdName, ...cmdArgs] = args;
try {
  await runCommand(registry, cmdName, ...cmdArgs);
   process.exit(0);
  } catch (err: any) {
    console.error("Error:", err.message);
    process.exit(1);
  }
}

main();
