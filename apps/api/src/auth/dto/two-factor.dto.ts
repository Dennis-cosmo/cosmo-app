import { IsNotEmpty, IsString, Length, Matches } from "class-validator";

export class VerifyTwoFactorDto {
  @IsNotEmpty({ message: "El token 2FA es requerido" })
  @IsString({ message: "El token debe ser una cadena de texto" })
  @Length(6, 8, { message: "El token debe tener entre 6 y 8 caracteres" })
  @Matches(/^[0-9]+$/, { message: "El token solo puede contener números" })
  token!: string;
}

export class SetupTwoFactorDto {
  @IsNotEmpty({ message: "El token de verificación es requerido" })
  @IsString({ message: "El token debe ser una cadena de texto" })
  @Length(6, 6, { message: "El token debe tener exactamente 6 dígitos" })
  @Matches(/^[0-9]{6}$/, { message: "El token debe ser 6 dígitos numéricos" })
  verificationToken!: string;
}

export class DisableTwoFactorDto {
  @IsNotEmpty({ message: "El token 2FA es requerido para desactivar" })
  @IsString({ message: "El token debe ser una cadena de texto" })
  @Length(6, 8, { message: "El token debe tener entre 6 y 8 caracteres" })
  @Matches(/^[0-9]+$/, { message: "El token solo puede contener números" })
  token!: string;
}
