export interface AuthConfig {
  issuer: string;
  jwksUri: string;
  audience?: string | string[];
  // optional cache TTL in seconds (default 300)
  jwksCacheTtl?: number;
  // optional clock skew in seconds for exp validation (default 60)
  clockSkew?: number;
}
