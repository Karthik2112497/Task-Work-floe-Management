import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Role } from './roles.entity';
import { Permission } from '../permissions/permissions.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private roleRepo: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepo: Repository<Permission>,
  ) {}

  async findAll() {
    return this.roleRepo.find();
  }

  async findOne(id: number) {
    const role = await this.roleRepo.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async create(dto: CreateRoleDto) {
    const exists = await this.roleRepo.findOne({
      where: { name: dto.name },
    });
    if (exists) throw new BadRequestException('Role already exists');

    const role = this.roleRepo.create({
      name: dto.name,
      hierarchyLevel: dto.hierarchyLevel,
    });

    if (dto.permissions?.length) {
      const perms = await this.permissionRepo.find({
        where: { id: In(dto.permissions) },
      });
      role.permissions = perms;
    }

    return this.roleRepo.save(role);
  }

  async update(id: number, dto: UpdateRoleDto) {
    const role = await this.findOne(id);

    if (dto.name) role.name = dto.name;
    if (dto.hierarchyLevel) role.hierarchyLevel = dto.hierarchyLevel;

    if (dto.permissions) {
      const perms = await this.permissionRepo.find({
        where: { id: In(dto.permissions) },
      });
      role.permissions = perms;
    }

    return this.roleRepo.save(role);
  }

  async delete(id: number) {
    const role = await this.findOne(id);
    return this.roleRepo.remove(role);
  }
}
