import type { AuthSession } from "./auth.js";

export type AppEnv = {
  Variables: {
    session: AuthSession;
  };
};
