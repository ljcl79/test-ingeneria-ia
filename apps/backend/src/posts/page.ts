import type { Page, PageQuery } from './posts.schemas.js';

/** Wraps one page of a collection with links that keep the other filters. */
export function toPage<T>(
  path: string,
  items: T[],
  total: number,
  { page, limit }: PageQuery,
  filters: [string, string][] = [],
): Page<T> {
  const link = (target: number) => {
    const query = new URLSearchParams([
      ...filters,
      ['limit', String(limit)],
      ['page', String(target)],
    ]);
    return { href: `${path}?${query.toString()}` };
  };
  return {
    items,
    page,
    limit,
    total,
    _links: {
      self: link(page),
      ...(page * limit < total && { next: link(page + 1) }),
      ...(page > 1 && { prev: link(page - 1) }),
    },
  };
}
