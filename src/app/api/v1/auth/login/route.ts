import { connectToDatabase } from "@/lib/mongodb";
import { authenticateLoginUser } from "@/lib/login-authentication";
import {
  LoginRateLimitConfigError,
  RateLimitDatabaseError,
  reserveLoginAttempt,
} from "@/lib/login-rate-limit";
import {
  AUTH_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/session";
import { userLoginSchema } from "@/lib/validation/user";
import { LoginRateLimit } from "@/models/LoginRateLimit";
import { User } from "@/models/User";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import mongoose from "mongoose";

export const runtime = "nodejs";

function errorResponse(status: number, message: string) {
  return NextResponse.json({ status: "error", message }, { status });
}

type LoginStage =
  | "DATABASE_CONNECTION"
  | "RATE_LIMIT"
  | "USER_LOOKUP"
  | "PASSWORD_VERIFICATION"
  | "SESSION_CREATION";

type LoginErrorCategory =
  | "JWT_SECRET_INVALID"
  | "LOGIN_RATE_LIMIT_CONFIG_INVALID"
  | "RATE_LIMIT_DATABASE_ERROR"
  | "PASSWORD_VERIFICATION_ERROR"
  | "SESSION_CREATION_ERROR"
  | "UNKNOWN_LOGIN_ERROR";

function getLoginErrorCategory(error: unknown, stage: LoginStage): LoginErrorCategory {
  if (error instanceof LoginRateLimitConfigError) {
    return "LOGIN_RATE_LIMIT_CONFIG_INVALID";
  }
  if (error instanceof RateLimitDatabaseError) {
    return "RATE_LIMIT_DATABASE_ERROR";
  }
  if (error instanceof ZodError && (stage === "RATE_LIMIT" || stage === "SESSION_CREATION")) {
    return "JWT_SECRET_INVALID";
  }
  if (stage === "PASSWORD_VERIFICATION") {
    return "PASSWORD_VERIFICATION_ERROR";
  }
  if (stage === "SESSION_CREATION") {
    return "SESSION_CREATION_ERROR";
  }
  return "UNKNOWN_LOGIN_ERROR";
}

const SAFE_ERROR_NAMES = new Set([
  "MongoServerError", "MongoNetworkError", "MongoServerSelectionError", "MongoParseError",
  "MongoSystemError", "MongoTimeoutError", "MongooseError", "ValidationError", "CastError", "Error",
]);

function causeChain(error: unknown) {
  const chain: object[] = [];
  let current: unknown = error;
  for (let depth = 0; depth < 3 && typeof current === "object" && current !== null; depth += 1) {
    chain.push(current);
    current = "cause" in current ? current.cause : undefined;
  }
  return chain;
}

function safeErrorName(error: object | undefined) {
  if (!error || !("name" in error) || typeof error.name !== "string") return "UnknownError";
  return SAFE_ERROR_NAMES.has(error.name) ? error.name : "OtherError";
}

function safeMongoDiagnostic(error: unknown) {
  const chain = causeChain(error);
  const hasCode = (code: number) => chain.some((item) => "code" in item && item.code === code);
  const codeSource = chain.find((item) => "code" in item && typeof item.code === "number" && Number.isSafeInteger(item.code));
  const codeNameSource = chain.find((item) => "codeName" in item && typeof item.codeName === "string" && /^[A-Za-z0-9_]{1,64}$/.test(item.codeName));
  const codeName = codeNameSource && "codeName" in codeNameSource ? codeNameSource.codeName as string : undefined;
  const networkError = chain.some((item) => "name" in item && typeof item.name === "string" && ["MongoNetworkError", "MongoServerSelectionError", "MongoTimeoutError"].includes(item.name));
  const validationError = chain.some((item) => item instanceof mongoose.Error.ValidationError || item instanceof mongoose.Error.CastError);
  let underlyingCategory = "UNEXPECTED_APPLICATION_ERROR";
  if (hasCode(13) || codeName === "Unauthorized") underlyingCategory = "DATABASE_AUTHORIZATION";
  else if (hasCode(18) || codeName === "AuthenticationFailed") underlyingCategory = "DATABASE_AUTHENTICATION";
  else if (hasCode(26) || codeName === "NamespaceNotFound") underlyingCategory = "MISSING_COLLECTION";
  else if (hasCode(121) || validationError) underlyingCategory = "QUERY_VALIDATION";
  else if (hasCode(11000) || codeName === "DuplicateKey") underlyingCategory = "DUPLICATE_KEY_CONFLICT";
  else if (networkError) underlyingCategory = "TIMEOUT_OR_NETWORK";
  return {
    underlyingCategory,
    underlyingErrorClass: safeErrorName(chain.find((item) => "name" in item && typeof item.name === "string" && SAFE_ERROR_NAMES.has(item.name)) ?? chain[0]),
    ...(codeSource && "code" in codeSource ? { mongoCode: codeSource.code as number } : {}),
    ...(codeName ? { mongoCodeName: codeName } : {}),
  };
}

function safeRuntimeDatabaseName() {
  const name = mongoose.connection.name;
  return typeof name === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(name) ? name : "unknown";
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "Request body must be valid JSON.");
  }

  const result = userLoginSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        status: "error",
        message: "Invalid login data.",
        errors: result.error.issues.map(({ path, message }) => ({
          field: path.join("."),
          message,
        })),
      },
      { status: 400 },
    );
  }

  let stage: LoginStage = "DATABASE_CONNECTION";

  try {
    await connectToDatabase();

    stage = "RATE_LIMIT";
    const attempt = await reserveLoginAttempt(result.data.email, request.headers);

    if (!attempt.allowed) {
      return errorResponse(429, "Too many login attempts. Please try again later.");
    }

    stage = "USER_LOOKUP";
    const user = await User.findOne({ email: result.data.email }).select(
      "+passwordHash",
    );

    stage = "PASSWORD_VERIFICATION";
    const authenticatedUser = await authenticateLoginUser(user, result.data.password);

    if (!authenticatedUser) {
      return errorResponse(401, "Email or password is incorrect.");
    }

    stage = "RATE_LIMIT";
    await attempt.release();

    stage = "SESSION_CREATION";
    const token = await createSessionToken(authenticatedUser._id.toString());
    const response = NextResponse.json({
      status: "success",
      message: "Login successful.",
      data: {
        user: {
          id: authenticatedUser._id.toString(),
          name: authenticatedUser.name,
          email: authenticatedUser.email,
          role: authenticatedUser.role,
          status: authenticatedUser.status,
        },
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      ...getSessionCookieOptions(),
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return response;
  } catch (error: unknown) {
    if (process.env.NODE_ENV === "development") {
      const diagnostic: {
        category: LoginErrorCategory;
        stage: LoginStage;
        operation: "RESERVE" | "RELEASE" | "UNKNOWN";
        connectionReadyState: number;
        runtimeDatabaseName: string;
        loginRateLimitCollection: string;
        underlyingCategory: string;
        underlyingErrorClass: string;
        mongoCode?: number;
        mongoCodeName?: string;
      } = {
        category: getLoginErrorCategory(error, stage),
        stage,
        operation: error instanceof RateLimitDatabaseError ? error.operation : "UNKNOWN",
        connectionReadyState: mongoose.connection.readyState,
        runtimeDatabaseName: safeRuntimeDatabaseName(),
        loginRateLimitCollection: LoginRateLimit.collection.collectionName,
        ...safeMongoDiagnostic(error),
      };

      console.error("[auth:login] request failed", diagnostic);
    }
    return errorResponse(500, "Login could not be completed.");
  }
}
