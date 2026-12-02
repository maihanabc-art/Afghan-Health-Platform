import { Body, Controller, Get, Param, Post, Query, Req, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsDateString, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class CreatePatientDto {
  @IsString() @MinLength(2) fullName: string;
  @IsOptional() @IsDateString() dateOfBirth?: string;
  @IsOptional() @IsIn(['male', 'female', 'other', 'unknown']) sex?: string;
  @IsOptional() @IsString() bloodType?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() registeredAtHospitalId?: string;
}
@ApiTags('patients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('patients')
export class PatientsController {
  constructor(private prisma: PrismaService) {}

  @Post()
  async create(@Body() dto: CreatePatientDto, @Req() req: any) {
    const hospitalIds: string[] = req.user.hospitalIds ?? [];
    const isPlatformAdmin = (req.user.roles ?? []).includes('PLATFORM_ADMIN');
    const hospitalId = dto.registeredAtHospitalId ?? hospitalIds[0];
    if (!isPlatformAdmin && (!hospitalId || !hospitalIds.includes(hospitalId))) {
      throw new ForbiddenException('Hospital access denied');
    }
    const patient = await this.prisma.patient.create({
      data: {
        ...dto,
        registeredAtHospitalId: hospitalId,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
      },
    });
    await this.prisma.auditLog.create({
      data: {
        userId: req.user.sub, patientId: patient.id,
        hospitalId: dto.registeredAtHospitalId,
        action: 'PATIENT_CREATED', resourceType: 'PATIENT', resourceId: patient.id,
      },
    });
    return patient;
  }

  @Get()
  list(@Query('q') q?: string, @Req() req?: any) {
    const isPlatformAdmin = (req?.user?.roles ?? []).includes('PLATFORM_ADMIN');
    const hospitalIds: string[] = req?.user?.hospitalIds ?? [];
    return this.prisma.patient.findMany({
      where: {
        ...(isPlatformAdmin ? {} : { registeredAtHospitalId: { in: hospitalIds } }),
        ...(q ? { fullName: { contains: q, mode: 'insensitive' as const } } : {}),
      },
      orderBy: { createdAt: 'desc' }, take: 50,
    });
  }

  @Get(':id')
  async get(@Param('id') id: string, @Req() req: any) {
    const isPlatformAdmin = (req.user.roles ?? []).includes('PLATFORM_ADMIN');
    const hospitalIds: string[] = req.user.hospitalIds ?? [];
    const patient = await this.prisma.patient.findFirst({
      where: { id, ...(isPlatformAdmin ? {} : { registeredAtHospitalId: { in: hospitalIds } }) },
      include: { allergies: true, visits: { orderBy: { visitDate: 'desc' }, take: 20 } },
    });
    if (patient) await this.prisma.auditLog.create({
      data: { userId: req.user.sub, patientId: id, action: 'PATIENT_VIEWED',
        resourceType: 'PATIENT', resourceId: id },
    });
    return patient;
  }
}
