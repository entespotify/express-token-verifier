import { jwtVerify, importJWK, KeyLike } from 'jose';
import { JwksCache } from './jwksCache.js';
import { AuthConfig } from './types.js';

export async function verifyJwt(token: string, config: AuthConfig) {
  const { issuer, audience, jwksUri, jwksCacheTtl = 300, clockSkew = 60 } = config;
  const cache = new JwksCache(jwksUri, jwksCacheTtl);

  const parts = token.split('.');
  if (parts.length < 2) throw new Error('Invalid JWT');
  const header = JSON.parse(Buffer.from(parts[0], 'base64').toString('utf8'));
  const kid = header.kid;
  if (!kid) throw new Error('JWT header missing kid');

  const jwk = await cache.getKeyByKid(kid);
  if (!jwk) throw new Error('Unable to find JWK for kid: ' + kid);

  const key: KeyLike | Uint8Array<ArrayBufferLike> = await importJWK(jwk, jwk.alg);
  const options: any = { issuer, clockTolerance: clockSkew };
  if (audience) options.audience = audience;

  const verified = await jwtVerify(token, key, options);
  return verified.payload;
}
