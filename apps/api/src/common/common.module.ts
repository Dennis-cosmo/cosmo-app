import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { S3Service } from "./services/s3.service";
import { EmailService } from "./services/email.service";

@Module({
  imports: [ConfigModule],
  providers: [S3Service, EmailService],
  exports: [S3Service, EmailService],
})
export class CommonModule {}
