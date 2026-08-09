import { Body, Controller, Post, Res, HttpCode, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { Response } from 'express';

@Controller('api/v1/auth')
export class AuthController {
  constructor(private authService: AuthService, private usersService: UsersService) {}
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) { throw new UnauthorizedException('Email already registered'); }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.usersService.createUser({ email: dto.email, name: dto.name, passwordHash, freefireUid: dto.freefireUid });
    return { id: user.id, email: user.email, name: user.name };
  }
  @HttpCode(200)
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.authService.validateUser(dto.email, dto.password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const tokens = await this.authService.login(user);
    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: 'lax' });
    return { accessToken: tokens.accessToken, expiresIn: tokens.expiresIn };
  }
  @HttpCode(200)
  @Post('refresh')
  async refresh(@Body('refreshToken') refreshToken?: string, @Res({ passthrough: true }) res?: Response) { if (!refreshToken) throw new UnauthorizedException('Refresh token required'); const token = await this.authService.refreshToken(refreshToken); return token; }
}
