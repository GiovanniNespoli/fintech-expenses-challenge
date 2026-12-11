import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import * as bcrypt from 'bcrypt';

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('dummy-password', 10);

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: CreateUserDto): Promise<AuthResponseDto> {
    const user = await this.users.create(dto);
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
    });

    return { accessToken, user };
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const findUser = await this.users.findByEmail(dto.email);
    const passwordMatches = await bcrypt.compare(
      dto.password,
      findUser?.passwordHash ?? DUMMY_PASSWORD_HASH,
    );

    if (!findUser || !passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const accessToken = await this.jwt.signAsync({
      sub: findUser.id,
    });

    return {
      accessToken,
      user: this.users.toResponse(findUser),
    };
  }
}
