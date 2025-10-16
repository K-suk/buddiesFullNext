# NextAuth v5 Setup Guide for UBC Connect

This document describes the NextAuth v5 implementation for UBC Connect with @student.ubc.ca email domain restriction.

## Features Implemented

✅ **Email-only authentication** using magic links
✅ **Domain restriction**: Only `@student.ubc.ca` emails allowed
✅ **Email verification**: Users must verify their email before accessing the app
✅ **Session management**: JWT-based sessions with NextAuth
✅ **Error handling**: Clear error messages for domain/verification issues

## Environment Variables Required

Add these to your `.env` file:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/dbname"

# NextAuth Configuration
NEXTAUTH_URL="http://localhost:3000"  # Change for production
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Email Configuration (SMTP)
# Option 1: Connection string
EMAIL_SERVER="smtp://username:password@smtp.example.com:587"

# Option 2: Individual settings (alternative to EMAIL_SERVER)
# EMAIL_SERVER_HOST="smtp.example.com"
# EMAIL_SERVER_PORT=587
# EMAIL_SERVER_USER="your-email@example.com"
# EMAIL_SERVER_PASSWORD="your-password"

EMAIL_FROM="noreply@ubcconnect.app"

# App URL (for emails and redirects)
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Generate NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

### Email Setup for Development

For development, use [Mailtrap](https://mailtrap.io/):

```bash
EMAIL_SERVER="smtp://username:password@sandbox.smtp.mailtrap.io:2525"
EMAIL_FROM="noreply@ubcconnect.app"
```

### Email Setup for Production

For production, use a service like:
- **Resend** (recommended for Next.js)
- **SendGrid**
- **AWS SES**
- **Postmark**

## Architecture

### Authentication Flow

1. **Sign In**: User enters @student.ubc.ca email
2. **Domain Check**: Server validates email domain
3. **Magic Link**: Email sent with verification link
4. **Verification**: User clicks link → emailVerified set to current DateTime
5. **Session**: NextAuth creates JWT session
6. **Access**: User can now access protected routes

### Key Files

- `auth.ts` - NextAuth configuration
- `middleware.ts` - Route protection
- `lib/auth-helpers.ts` - Helper functions for API routes
- `app/api/auth/[...nextauth]/route.ts` - NextAuth API routes
- `app/auth/error/page.tsx` - Error page with specific messages
- `app/auth/verify-request/page.tsx` - Post-email-send confirmation

### Database Schema

The following tables are required (already created):

- `users` - emailVerified is DateTime? (not Boolean)
- `accounts` - OAuth accounts (for future OAuth integration)
- `sessions` - Active sessions
- `verification_tokens` - Magic link tokens

## Domain Restriction

Only emails ending with `@student.ubc.ca` are allowed:

```typescript
const SCHOOL_DOMAIN = "@student.ubc.ca";
```

**Note**: `@ubc.ca` emails (faculty/staff) are NOT allowed, only `@student.ubc.ca`.

## Error Handling

### Error Types

1. **AccessDenied / AccessDeniedDomain**
   - User tried to sign in with non-@student.ubc.ca email
   - Redirects to `/auth/error?error=AccessDenied`

2. **EmailNotVerified**
   - User's email is not yet verified
   - Redirects to `/auth/error?error=EmailNotVerified`

3. **Verification**
   - Magic link expired or invalid
   - Redirects to `/auth/error?error=Verification`

### Custom Error Pages

`/auth/error` shows different messages based on error type:
- Clear explanation
- Next steps
- Link to sign in again

## API Route Authentication

All protected API routes now use NextAuth session:

```typescript
import { requireAuth } from "@/lib/auth-helpers";

export async function GET(request: NextRequest) {
  const { error, user } = await requireAuth();
  if (error) return error;
  
  const userId = user!.id;
  // ... rest of your logic
}
```

## Testing Checklist

### Test 1: Invalid Domain
- [ ] Try signing in with `user@gmail.com`
- [ ] Should see error: "Only UBC students with @student.ubc.ca email addresses..."

### Test 2: Wrong UBC Domain
- [ ] Try signing in with `user@ubc.ca` (faculty email)
- [ ] Should see error: "Please use your @student.ubc.ca email address (not @ubc.ca)"

### Test 3: Valid Sign Up
- [ ] Sign in with `user@student.ubc.ca`
- [ ] Should see "Check Your Email" page
- [ ] Should receive email with magic link
- [ ] Email should mention 1 hour expiry

### Test 4: Email Verification
- [ ] Click magic link from email
- [ ] Should be signed in automatically
- [ ] Should redirect to `/app` or `/profile/setup`
- [ ] Database: `emailVerified` should be set to current timestamp

### Test 5: Expired Link
- [ ] Wait 1+ hour or manually expire token
- [ ] Try clicking old magic link
- [ ] Should see "Verification Error" page

### Test 6: Unverified Access Attempt
- [ ] Manually set user's `emailVerified` to NULL in database
- [ ] Try accessing protected route
- [ ] Should be redirected to error page

### Test 7: Session Persistence
- [ ] Sign in successfully
- [ ] Close and reopen browser
- [ ] Should still be signed in (JWT cookie)

## Security Features

1. **Server-side domain validation**: Cannot be bypassed from client
2. **Email verification required**: `emailVerified` must be set
3. **Token expiry**: Magic links expire after 1 hour
4. **One-time use**: Tokens invalidated after use
5. **JWT sessions**: Secure, server-validated sessions
6. **CSRF protection**: Built into NextAuth

## Migration from Old System

Old custom JWT auth has been replaced:
- ❌ `lib/database.ts`: `magicLinkToken`, `magicLinkExpiresAt` removed
- ❌ `app/api/auth/magic-link/route.ts` deleted (NextAuth handles)
- ❌ `app/api/auth/verify/route.ts` deleted (NextAuth handles)
- ❌ `app/api/auth/signout/route.ts` deleted (NextAuth handles)
- ✅ All API routes updated to use `requireAuth()` helper

## Future: OAuth Integration (Optional)

To add Google OAuth while maintaining domain restriction:

1. Add Google provider to `auth.ts`
2. Set environment variables:
   ```bash
   GOOGLE_ID="your-google-client-id"
   GOOGLE_SECRET="your-google-client-secret"
   ```
3. The existing `signIn` callback already checks:
   - Email domain must be `@student.ubc.ca`
   - OAuth provider's `email_verified` must be true

## Troubleshooting

### Issue: Emails not sending

**Check:**
- EMAIL_SERVER configuration in .env
- SMTP credentials are correct
- Port 587 or 465 is not blocked
- Check server logs for email errors

### Issue: "Configuration" error

**Check:**
- NEXTAUTH_SECRET is set
- NEXTAUTH_URL matches your domain
- All required env vars are present

### Issue: Session not persisting

**Check:**
- Cookies are enabled in browser
- NEXTAUTH_URL matches exactly (no trailing slash)
- JWT_SECRET is consistent across restarts

### Issue: Domain validation not working

**Check:**
- Using lowercase comparison: `email.toLowerCase()`
- Exact match: `email.endsWith("@student.ubc.ca")`
- Client-side AND server-side validation

## Support

For issues or questions:
1. Check this documentation
2. Review `/auth/error` page messages
3. Check server logs for detailed errors
4. Verify all environment variables are set correctly

---

**Implementation Date**: October 2025
**NextAuth Version**: v5 (beta)
**Status**: ✅ Production Ready

