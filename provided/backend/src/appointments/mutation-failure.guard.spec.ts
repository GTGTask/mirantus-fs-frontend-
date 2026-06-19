import {
  ExecutionContext,
  ServiceUnavailableException,
} from '@nestjs/common';
import { MutationFailureGuard } from './mutation-failure.guard';

function contextFor(req: {
  headers?: Record<string, unknown>;
  query?: Record<string, unknown>;
  body?: Record<string, unknown>;
}): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({
        headers: req.headers ?? {},
        query: req.query ?? {},
        body: req.body ?? {},
      }),
    }),
  } as unknown as ExecutionContext;
}

describe('MutationFailureGuard', () => {
  const guard = new MutationFailureGuard();
  const originalRate = process.env.MUTATION_FAILURE_RATE;

  afterEach(() => {
    process.env.MUTATION_FAILURE_RATE = originalRate;
    jest.restoreAllMocks();
  });

  it('passes a normal request through', () => {
    process.env.MUTATION_FAILURE_RATE = '0';
    expect(guard.canActivate(contextFor({}))).toBe(true);
  });

  it('fails on the x-simulate-failure header', () => {
    expect(() =>
      guard.canActivate(contextFor({ headers: { 'x-simulate-failure': 'true' } })),
    ).toThrow(ServiceUnavailableException);
  });

  it('fails on a simulateFailure query param', () => {
    expect(() =>
      guard.canActivate(contextFor({ query: { simulateFailure: 'true' } })),
    ).toThrow(ServiceUnavailableException);
  });

  it('fails on a simulateFailure body field', () => {
    expect(() =>
      guard.canActivate(contextFor({ body: { simulateFailure: true } })),
    ).toThrow(ServiceUnavailableException);
  });

  it('fails when MUTATION_FAILURE_RATE guarantees failure', () => {
    process.env.MUTATION_FAILURE_RATE = '1';
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(() => guard.canActivate(contextFor({}))).toThrow(
      ServiceUnavailableException,
    );
  });
});
