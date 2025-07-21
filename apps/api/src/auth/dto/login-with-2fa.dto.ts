import {
  IsEmail,
  IsNotEmpty,
  MinLength,
  IsOptional,
  IsString,
  Length,
  Matches,
} from "class-validator";

export class LoginWith2FADto {
  @IsEmail({}, { message: "El email debe ser válido" })
  @IsNotEmpty({ message: "El email es requerido" })
  email!: string;

  @IsNotEmpty({ message: "La contraseña es requerida" })
  @MinLength(8, { message: "La contraseña debe tener al menos 8 caracteres" })
  password!: string;

  @IsOptional()
  @IsString({ message: "El token 2FA debe ser una cadena de texto" })
  @Length(6, 8, { message: "El token 2FA debe tener entre 6 y 8 caracteres" })
  @Matches(/^[0-9]+$/, { message: "El token 2FA solo puede contener números" })
  twoFactorToken?: string;
}
