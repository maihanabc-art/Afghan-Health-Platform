import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsArray, IsObject, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class SyncOperationDto {
  @IsString() operationId: string;
  @IsString() deviceId: string;
  @IsString() entityType: string;
  @IsString() operationType: string;
  @IsObject() payload: Record<string, any>;
}
class SyncPushDto {
  @IsArray() @ValidateNested({ each: true })
  @Type(() => SyncOperationDto)
  operations: SyncOperationDto[];
}
@ApiTags('sync')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sync')
export class SyncController {
  constructor(private prisma: PrismaService) {}
  @Post('push')
  async push(@Body() dto: SyncPushDto) {
    const results: {operationId: string; status: 'duplicate' | 'accepted';}[] = [];
    for (const op of dto.operations) {
      const existing = await this.prisma.syncOperation.findUnique({
        where: { operationId: op.operationId },
      });
      if (existing) {
        results.push({ operationId: op.operationId, status: 'duplicate' });
        continue;
      }
      await this.prisma.syncOperation.create({
        data: { ...op, status: 'ACCEPTED', result: { note: 'Queued for domain processing' } },
      });
      results.push({ operationId: op.operationId, status: 'accepted' });
    }
    return { results };
  }
  @Get('pull')
  pull(@Query('limit') limit = '100') {
    return this.prisma.syncOperation.findMany({
      where: { status: 'ACCEPTED' }, take: Math.min(Number(limit) || 100, 200),
      orderBy: { createdAt: 'asc' },
    });
  }
}
