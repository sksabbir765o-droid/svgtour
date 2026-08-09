import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { WalletModule } from './wallet/wallet.module';
import { DiamondsModule } from './diamonds/diamonds.module';
import { TournamentsModule } from './tournaments/tournaments.module';
import { ProductsModule } from './products/products.module';
import { AdminModule } from './admin/admin.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({ imports: [PrismaModule, AuthModule, UsersModule, WalletModule, DiamondsModule, TournamentsModule, ProductsModule, AdminModule, NotificationsModule], controllers: [], providers: [] })
export class AppModule {}
