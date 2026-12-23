import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { clientEnv } from "@/lib/env";
import { mongoClient, mongoDb } from "@/lib/mongodb";
import { serverEnv } from "@/lib/server-env";

const hasGoogleCredentials = Boolean(
  serverEnv.GOOGLE_CLIENT_ID && serverEnv.GOOGLE_CLIENT_SECRET
);

export const auth = betterAuth({
  secret: serverEnv.BETTER_AUTH_SECRET,
  baseURL: serverEnv.BETTER_AUTH_URL,
  trustedOrigins: [clientEnv.NEXT_PUBLIC_APP_URL, serverEnv.BETTER_AUTH_URL],
  database: mongodbAdapter(mongoDb, {
    client: mongoClient,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    minPasswordLength: 6,
  },
  ...(hasGoogleCredentials
    ? {
        socialProviders: {
          google: {
            clientId: serverEnv.GOOGLE_CLIENT_ID as string,
            clientSecret: serverEnv.GOOGLE_CLIENT_SECRET as string,
          },
        },
      }
    : {}),
  session: {
    cookieCache: {
      enabled: false,
    },
  },
  account: {
    accountLinking: {
      disableImplicitLinking: true,
    },
  },
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "BUYER",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "ACTIVE",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return {
            data: {
              ...user,
              role: "BUYER",
              status: "ACTIVE",
            },
          };
        },
      },
    },
  },
  plugins: [nextCookies()],
});