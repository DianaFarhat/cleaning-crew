import { NextRequest, NextResponse } from 'next/server';
import type { TokenPayload } from '@/types/token';
import type { AuthUser } from '@/types/user';
import { authService } from '@/services/auth/authentication-service';
import { UserRepository } from '@/repository/user-repository';
import type { RouteContext } from '@/util/withErrorHandler';
import {
  AuthenticationFailedException,
  TokenExpiredException,
} from '@/util/exceptions/http/AuthenticationException';

// A route that needs to know who is signed in
type AuthHandler = (req: NextRequest, ctx: RouteContext, user: AuthUser) => Promise<NextResponse>;

export function authenticate(handler: AuthHandler) {
  return async (req: NextRequest, ctx: RouteContext) => {
    const token = req.cookies.get('token')?.value;
    const refreshToken = req.cookies.get('refreshToken')?.value;

    let newToken: string | undefined;
    let payload: TokenPayload | undefined;

    // Verify the access token if it exists
    if (token) {
      try {
        payload = authService.verifyToken(token, 'access');
      } catch (error) {
        // Only allow expired tokens to proceed to refresh
        if (!(error instanceof TokenExpiredException)) {
          throw error;
        }
      }
    }

    // If the access token is missing or expired, try refreshing
    if (!payload) {
      if (!refreshToken) {
        throw new AuthenticationFailedException();
      }

      newToken = authService.refreshToken(refreshToken);
      payload = authService.verifyToken(newToken, 'access');
    }

    // Load the user on every request, so archiving and role changes apply right away
    const user = await UserRepository.findAuthInfoById(payload.userId);

    // Not found or archived → 401
    if (!user || user.archivedAt) {
      throw new AuthenticationFailedException();
    }

    // Call the route handler with the signed-in user
    const res = await handler(req, ctx, { userId: user.userId, role: user.role });

    // If we refreshed, attach the new cookie to the response
    if (newToken) {
      authService.setTokenIntoCookie(res, newToken, 'access');
    }

    return res;
  };
}