import { Module } from '@nestjs/common';
import { HospitalsController } from './hospitals.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { RolesGuard } from '../auth/roles.guard';
@Module({ imports: [PrismaModule], controllers: [HospitalsController], providers: [RolesGuard] })
export class HospitalsModule {}
