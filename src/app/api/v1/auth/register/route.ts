import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { RateLimitDatabaseError, reserveRegistrationAttempt } from "@/lib/login-rate-limit";
import { userRegistrationSchema } from "@/lib/validation/user";
import { User } from "@/models/User";

export const runtime = "nodejs";

const MAX_REGISTRATION_BODY_BYTES = 2_048;
const REGISTRATION_ACKNOWLEDGEMENT =
  "If a demo account can be created, you can sign in. If you already have an account, use the sign-in page.";

type BodyReadResult =
  | { ok: true; body: unknown }
  | { ok: false; status: 400 | 413; message: string };

async function readLimitedJsonBody(request: Request): Promise<BodyReadResult> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength) || Number(contentLength) > MAX_REGISTRATION_BODY_BYTES) {
      return { ok: false, status: 413, message: "Registration request is too large." };
    }
  }

  if (!request.body) {
    return { ok: false, status: 400, message: "Request body must be valid JSON." };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_REGISTRATION_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413, message: "Registration request is too large." };
      }
      chunks.push(value);
    }

    const bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, body: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown };
  } catch {
    return { ok: false, status: 400, message: "Request body must be valid JSON." };
  } finally {
    reader.releaseLock();
  }
}

function registrationAcknowledgement() {
  return Response.json(
    { status: "success", message: REGISTRATION_ACKNOWLEDGEMENT },
    { status: 201, headers: { "cache-control": "no-store" } },
  );
}

function isDuplicateKeyError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

export async function POST(request: Request) {
  const parsedBody = await readLimitedJsonBody(request);
  if (!parsedBody.ok) {
    return Response.json(
      { status: "error", message: parsedBody.message },
      { status: parsedBody.status, headers: { "cache-control": "no-store" } },
    );
  }

  const result = userRegistrationSchema.safeParse(parsedBody.body);
  if (!result.success) {
    return Response.json(
      {
        status: "error",
        message: "Invalid registration data.",
        errors: result.error.issues.map(({ path, message }) => ({
          field: path.join("."),
          message,
        })),
      },
      { status: 400, headers: { "cache-control": "no-store" } },
    );
  }

  try {
    await connectToDatabase();
    const attempt = await reserveRegistrationAttempt(result.data.email, request.headers);
    if (!attempt.allowed) {
      return Response.json(
        { status: "error", message: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "cache-control": "no-store" } },
      );
    }

    const passwordHash = await hashPassword(result.data.password);
    await User.create({
      name: result.data.name,
      email: result.data.email,
      passwordHash,
      role: "CUSTOMER",
      verificationStatus: "PENDING",
    });

    return registrationAcknowledgement();
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) return registrationAcknowledgement();

    if (error instanceof RateLimitDatabaseError) {
      console.error("[auth:register] persistent rate-limit operation failed", {
        operation: error.operation,
        mongoCode: error.mongoCode,
        mongoCodeName: error.mongoCodeName,
      });
    }

    return Response.json(
      { status: "error", message: "Registration is temporarily unavailable. Please try again later." },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }
}
