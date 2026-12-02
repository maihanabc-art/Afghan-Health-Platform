import { Module } from '@nestjs/common';
import { PatientsController } from './patients.controller';
import { PrismaModule } from '../prisma/prisma.module';
@Module({ imports: [PrismaModule], controllers: [PatientsController] })
export class PatientsModule {}
