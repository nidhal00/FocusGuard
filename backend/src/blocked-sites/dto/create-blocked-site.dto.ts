import { IsString, IsOptional } from 'class-validator';

export class CreateBlockedSiteDto {
  @IsString()
  domain: string;

  @IsOptional()
  @IsString()
  category?: string; // social | entertainment | news | custom
}
