import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsStrongPassword,
  Length,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { IsMatch } from 'src/common/decorator';
import { GenderEnum } from 'src/common/enum';

const PHONE_REGEX =
  /^((?:\+20|0020|20|0)?1[0125]\d{8}|(?:\+966|00966|966|0)?5\d{8}|(?:\+974|00974|974)?[3567]\d{7})$/;

export class LoginDTO {
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @IsStrongPassword()
  password!: string;

  @IsOptional()
  @IsString()
  FCM?: string;
  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}

export class SignupDTO {
  @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(55)
  userName!: string;

  @IsEmail()
  email!: string;

  @IsStrongPassword()
  @MaxLength(72) // bcrypt ignores everything after 72 bytes
  password!: string;

  @IsMatch('password')
  confirmPassword!: string;

  @IsOptional() @Matches(PHONE_REGEX)
  phone?: string;

  @IsOptional() @IsDateString()
  DOB?: string;

  @IsOptional() @IsEnum(GenderEnum)
  gender?: GenderEnum;
}

export class ResendOTPDTO {
  @IsNotEmpty()
  @IsEmail()
  email!: string;
}
export class ConfirmOTPDTO extends ResendOTPDTO {
  @IsNotEmpty()
  @Length(6)
  otp!: string;
}
export class ForgetPasswordDTO {
  @IsEmail()
  email?: string;

  @Matches(/^((?:\+20|0020|20|0)?1[0125]\d{8}|(?:\+966|00966|966|0)?5\d{8}|(?:\+974|00974|974)?[3567]\d{7})$/)
  phone?: string;
}

export class ResetPasswordDTO extends LoginDTO {}