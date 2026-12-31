import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";

const project = "aaram-living-" + randomBytes(4).toString("hex");
const commands = [
  ["projects:create", project, "--display-name", "Aaram Living"],
  [
    "firestore:databases:create",
    "(default)",
    "--location",
    "asia-south1",
    "--project",
    project,
  ],
  ["deploy", "--only", "firestore:rules", "--project", project],
];
const preview = process.argv.includes("--dry-run");
console.log("New Firebase project ID", project);
for (const args of commands) {
  console.log("firebase", args.map((a) => JSON.stringify(a)).join(" "));
  if (preview) continue;
  try {
    if (process.platform === "win32") {
      execFileSync(
        "cmd.exe",
        [
          "/d",
          "/s",
          "/c",
          '"firebase ' + args.map((a) => JSON.stringify(a)).join(" ") + '"',
        ],
        { stdio: "inherit", windowsVerbatimArguments: true },
      );
    } else {
      execFileSync("firebase", args, { stdio: "inherit" });
    }
  } catch {
    console.error(
      "Stopped. Check the project ID above before retrying. If it exists, resume with the remaining commands in README.md.",
    );
    process.exit(1);
  }
}
