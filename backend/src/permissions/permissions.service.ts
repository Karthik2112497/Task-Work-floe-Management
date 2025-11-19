import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './permissions.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private repo: Repository<Permission>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const perm = await this.repo.findOne({ where: { id } });
    if (!perm) throw new NotFoundException('Permission not found');
    return perm;
  }

  async create(dto: CreatePermissionDto) {
    const exists = await this.repo.findOne({
      where: { name: dto.name },
    });
    if (exists) throw new BadRequestException('Permission already exists');

    const permission = this.repo.create(dto);
    return this.repo.save(permission);
  }

  async delete(id: number) {
    const perm = await this.findOne(id);
    return this.repo.remove(perm);
  }
}
