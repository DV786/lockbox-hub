import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import {
  auditLogs,
  emailVerificationTokens,
  passwordResetTokens,
  rateLimits,
  sessions,
  users,
  vaultItems,
} from "@/lib/db/schema";

const columns = (table: Parameters<typeof getTableConfig>[0]) =>
  getTableConfig(table).columns.map((c) => c.name);

describe("database schema (docs/V1/DESIGN.md section 3)", () => {
  it("has the seven tables", () => {
    const names = [users, sessions, vaultItems, passwordResetTokens, emailVerificationTokens, auditLogs, rateLimits].map(
      (t) => getTableConfig(t).name,
    );
    expect(names).toEqual([
      "users",
      "sessions",
      "vault_items",
      "password_reset_tokens",
      "email_verification_tokens",
      "audit_logs",
      "rate_limits",
    ]);
  });

  it("users has the key material columns and no plain password column", () => {
    const cols = columns(users);
    for (const c of ["auth_hash", "kdf_salt", "kdf_params", "wrapped_vault_key", "session_timeout", "theme"]) {
      expect(cols).toContain(c);
    }
    expect(cols).not.toContain("password");
    expect(cols).not.toContain("master_key");
  });

  it("vault_items stores only ciphertext and an iv", () => {
    expect(columns(vaultItems)).toEqual(
      expect.arrayContaining(["encrypted_payload", "iv", "version", "user_id"]),
    );
    expect(columns(vaultItems)).not.toContain("password");
  });

  it("child tables cascade on user delete", () => {
    for (const table of [sessions, vaultItems, passwordResetTokens, emailVerificationTokens]) {
      const fks = getTableConfig(table).foreignKeys.map((fk) => fk.onDelete);
      expect(fks).toEqual(["cascade"]);
    }
  });

  it("stores token hashes as unique values", () => {
    for (const table of [sessions, passwordResetTokens, emailVerificationTokens]) {
      const col = getTableConfig(table).columns.find((c) => c.name === "token_hash");
      expect(col?.isUnique).toBe(true);
    }
  });

  it("audit_logs.item_id has no foreign key, and user_id is nullable", () => {
    const cfg = getTableConfig(auditLogs);
    expect(cfg.foreignKeys).toHaveLength(1);
    expect(cfg.foreignKeys[0].reference().columns.map((c) => c.name)).toEqual(["user_id"]);
    expect(cfg.columns.find((c) => c.name === "user_id")?.notNull).toBe(false);
    expect(cfg.columns.find((c) => c.name === "item_id")?.notNull).toBe(false);
  });

  it("users.email is unique and has the lowercase check", () => {
    const cfg = getTableConfig(users);
    expect(cfg.columns.find((c) => c.name === "email")?.isUnique).toBe(true);
    expect(cfg.checks.map((c) => c.name)).toContain("users_email_lowercase");
  });
});
