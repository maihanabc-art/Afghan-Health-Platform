import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { randomBytes, createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class IssueCardDto { @IsString() patientId: string; }
class ValidateCardDto { @IsString() credential: string; }

@ApiTags('health-cards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('health-cards')
export class HealthCardsController {
  constructor(private prisma: PrismaService) {}

  @Post()
  async issue(@Body() dto: IssueCardDto, @Req() req: any) {
    const credential = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(credential).digest('hex');
    const card = await this.prisma.healthCard.create({
      data: { patientId: dto.patientId, tokenHash,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    });
    await this.prisma.auditLog.create({
      data: { userId: req.user.sub, patientId: dto.patientId,
        action: 'HEALTH_CARD_ISSUED', resourceType: 'HEALTH_CARD', resourceId: card.id },
    });
    return { cardId: card.id, credential, expiresAt: card.expiresAt,
      qrPayload: credential };
  }

  @Post('validate')
  async validate(@Body() dto: ValidateCardDto, @Req() req: any) {
    const tokenHash = createHash('sha256').update(dto.credential).digest('hex');
    const card = await this.prisma.healthCard.findUnique({
      where: { tokenHash }, include: { patient: true },
    });
    if (!card || card.revokedAt || card.expiresAt < new Date()) {
      return { valid: false };
    }
    await this.prisma.auditLog.create({
      data: { userId: req.user.sub, patientId: card.patientId,
        action: 'HEALTH_CARD_SCANNED', resourceType: 'HEALTH_CARD', resourceId: card.id },
    });
    return { valid: true, patient: {
      id: card.patient.id, fullName: card.patient.fullName,
      dateOfBirth: card.patient.dateOfBirth,
    }};
  }
}
