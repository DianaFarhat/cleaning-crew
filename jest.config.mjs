import nextJest from "next/jest.js";

// Lets Jest understand your Next.js + TypeScript code
const createJestConfig = nextJest({ dir: "./" });

export default createJestConfig({
  testEnvironment: "node", // API code, no browser
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" }, // makes "@/..." imports work
});