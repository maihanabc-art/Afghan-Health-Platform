import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
class CreateHospitalDto {
  @IsString() @MinLength(2) name: string;
  @IsOptional() @IsString() province?: string;
  @IsOptional() @IsString() district?: string;
  @IsOptional() @IsString() address?: string;
}
@ApiTags('hospitals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('hospitals')
export class HospitalsController {
  constructor(private prisma: PrismaService) {}
  @Get() list() { return this.prisma.hospital.findMany({ orderBy: { name: 'asc' } }); }
  @Post() @Roles('PLATFORM_ADMIN')
  create(@Body() dto: CreateHospitalDto) { return this.prisma.hospital.create({ data: dto }); }
}
