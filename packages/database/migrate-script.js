const { execSync } = require("child_process");
const path = require("path");

// Set up environment
process.env.TS_NODE_PROJECT = path.join(__dirname, "tsconfig.json");

try {
  console.log("🔄 Running migrations with full TypeScript support...");

  const command = `npx ts-node --project tsconfig.json --transpile-only node_modules/.bin/typeorm migration:run -d src/config/typeorm.js`;

  execSync(command, {
    stdio: "inherit",
    cwd: __dirname,
  });

  console.log("✅ Migrations completed successfully!");
} catch (error) {
  console.error("❌ Migration failed:", error.message);
  process.exit(1);
}
