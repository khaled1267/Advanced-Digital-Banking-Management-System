export const DEMO_DATABASE = "banking_management_demo";
export const DEMO_SEED_CONFIRMATION = "CREATE_NORTHSTAR_DEMO_ACCOUNTS";

type DemoSeedEnvironment = {
  NODE_ENV?: string;
  MONGODB_DEMO_DATABASE?: string;
  DEMO_SEED_CONFIRMATION?: string;
  MONGODB_DEMO_URI?: string;
  DEMO_ADMIN_PASSWORD?: string;
  DEMO_STAFF_PASSWORD?: string;
  DEMO_CUSTOMER_PASSWORD?: string;
};

export function assertSafeDemoSeedEnvironment(env: DemoSeedEnvironment) {
  if (env.NODE_ENV === "production") {
    throw new Error("Demo seeding is disabled when NODE_ENV is production.");
  }

  if (env.MONGODB_DEMO_DATABASE !== DEMO_DATABASE) {
    throw new Error(`Set MONGODB_DEMO_DATABASE exactly to ${DEMO_DATABASE} to seed demo accounts.`);
  }

  if (env.DEMO_SEED_CONFIRMATION !== DEMO_SEED_CONFIRMATION) {
    throw new Error(`Set DEMO_SEED_CONFIRMATION=${DEMO_SEED_CONFIRMATION} to confirm the demo seed.`);
  }

  if (!env.MONGODB_DEMO_URI) {
    throw new Error("Set MONGODB_DEMO_URI to the MongoDB deployment reserved for demo data.");
  }

  const passwords = [env.DEMO_ADMIN_PASSWORD, env.DEMO_STAFF_PASSWORD, env.DEMO_CUSTOMER_PASSWORD];
  if (passwords.some((password) => !password || password.length < 12 || password.length > 128)) {
    throw new Error("Set a separate 12-128 character password for each demo role before seeding.");
  }
  if (new Set(passwords).size !== passwords.length) {
    throw new Error("Use a different password for each demo role.");
  }
}
