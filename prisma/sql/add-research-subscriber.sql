-- Additive create for research update addresses.
-- Apply with `npx prisma db push` (the repo's schema path). This file is the
-- same create, kept so review can see it adds a table and nothing else.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS "ResearchSubscriber" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "source" TEXT NOT NULL DEFAULT 'homepage',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResearchSubscriber_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ResearchSubscriber_email_key" ON "ResearchSubscriber"("email");
