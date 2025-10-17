// import fetch from 'node-fetch';

interface JWKS {
  keys: any[];
}

export class JwksCache {
  private jwksUri: string;
  private ttl: number;
  private fetchedAt: number | null = null;
  private jwks: JWKS | null = null;

  constructor(jwksUri: string, ttlSeconds = 300) {
    this.jwksUri = jwksUri;
    this.ttl = ttlSeconds * 1000;
  }

  private isExpired() {
    if (!this.fetchedAt) return true;
    return (Date.now() - this.fetchedAt) > this.ttl;
  }

  async refresh() {
    const res = await fetch(this.jwksUri, { method: 'GET' });
    if (!res.ok) throw new Error(`Failed to fetch JWKS: ${res.status} ${res.statusText}`);
    const json = await res.json();
    this.jwks = json;
    this.fetchedAt = Date.now();
    return this.jwks;
  }

  async getJwks() {
    if (!this.jwks || this.isExpired()) {
      await this.refresh();
    }
    return this.jwks!;
  }

  async getKeyByKid(kid: string) {
    const jwks = await this.getJwks();
    return jwks.keys.find((k:any) => k.kid === kid);
  }
}
