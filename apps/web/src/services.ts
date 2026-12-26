import { createPrismaClient } from "@ghub/db";

import { ENV } from "./env.server";

export const db = createPrismaClient(ENV);
