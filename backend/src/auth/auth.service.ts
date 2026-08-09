import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, createHash } from 'crypto';
import { add } from 'date-fns';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwtService: JwtService) {}
  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return null;
    return user;
  }
  async login(user: any) {
    const payload = { sub: user.id, email: user.email, roles: [] };
    const accessToken = this.jwtService.sign(payload);
    const refreshPlain = randomBytes(48).toString('hex');
    const tokenHash = createHash('sha256').update(refreshPlain).digest('hex');
    const expiry = add(new Date(), { days: 7 });
    await this.prisma.refreshToken.create({ data: { tokenHash, userId: user.id, expiresAt: expiry } });
    return { accessToken, refreshToken: refreshPlain, expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '900s' };
  }
  async refreshToken(refreshPlain: string) { const tokenHash = createHash('sha256').update(refreshPlain).digest('hex'); const db = await this.prisma.refreshToken.findFirst({ where: { tokenHash, revoked: false }, include: { user: true } }); if (!db) throw new UnauthorizedException('Invalid refresh token'); if (db.expiresAt < new Date()) throw new UnauthorizedException('Expired refresh token'); const user = db.user; const payload = { sub: user.id, email: user.email }; const accessToken = this.jwtService.sign(payload); return { accessToken }; }
}
