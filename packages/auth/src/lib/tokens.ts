export interface JwtTokenPayload {
  sub: string;
  personId?: string | null;
  roles: string[];
}
