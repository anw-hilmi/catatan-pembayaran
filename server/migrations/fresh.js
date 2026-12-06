import pool from "../src/config/database.js";
import { execSync } from "node:child_process";

await pool.query(
  "DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO postgres; GRANT ALL ON SCHEMA public TO public;",
);
await pool.end();

execSync("npm run migrate:up && npm run seed", { stdio: "inherit" });
