import { supabase, supabaseAdmin } from "./supabase";

// Security utility functions for UBC Connect

/**
 * Check if the current user is authenticated
 */
export async function isUserAuthenticated(): Promise<boolean> {
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    return !error && !!user;
  } catch {
    return false;
  }
}

/**
 * Get the current authenticated user
 */
export async function getCurrentUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw new Error("User not authenticated");
  return user;
}

/**
 * Check if the current user is an admin
 * In production, this would check against an admin table
 */
export async function isUserAdmin(userId?: string): Promise<boolean> {
  try {
    const user = userId ? { id: userId } : await getCurrentUser();

    // For demo purposes, check against a list of admin emails
    // In production, you would query an admin table
    const adminEmails = ["admin@ubc.ca", "moderator@ubc.ca"];

    const {
      data: { user: userData },
    } = await supabaseAdmin.auth.admin.getUserById(user.id);
    return adminEmails.includes(userData?.email || "");
  } catch {
    return false;
  }
}

/**
 * Validate user access to a resource
 */
export async function validateUserAccess(
  resourceUserId: string,
  currentUserId?: string
): Promise<boolean> {
  try {
    const userId = currentUserId || (await getCurrentUser()).id;
    return userId === resourceUserId;
  } catch {
    return false;
  }
}

/**
 * Validate user access to a match
 */
export async function validateMatchAccess(
  matchId: string,
  currentUserId?: string
): Promise<boolean> {
  try {
    const userId = currentUserId || (await getCurrentUser()).id;

    const { data: match, error } = await supabase
      .from("matches")
      .select("user1_id, user2_id")
      .eq("id", matchId)
      .single();

    if (error || !match) return false;

    return match.user1_id === userId || match.user2_id === userId;
  } catch {
    return false;
  }
}

/**
 * Log security events
 */
export async function logSecurityEvent(
  event: string,
  userId: string,
  details?: any
) {
  try {
    console.log(`[SECURITY] ${event} - User: ${userId}`, details);

    // In production, you would log to a security monitoring service
    // For now, we'll just log to console
  } catch (error) {
    console.error("Failed to log security event:", error);
  }
}

/**
 * Rate limiting helper
 */
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, "") // Remove potential HTML tags
    .substring(0, 1000); // Limit length
}

/**
 * Validate email format
 */
export function isValidUBCEmail(email: string): boolean {
  const ubcEmailRegex = /^[a-zA-Z0-9._%+-]+@ubc\.ca$/;
  return ubcEmailRegex.test(email);
}

/**
 * Validate user input for messages
 */
export function validateMessageContent(content: string): {
  isValid: boolean;
  error?: string;
} {
  if (!content || content.trim().length === 0) {
    return { isValid: false, error: "Message content is required" };
  }

  if (content.length > 500) {
    return { isValid: false, error: "Message too long (max 500 characters)" };
  }

  // Check for potentially harmful content
  const harmfulPatterns = [/<script/i, /javascript:/i, /on\w+\s*=/i];

  for (const pattern of harmfulPatterns) {
    if (pattern.test(content)) {
      return {
        isValid: false,
        error: "Message contains potentially harmful content",
      };
    }
  }

  return { isValid: true };
}
