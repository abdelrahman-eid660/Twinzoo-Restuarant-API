import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

type TokenSource = 'authorization-header' | 'cookies' | 'raw-cookie-header' | 'none';

function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, part) => {
    const [rawKey, ...rest] = part.trim().split('=');
    if (!rawKey) return acc;
    acc[rawKey] = decodeURIComponent(rest.join('='));
    return acc;
  }, {});
}

@Injectable()
export class TokenSourceMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TokenSourceMiddleware.name);

  use(req: Request, _res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    const parsedCookies =
      (req as Request & { cookies?: Record<string, string> }).cookies ??
      parseCookieHeader(req.headers.cookie);

    const cookieToken =
      parsedCookies?.access_token ??
      parsedCookies?.accessToken ??
      parsedCookies?.token;

    let source: TokenSource = 'none';
    let tokenPreview: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      source = 'authorization-header';
      const token = authHeader.slice(7).trim();
      tokenPreview = `${token.slice(0, 10)}...`;
    } else if ((req as Request & { cookies?: Record<string, string> }).cookies && cookieToken) {
      source = 'cookies';
      tokenPreview = `${cookieToken.slice(0, 10)}...`;
    } else if (req.headers.cookie && cookieToken) {
      source = 'raw-cookie-header';
      tokenPreview = `${cookieToken.slice(0, 10)}...`;
    }

    this.logger.debug(
      `[${req.method} ${req.originalUrl}] tokenSource=${source} | hasAuthHeader=${Boolean(authHeader)} | cookieKeys=${Object.keys(parsedCookies).join(',') || 'none'} | preview=${tokenPreview ?? 'null'}`,
    );

    next();
  }
}