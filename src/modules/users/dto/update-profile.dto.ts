import { Type } from "class-transformer";
import { IsDate, IsEnum , IsOptional, IsString, Matches, MaxLength, MinLength, ValidateNested } from "class-validator";
import { GenderEnum } from "src/common/enum";
import type{ IUser } from "src/common/interface";

export class updateProfileDTO implements Partial<IUser>{
    @IsOptional()
    @IsDate()
    DOB?: Date;
    @IsOptional()
    @IsString()
    @MaxLength(55)
    @MinLength(2)
    userName?: string ;
    @IsOptional()
    @IsEnum(GenderEnum)
    gender?: GenderEnum;
    @IsOptional()
    @IsString()
    @Matches(/^((?:\+20|0020|20|0)?1[0125]\d{8}|(?:\+966|00966|966|0)?5\d{8}|(?:\+974|00974|974)?[3567]\d{7})$/)
    phone?: string ;
}