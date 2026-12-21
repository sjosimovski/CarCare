/**
 * modules/auth/auth.routes.ts
 * ----------------------------------------------------------------------------
 * Wires URLs to controller methods for the auth module, and declares which
 * middleware runs for each route (validation, authentication).
 *
 * Read a line like this left-to-right:
 *   POST /register  →  validate the body  →  run the register controller
 */

import { Router } from 'express';
import { loginSchema, registerSchema } from '@carcare/shared';
import { validate } from '../../common/middleware/validate.js';
import { authenticate } from '../../common/middleware/authenticate.js';
import { asyncHandler } from '../../common/middleware/errorHandler.js';
import { authController } from './auth.controller.js';

export const authRouter = Router();

// --- Public routes (no login required) ---
authRouter.post('/register', validate(registerSchema), asyncHandler(authController.register));
authRouter.post('/login', validate(loginSchema), asyncHandler(authController.login));
authRouter.post('/refresh', asyncHandler(authController.refresh));
authRouter.post('/logout', asyncHandler(authController.logout));

// --- Protected route (needs a valid access token) ---
authRouter.get('/me', authenticate, asyncHandler(authController.me));
