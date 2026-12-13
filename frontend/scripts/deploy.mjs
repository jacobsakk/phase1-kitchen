// Puts the built site (dist/) on the gh-pages branch, which GitHub Pages serves. Run with: npm run deploy
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const dist = resolve("dist");
const index = resolve("node_modules/.deploy-index");
const auth = ["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential"];
const env = { ...process.env, GIT_INDEX_FILE: index, GIT_WORK_TREE: dist, GIT_DIR: resolve("../.git") };
const git = (...args) => execFileSync("git", args, { env, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();

writeFileSync(`${dist}/.nojekyll`, "");
rmSync(index, { force: true });
git("-c", "core.autocrlf=false", "add", "-A", "-f", ".");
const tree = git("write-tree");
let parent = [];
if (git(...auth, "ls-remote", "origin", "refs/heads/gh-pages")) {
  git(...auth, "fetch", "-q", "origin", "gh-pages");
  parent = ["-p", git("rev-parse", "FETCH_HEAD")];
}
const commit = git("commit-tree", tree, ...parent, "-m", "Publish site");
git(...auth, "push", "-q", "origin", `${commit}:refs/heads/gh-pages`);
rmSync(index, { force: true });
console.log("Published. GitHub takes a minute or two to show it.");
