import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';

@Module({ imports: [PrismaModule, UsersModule, JwtModule.register({ secret: process.env.JWT_ACCESS_SECRET || 'access-secret', signOptions: { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '900s' } })], providers: [AuthService], controllers: [AuthController], exports: [AuthService] })
export class AuthModule {}
