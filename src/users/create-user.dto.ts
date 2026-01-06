import { IsEmail, IsNotEmpty, Matches, MinLength } from "class-validator";


export class CreateUserDto {
  
  @IsEmail()
  email: string;

  @IsNotEmpty()
  name: string;

  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6)
  @Matches(/[A-Z]/, { message: 'Password must contain at least 1 upper case letter' })
  // @Matches(/[a-z]/, { message: 'Password must contain at least 1 lower case letter' })
  @Matches(/[0-9]/, { message: 'Password must contain at least 1 number' })
  @Matches(/[^a-zA-Z0-9]/, { message: 'Password must contain at least 1 special character' })
  password: string;
}