// Runs before every Jest test file.
// Tests build their own Express app and therefore never execute dotenv.config()
// from index.js. The production middleware verifies with process.env.JWT_SECRET,
// so the test process must define it explicitly instead of relying on a
// hard-coded fallback in production code or on a developer's local .env.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-jwt-secret';
