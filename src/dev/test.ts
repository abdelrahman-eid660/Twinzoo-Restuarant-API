import { Body, Controller, Post } from '@nestjs/common';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

class CheckDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsInt()
  @Min(1)
  qty!: number;
}

@Controller('dev')
export class ValidationCheckController {
  @Post('validation-check')
  check(@Body() body: CheckDto) {
    return body;
  }
}