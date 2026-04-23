import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { createHash } from "crypto";
import { PrismaService } from "../../common/prisma.service";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.prisma.client.user.findUnique({
      where: { email },
      include: { userRoles: { include: { role: true } } },
    });

    const passwordHash = createHash("sha256").update(password).digest("hex");
    if (!user || user.passwordHash !== passwordHash) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const roles = user.userRoles.map((entry) => entry.role.code);
    const payload = { sub: user.id, personId: user.personId, roles };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET ?? "dev-access",
      expiresIn: process.env.JWT_ACCESS_TTL ?? "15m",
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET ?? "dev-refresh",
      expiresIn: process.env.JWT_REFRESH_TTL ?? "30d",
    });

    await this.prisma.client.user.update({
      where: { id: user.id },
      data: {
        refreshTokenHash: createHash("sha256").update(refreshToken).digest("hex"),
        lastLoginAt: new Date(),
      },
    });

    await this.auditLogger.log({
      actorUserId: user.id,
      actorPersonId: user.personId,
      entityType: "auth",
      action: "auth.login",
      afterJson: { email },
    });

    return { accessToken, refreshToken, user: payload };
  }

  async refresh(refreshToken: string) {
    const payload = await this.jwtService.verifyAsync(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET ?? "dev-refresh",
    });

    const user = await this.prisma.client.user.findUnique({ where: { id: payload.sub } });
    const refreshTokenHash = createHash("sha256").update(refreshToken).digest("hex");
    if (!user || user.refreshTokenHash !== refreshTokenHash) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, personId: user.personId, roles: payload.roles },
      {
        secret: process.env.JWT_ACCESS_SECRET ?? "dev-access",
        expiresIn: process.env.JWT_ACCESS_TTL ?? "15m",
      },
    );

    return { accessToken };
  }

  async logout(userId: string) {
    await this.prisma.client.user.update({
      where: { id: userId },
      data: { refreshTokenHash: null },
    });

    await this.auditLogger.log({
      actorUserId: userId,
      entityType: "auth",
      entityId: userId,
      action: "auth.logout",
    });

    return { success: true };
  }
}
