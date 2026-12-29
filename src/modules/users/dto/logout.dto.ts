import { IsInt , IsPositive } from "class-validator"

export class LogoutDTO {
    @IsInt()
    @IsPositive()
    flag! : number
}