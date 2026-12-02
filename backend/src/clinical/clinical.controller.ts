import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsArray, IsDateString, IsOptional, IsString, MinLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

class CreateVisitDto {
  @IsString() patientId: string;
  @IsString() hospitalId: string;
  @IsOptional() @IsDateString() visitDate?: string;
  @IsOptional() @IsString() symptoms?: string;
  @IsOptional() @IsString() clinicalNotes?: string;
}
class DiagnosisDto {
  @IsString() @MinLength(2) description: string;
  @IsOptional() @IsString() code?: string;
  @IsOptional() @IsString() codingSystem?: string;
}
class PrescriptionItemDto {
  @IsString() @MinLength(2) medicationName: string;
  @IsString() dosage: string;
  @IsOptional() @IsString() strength?: string;
  @IsOptional() @IsString() route?: string;
  @IsOptional() @IsString() frequency?: string;
  @IsOptional() durationDays?: number;
  @IsOptional() @IsString() instructions?: string;
}
class CreatePrescriptionDto {
  @IsArray() @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items: PrescriptionItemDto[];
}
@ApiTags('clinical')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class ClinicalController {
  constructor(private prisma: PrismaService) {}

  @Post('visits')
  async createVisit(@Body() dto: CreateVisitDto, @Req() req: any) {
    const visit = await this.prisma.visit.create({
      data: {
        patientId: dto.patientId, hospitalId: dto.hospitalId,
        doctorId: req.user.sub,
        visitDate: dto.visitDate ? new Date(dto.visitDate) : new Date(),
        symptoms: dto.symptoms, clinicalNotes: dto.clinicalNotes,
      },
    });
    await this.prisma.auditLog.create({
      data: { userId: req.user.sub, patientId: dto.patientId,
        hospitalId: dto.hospitalId, action: 'VISIT_CREATED',
        resourceType: 'VISIT', resourceId: visit.id },
    });
    return visit;
  }

  @Get('visits/:id')
  getVisit(@Param('id') id: string) {
    return this.prisma.visit.findUnique({
      where: { id }, include: { diagnoses: true, prescriptions: { include: { items: true } } },
    });
  }

  @Post('visits/:id/diagnoses')
  addDiagnosis(@Param('id') id: string, @Body() dto: DiagnosisDto) {
    return this.prisma.diagnosis.create({ data: { ...dto, visitId: id } });
  }

  @Post('visits/:id/prescriptions')
  async createPrescription(@Param('id') id: string, @Body() dto: CreatePrescriptionDto, @Req() req: any) {
    return this.prisma.$transaction(async tx => {
      const visit = await tx.visit.findUnique({ where: { id } });
      if (!visit) throw new Error('Visit not found');
      const prescription = await tx.prescription.create({
        data: {
          visitId: id, doctorId: req.user.sub, status: 'ISSUED',
          items: { create: dto.items },
        },
        include: { items: true },
      });
      await tx.auditLog.create({
        data: { userId: req.user.sub, patientId: visit.patientId,
          hospitalId: visit.hospitalId, action: 'PRESCRIPTION_ISSUED',
          resourceType: 'PRESCRIPTION', resourceId: prescription.id },
      });
      return prescription;
    });
  }

  @Get('prescriptions/:id')
  getPrescription(@Param('id') id: string) {
    return this.prisma.prescription.findUnique({ where: { id }, include: { items: true, visit: true } });
  }

  @Post('prescriptions/:id/dispense')
  async dispense(@Param('id') id: string, @Body() body: { pharmacyName: string; notes?: string }, @Req() req: any) {
    return this.prisma.$transaction(async tx => {
      const p = await tx.prescription.findUnique({ where: { id }, include: { visit: true } });
      if (!p || p.status === 'CANCELLED') throw new Error('Prescription unavailable');
      const result = await tx.dispensation.create({
        data: { prescriptionId: id, pharmacistUserId: req.user.sub,
          pharmacyName: body.pharmacyName, notes: body.notes },
      });
      await tx.prescription.update({ where: { id }, data: { status: 'DISPENSED' } });
      await tx.auditLog.create({
        data: { userId: req.user.sub, patientId: p.visit.patientId,
          hospitalId: p.visit.hospitalId, action: 'PRESCRIPTION_DISPENSED',
          resourceType: 'PRESCRIPTION', resourceId: id },
      });
      return result;
    });
  }
}
