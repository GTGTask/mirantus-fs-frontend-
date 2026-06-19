import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { Request } from 'express';

/**
 * Simulates backend mutation failures so candidates can demonstrate
 * optimistic-update rollback and error handling.
 *
 * Two independent mechanisms, both implemented here:
 *
 *  1. DETERMINISTIC switch — if any PATCH request carries `simulateFailure=true`
 *     in its query string OR body, or the header `x-simulate-failure: true`,
 *     the request fails with 503 *before* it reaches the service (no mutation).
 *
 *  2. RANDOM rate — the env var `MUTATION_FAILURE_RATE` (0–1, default 0) gives
 *     the probability that any given PATCH fails with 503. Evaluated per request.
 *
 * Because this is a guard, it runs before the controller handler, so a
 * simulated failure never mutates state.
 */
@Injectable()
export class MutationFailureGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();

    if (this.isDeterministicFailure(req)) {
      throw new ServiceUnavailableException(
        'Simulated mutation failure (deterministic switch).',
      );
    }

    if (this.isRandomFailure()) {
      throw new ServiceUnavailableException(
        'Simulated mutation failure (MUTATION_FAILURE_RATE).',
      );
    }

    return true;
  }

  private isDeterministicFailure(req: Request): boolean {
    const header = req.headers['x-simulate-failure'];
    if (this.isTrue(Array.isArray(header) ? header[0] : header)) {
      return true;
    }

    const query = (req.query ?? {}) as Record<string, unknown>;
    if (this.isTrue(query['simulateFailure'])) {
      return true;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    if (this.isTrue(body['simulateFailure'])) {
      return true;
    }

    return false;
  }

  private isRandomFailure(): boolean {
    const rate = Number.parseFloat(process.env.MUTATION_FAILURE_RATE ?? '0');
    if (!Number.isFinite(rate) || rate <= 0) {
      return false;
    }
    return Math.random() < rate;
  }

  private isTrue(value: unknown): boolean {
    return value === true || value === 'true';
  }
}
