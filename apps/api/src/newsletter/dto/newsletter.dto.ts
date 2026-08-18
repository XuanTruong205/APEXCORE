import { ApiProperty } from '@nestjs/swagger';
import { Equals, IsBoolean, IsEmail } from 'class-validator';

export class SubscribeNewsletterDto {
  @ApiProperty({ example: 'athlete@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: true, description: 'Explicit consent to receive marketing email' })
  @IsBoolean()
  @Equals(true, { message: 'Marketing consent is required to subscribe' })
  consent: boolean;
}

export class UnsubscribeNewsletterDto {
  @ApiProperty({ example: 'athlete@example.com' })
  @IsEmail()
  email: string;
}
