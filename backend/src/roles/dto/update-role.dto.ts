import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpdateRoleDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  hierarchyLevel?: number;

  @IsOptional()
  permissions?: number[];
}
