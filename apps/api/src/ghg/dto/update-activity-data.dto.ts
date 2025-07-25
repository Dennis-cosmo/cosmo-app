import { PartialType } from "@nestjs/swagger";
import { CreateActivityDataDto } from "./create-activity-data.dto";

export class UpdateActivityDataDto extends PartialType(CreateActivityDataDto) {}
