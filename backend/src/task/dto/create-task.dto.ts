import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsOptional()
  priority?: 'low' | 'normal' | 'high';

  @IsOptional()
  assignedTo?: number;
}
