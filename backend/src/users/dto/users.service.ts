import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hashPassword } from '../common/utils/password.util';
import { User } from './users.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../roles/roles.entity';
import { RoleEnum } from '../common/constants/roles';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private repo: Repository<User>,
    @InjectRepository(Role) private roleRepo: Repository<Role>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  /** Create a new user */
  async create(dto: CreateUserDto) {
    const exists = await this.findByEmail(dto.email);
    if (exists) throw new BadRequestException('Email already exists');

    const role =
      (await this.roleRepo.findOne({
        where: { name: dto.role || RoleEnum.STAFF },
      })) || null;

    const user = this.repo.create({
      ...dto,
      password: await hashPassword(dto.password),
      role: dto.role || RoleEnum.STAFF,
      roleEntity: role,
    });

    return this.repo.save(user);
  }

  /** Update user */
  async update(id: number, dto: UpdateUserDto) {
    const user = await this.findOne(id);
    if (!user) throw new NotFoundException('User not found');

    if (dto.password) dto.password = await hashPassword(dto.password);

    if (dto.role) {
      const role = await this.roleRepo.findOne({
        where: { name: dto.role },
      });
      if (!role) throw new BadRequestException('Invalid role');
      user.roleEntity = role;
      user.role = dto.role;
    }

    Object.assign(user, dto);
    return this.repo.save(user);
  }

  async delete(id: number) {
    const user = await this.findOne(id);
    if (!user) throw new NotFoundException('User not found');

    return this.repo.remove(user);
  }
}
