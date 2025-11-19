import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateRoleDto {
  @IsString()
  name: string;

  @IsInt()
  @Min(1)
  hierarchyLevel: number;

  @IsOptional()
  permissions?: number[];
}
