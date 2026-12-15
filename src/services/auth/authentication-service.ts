import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { TokenPayload } from "@/types/token";
import {
  InvalidTokenException,
  TokenExpiredException,
} from "@/util/exceptions/http/AuthenticationException";
import { ServiceException } from "@/util/exceptions/ServiceException";

type TokenType = "access" | "refresh";

export class AuthenticationService {
  constructor(
    private accessSecretKey = process.env.JWT_ACCESS_SECRET!,
    private refreshSecretKey = process.env.JWT_REFRESH_SECRET!,
    private tokenExpiration = 60 * 60, // 1 hour
    private refreshTokenExpiration = 7 * 24 * 60 * 60, // 7 days
  ) {}

  // Get configuration for the requested token type.
  private getTokenConfig(type: TokenType) {
    if (type === "access") {
      return {
        secret: this.accessSecretKey,
        expiration: this.tokenExpiration,
        cookieName: "token",
      };
    }

    return {
      secret: this.refreshSecretKey,
      expiration: this.refreshTokenExpiration,
      cookieName: "refreshToken",
    };
  }

  // Generate a signed JWT.
  generateToken(userId: string, type: TokenType): string {
    const { secret, expiration } = this.getTokenConfig(type);

    return jwt.sign({ userId }, secret, {
      expiresIn: expiration,
    });
  }

  // Verify the JWT and return its payload.
  verifyToken(token: string, type: TokenType): TokenPayload {
    const { secret } = this.getTokenConfig(type);

    try {
      return jwt.verify(token, secret) as TokenPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new TokenExpiredException();
      }

      if (error instanceof jwt.JsonWebTokenError) {
        throw new InvalidTokenException();
      }

      throw new ServiceException("Token verification failed");
    }
  }

  // Attach the token to an HTTP-only cookie.
  setTokenIntoCookie(
    res: NextResponse,
    token: string,
    type: TokenType,
  ): void {
    const { cookieName, expiration } = this.getTokenConfig(type);

    res.cookies.set(cookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: expiration,
      path: "/",
    });
  }

  // Generate and store both tokens at login.
  persistAuthenticationTokens(
    res: NextResponse,
    userId: string,
  ): void {
    const accessToken = this.generateToken(userId, "access");
    const refreshToken = this.generateToken(userId, "refresh");

    this.setTokenIntoCookie(res, accessToken, "access");
    this.setTokenIntoCookie(res, refreshToken, "refresh");
  }

  // Issue a new access token using a refresh token.
  refreshToken(refreshToken: string): string {
    const payload = this.verifyToken(refreshToken, "refresh");

    if (!payload) {
      throw new InvalidTokenException();
    }

    return this.generateToken(payload.userId, "access");
  }

  // Remove both authentication cookies.
  clearToken(res: NextResponse): void {
    res.cookies.set("token", "", { path: "/", maxAge: 0 });
    res.cookies.set("refreshToken", "", { path: "/", maxAge: 0 });
  }
}

export const authService = new AuthenticationService();