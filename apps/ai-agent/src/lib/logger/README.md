# Logger Documentation

A high-performance logging service built with Pino for your AI agent application.

## Quick Start

```typescript
import { logger, createLogger } from "@/lib/logger";

// Basic logging
logger.info("Application started");
logger.debug("Debug info", { userId: "123" });
logger.warn("Warning message");
logger.error("Error occurred", { error: "db_connection_failed" });
```

## Module-Specific Loggers

```typescript
import { createLogger } from "@/lib/logger";

const authLogger = createLogger("auth");
const apiLogger = createLogger("api");
const dbLogger = createLogger("database");

authLogger.info("User authenticated", { userId: "123", method: "password" });
apiLogger.info("API request", { endpoint: "/api/users", method: "GET" });
dbLogger.debug("Database query", { query: "SELECT * FROM users" });
```

## Enhanced Logger with Context

```typescript
import { createEnhancedLogger } from "@/lib/logger";

const logger = createEnhancedLogger({
  module: "user-service",
  requestId: "req-123",
  userId: "user-456",
});

logger.info("User profile updated", { profileId: "789" });
logger.logPerformance("profile_update", 150, { userId: "user-456" });
```

## Pre-configured Loggers

```typescript
import { createAuthLogger, createApiLogger, createDbLogger, createMailLogger } from "@/lib/logger";

const authLogger = createAuthLogger("req-123", "user-456");
const apiLogger = createApiLogger("req-123");
const dbLogger = createDbLogger();
const mailLogger = createMailLogger();

// Auth logging
authLogger.logAuthentication("user-456", "password", true);

// API logging
apiLogger.logApiCall("/api/users", "GET", 200, 45);

// Database logging
dbLogger.logDatabaseQuery("SELECT * FROM users WHERE id = ?", ["user-456"], 12);

// Mail logging
mailLogger.logMailSent("user@example.com", "Welcome", "welcome-email");
```

## Error Handling

```typescript
import { logError } from "@/lib/logger";

try {
  // Some operation that might fail
  throw new Error("Database connection failed");
} catch (error) {
  logError(error as Error, {
    userId: "user-123",
    operation: "database_operation",
  });
}
```

## Performance Monitoring

```typescript
import { logPerformance } from "@/lib/logger";

const startTime = Date.now();
// ... your operation
const duration = Date.now() - startTime;

logPerformance("user_profile_update", duration, {
  userId: "user-123",
  fieldsUpdated: ["email", "name"],
});
```

## Security Events

```typescript
import { logSecurityEvent } from "@/lib/logger";

logSecurityEvent("failed_login_attempt", {
  ip: "192.168.1.1",
  userAgent: "Mozilla/5.0...",
  reason: "invalid_password",
  userId: "user-123",
});
```

## Database Query Logging

```typescript
import { logDatabaseQuery } from "@/lib/logger";

const startTime = Date.now();
const result = await db.query("SELECT * FROM users WHERE id = ?", [userId]);
const duration = Date.now() - startTime;

logDatabaseQuery("SELECT * FROM users WHERE id = ?", [userId], duration);
```

## Mail Logging

```typescript
import { logMailSent, logMailError } from "@/lib/logger";

try {
  await sendEmail(to, subject, template);
  logMailSent(to, subject, template);
} catch (error) {
  logMailError(error, to, subject);
}
```

## HTTP Request Logging (Middleware)

```typescript
// middleware.ts
import { loggingMiddleware } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  return loggingMiddleware(request, async () => {
    // Your middleware logic here
    return NextResponse.next();
  });
}
```

## Environment Configuration

```bash
# .env.local
LOG_LEVEL=info
BETTER_STACK_SOURCE_TOKEN=your_token_here
BETTER_STACK_URL=https://in.logs.betterstack.com
```

## Log Levels

- **debug**: Detailed debugging information
- **info**: General information about application flow
- **warn**: Warning messages for potentially harmful situations
- **error**: Error events that might still allow the application to continue
- **fatal**: Very severe error events that will likely lead to application failure

## Development vs Production

- **Development**: Pretty-printed logs with colors
- **Production**: Structured JSON logs with Better Stack integration (if configured)

## Security Features

The logger automatically redacts sensitive information:

- Passwords
- Tokens
- API keys
- Authorization headers
- Cookies

## Child Loggers

```typescript
import { createEnhancedLogger } from "@/lib/logger";

const baseLogger = createEnhancedLogger({ module: "payment-service" });
const paymentLogger = baseLogger.child({
  paymentId: "pay-123",
  amount: 99.99,
  currency: "USD",
});

paymentLogger.info("Payment processed successfully");
```

## Context Management

```typescript
import { createEnhancedLogger } from "@/lib/logger";

const logger = createEnhancedLogger({ module: "order-service" });

// Set context for the current request
logger.setContext({
  requestId: "req-456",
  userId: "user-789",
});

logger.info("Order created", { orderId: "ord-123" });

// Update context
logger.setContext({ orderId: "ord-123" });
logger.info("Order status updated", { status: "shipped" });
```
