import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export function publishedPosts() {
  const json = execFileSync("bundle", ["exec", "ruby", "scripts/list-posts.rb"], {
    cwd: fileURLToPath(new URL("../", import.meta.url)),
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(json);
}
