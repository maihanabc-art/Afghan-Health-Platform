import { Module } from '@nestjs/common';
import { AuditController } from './audit.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { RolesGuard } from '../auth/roles.guard';
@Module({ imports: [PrismaModule], controllers: [AuditController], providers: [RolesGuard] })
export class AuditModule {}
