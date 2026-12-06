import { __, getAvailablePackages } from '../getAvailablePackages.js';

describe('npm/getAvailablePackages', () => {
  beforeEach(() => {
    vi.spyOn(__, 'fetch').mockImplementation((url) => {
      const found = url.includes('/aberlaas/-/') || url.includes('%2fname/-/');
      return { ok: found, status: found ? 200 : 404 };
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the packages whose tarball is available, in order', async () => {
    const actual = await getAvailablePackages(
      ['aberlaas', 'unknown-package', '@scope/name'],
      '2.0.0',
    );

    expect(actual).toEqual(['aberlaas', '@scope/name']);
  });

  it('treats a 404 as not available', async () => {
    vi.spyOn(__, 'fetch').mockReturnValue({ ok: false, status: 404 });

    const actual = await getAvailablePackages(['aberlaas'], '2.0.0');

    expect(actual).toEqual([]);
  });

  it.each([
    {
      title: 'unscoped package',
      input: 'aberlaas',
      expected: '/aberlaas/-/aberlaas-2.0.0.tgz',
    },
    {
      title: 'scoped package',
      input: '@scope/name',
      expected: '/@scope%2fname/-/name-2.0.0.tgz',
    },
  ])('requests the tarball URL of a $title', async ({ input, expected }) => {
    await getAvailablePackages([input], '2.0.0');

    const actual = new URL(__.fetch.mock.calls[0][0]);
    expect(actual).toHaveProperty('origin', 'https://registry.yarnpkg.com');
    expect(actual).toHaveProperty('pathname', expected);
  });

  it('sends a HEAD request with a no-cache header', async () => {
    await getAvailablePackages(['aberlaas'], '2.0.0');

    const options = __.fetch.mock.calls[0][1];
    expect(options).toHaveProperty('method', 'HEAD');
    expect(options.headers).toHaveProperty('Cache-Control', 'no-cache');
  });

  it('adds a different cb query parameter to each request', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    await getAvailablePackages(['aberlaas'], '2.0.0');
    vi.setSystemTime(new Date('2026-01-01T00:01:00Z'));
    await getAvailablePackages(['aberlaas'], '2.0.0');

    const first = new URL(__.fetch.mock.calls[0][0]).searchParams.get('cb');
    const second = new URL(__.fetch.mock.calls[1][0]).searchParams.get('cb');
    expect(first).toMatch(/^\d+$/);
    expect(second).toMatch(/^\d+$/);
    expect(first).not.toEqual(second);
  });

  it('throws when the request fails', async () => {
    vi.spyOn(__, 'fetch').mockImplementation(() => {
      throw new Error('network down');
    });

    let actual = null;
    try {
      await getAvailablePackages(['aberlaas'], '2.0.0');
    } catch (error) {
      actual = error;
    }

    expect(actual).toHaveProperty('message', 'network down');
  });

  it('throws when the status is neither 2xx nor 404', async () => {
    vi.spyOn(__, 'fetch').mockReturnValue({ ok: false, status: 503 });

    let actual = null;
    try {
      await getAvailablePackages(['aberlaas'], '2.0.0');
    } catch (error) {
      actual = error;
    }

    expect(actual).toHaveProperty(
      'code',
      'ABERLAAS_RELEASE_NPM_REGISTRY_FAILED',
    );
  });
});
