import { Module } from '@nestjs/common';
import { HealthCardsController } from './health-cards.controller';
import { PrismaModule } from '../prisma/prisma.module';
@Module({ imports: [PrismaModule], controllers: [HealthCardsController] })
export class HealthCardsModule {}
