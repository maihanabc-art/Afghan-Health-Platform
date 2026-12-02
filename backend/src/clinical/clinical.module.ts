import { Module } from '@nestjs/common';
import { ClinicalController } from './clinical.controller';
import { PrismaModule } from '../prisma/prisma.module';
@Module({ imports: [PrismaModule], controllers: [ClinicalController] })
export class ClinicalModule {}
