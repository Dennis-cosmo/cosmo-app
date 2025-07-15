import { IsOptional, IsString } from "class-validator";

export class RequestVisibilityDto {
  @IsOptional()
  @IsString()
  requestMessage?: string;
}
