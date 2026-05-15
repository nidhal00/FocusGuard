import { IsOptional, IsString, IsNumber } from 'class-validator';

export class UpdateSessionDto {
  @IsOptional()
  @IsString()
  status?: string; // active | completed | abandoned

  @IsOptional()
  @IsNumber()
  completedPomodoros?: number;

  @IsOptional()
  @IsString()
  note?: string;
}
