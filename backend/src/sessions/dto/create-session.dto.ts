import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateSessionDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  note?: string;
}
