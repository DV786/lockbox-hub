// Drizzle table definitions. Source: docs/V1/DESIGN.md section 3.
// All sensitive vault data is stored encrypted: the server only holds ciphertext and hashes.
import { sql } from "drizzle-orm";
import {
  check,
  customType,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// Postgres bytea, returned as a Node Buffer.
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

export const sessionTimeoutEnum = pgEnum("session_timeout", ["1h", "1d"]);
export const themeEnum = pgEnum("theme", ["dark", "light"]);
export const auditEventTypeEnum = pgEnum("audit_event_type", [
  "login_success",
  "login_failure",
  "password_viewed",
  "password_copied",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Stored lowercase; the check below makes the database enforce it.
    email: text("email").notNull().unique(),
    emailVerifiedAt: timestamptz("email_verified_at"),
    // Argon2id hash of the auth key (never the master password or master key).
    authHash: text("auth_hash").notNull(),
    kdfSalt: bytea("kdf_salt").notNull(),
    // Argon2id cost settings, stored per user so they can be raised later.
    kdfParams: text("kdf_params").notNull(),
    // Vault key encrypted with the wrap key (AES-256-GCM).
    wrappedVaultKey: bytea("wrapped_vault_key").notNull(),
    sessionTimeout: sessionTimeoutEnum("session_timeout").notNull().default("1d"),
    theme: themeEnum("theme").notNull().default("dark"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [check("users_email_lowercase", sql`${t.email} = lower(${t.email})`)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // Hash of the session token. The token itself is only in the cookie.
    tokenHash: text("token_hash").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    lastSeenAt: timestamptz("last_seen_at").notNull().defaultNow(),
    expiresAt: timestamptz("expires_at").notNull(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
);

export const vaultItems = pgTable(
  "vault_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // Encrypted JSON: name, url, username, password.
    encryptedPayload: bytea("encrypted_payload").notNull(),
    // AES-GCM nonce, fresh for every save.
    iv: bytea("iv").notNull(),
    // For future format changes.
    version: integer("version").notNull().default(1),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
    updatedAt: timestamptz("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("vault_items_user_id_idx").on(t.userId)],
);

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    // Set by the app to 30 minutes after creation.
    expiresAt: timestamptz("expires_at").notNull(),
    usedAt: timestamptz("used_at"),
  },
  (t) => [index("password_reset_tokens_user_id_idx").on(t.userId)],
);

export const emailVerificationTokens = pgTable(
  "email_verification_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    // Set by the app to 24 hours after creation.
    expiresAt: timestamptz("expires_at").notNull(),
    usedAt: timestamptz("used_at"),
  },
  (t) => [index("email_verification_tokens_user_id_idx").on(t.userId)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Null for a failed login with an unknown email.
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    eventType: auditEventTypeEnum("event_type").notNull(),
    // Plain uuid, no foreign key: items are hard-deleted but their history stays.
    itemId: uuid("item_id"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("audit_logs_created_at_idx").on(t.createdAt),
    // The activity page lists one user's events, newest first.
    index("audit_logs_user_id_created_at_idx").on(t.userId, t.createdAt),
  ],
);

// Request counters for the rate limit (docs/V1/DESIGN.md section 4.7).
export const rateLimits = pgTable("rate_limits", {
  // Rule name and a hash of the email or IP address, never the value itself.
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamptz("reset_at").notNull(),
});
