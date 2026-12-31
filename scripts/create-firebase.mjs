import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";

const project = "aaram-living-" + randomBytes(4).toString("hex");
const commands = [
  ...(process.argv.includes("--login") ? [["login", "--reauth"]] : []),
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

for (const args of commands) {
  if (args[0] === "projects:create") console.log("Requested project ID", project);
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
    if (args[0] === "login") {
      console.error("Sign-in failed. No project creation was attempted.");
      process.exit(1);
    }
    console.error(
      "Stopped. Check the project ID above before retrying. If it exists, resume with the remaining commands in README.md.",
    );
    process.exit(1);
  }
}
