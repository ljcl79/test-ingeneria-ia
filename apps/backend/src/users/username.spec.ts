import { usernameFrom } from './username.js';

describe('usernameFrom', () => {
  it.each([
    ['Sofia.M+x@a.com', 'sofiamx'],
    ['__@a.com', 'user'],
    ['José.Ñandú@a.com', 'josenandu'],
  ])('derives a username from %s', (email, expected) => {
    expect(usernameFrom(email)).toBe(expected);
  });
});
