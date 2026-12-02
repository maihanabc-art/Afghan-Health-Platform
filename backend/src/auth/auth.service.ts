import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.module';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email }, include: { hospitalLinks: true },
    });
    if (!user || user.status !== 'ACTIVE' ||
        !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const roles = user.hospitalLinks.map(x => x.role);
    const hospitalIds = user.hospitalLinks.map(x => x.hospitalId);
    const accessToken = await this.jwt.signAsync({
      sub: user.id, email: user.email, roles, hospitalIds,
    });
    await this.prisma.auditLog.create({
      data: { userId: user.id, action: 'LOGIN', resourceType: 'USER', resourceId: user.id },
    });
    return {
      accessToken, expiresIn: 900,
      user: { id: user.id, email: user.email, fullName: user.fullName, roles, hospitalIds },
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }, include: { hospitalLinks: true },
    });
    if (!user) throw new UnauthorizedException();
    return {
      id: user.id, email: user.email, fullName: user.fullName,
      roles: user.hospitalLinks.map(x => x.role),
      hospitalIds: user.hospitalLinks.map(x => x.hospitalId),
    };
  }
}
