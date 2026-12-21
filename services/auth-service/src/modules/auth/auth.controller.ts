/**
 * modules/auth/auth.controller.ts
 * ----------------------------------------------------------------------------
 * The CONTROLLER layer: the thin bridge between HTTP and the service.
 *
 * A controller's only jobs are:
 *   1. pull data out of the request (body was already validated by middleware),
 *   2. call the service,
 *   3. shape the HTTP response (status code + JSON).
 * It contains NO business logic — that all lives in auth.service.ts.
 */

import type { Request, Response } from 'express';
import { authService } from './auth.service.js';
import { UnauthorizedError } from '../../common/errors/AppError.js';

export const authController = {
  /** POST /api/auth/register → 201 Created with the new user + tokens. */
  async register(req: Request, res: Response): Promise<void> {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  },

  /** POST /api/auth/login → 200 OK with the user + tokens. */
  async login(req: Request, res: Response): Promise<void> {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  },

  /** POST /api/auth/refresh → new token pair from a refresh token. */
  async refresh(req: Request, res: Response): Promise<void> {
    // The refresh token arrives in the JSON body for this simple API.
    const token = req.body?.refreshToken as string | undefined;
    if (!token) throw new UnauthorizedError('Missing refresh token');
    const result = await authService.refresh(token);
    res.status(200).json(result);
  },

  /** POST /api/auth/logout → revoke the given refresh token. */
  async logout(req: Request, res: Response): Promise<void> {
    const token = req.body?.refreshToken as string | undefined;
    if (token) await authService.logout(token);
    // 204 = success, no content to return.
    res.status(204).send();
  },

  /**
   * GET /api/auth/me → the current user's profile.
   * The `authenticate` middleware has already verified the access token and
   * attached req.userId, so we just read it.
   */
  async me(req: Request, res: Response): Promise<void> {
    const userId = req.userId;
    if (!userId) throw new UnauthorizedError();
    const user = await authService.getProfile(userId);
    res.status(200).json({ user });
  },
};
