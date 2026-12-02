import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HospitalsModule } from './hospitals/hospitals.module';
import { PatientsModule } from './patients/patients.module';
import { ClinicalModule } from './clinical/clinical.module';
import { HealthCardsModule } from './health-cards/health-cards.module';
import { SyncModule } from './sync/sync.module';
import { AuditModule } from './audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule, AuthModule, HospitalsModule, PatientsModule,
    ClinicalModule, HealthCardsModule, SyncModule, AuditModule,
  ],
})
export class AppModule {}
