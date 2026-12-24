-- Records when a person accepts the Terms & Privacy Policy during onboarding.
ALTER TABLE "User" ADD COLUMN "termsAcceptedAt" TIMESTAMP(3);
