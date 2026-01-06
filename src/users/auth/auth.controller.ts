import { Body, ClassSerializerInterceptor, Controller, Get, Post, SerializeOptions, UseInterceptors, Request, NotFoundException, UseGuards } from '@nestjs/common';
import { CreateUserDto } from '../create-user.dto';
import { User } from '../user.entity';
import { AuthService } from './auth.service';
import { LoginDto } from '../login.dto';
import { LoginResponse } from '../login.response';
import { UserService } from '../user/user.service';
import type { AuthRequest } from '../auth.request';
import { IsPublic } from '../decorators/public.decorators';
import { AdminResponse } from '../admin.response';
import { Roles } from '../decorators/roles.decorator';
import { Role } from '../role.enum';

@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor)
@SerializeOptions({ strategy: 'excludeAll' })
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService
  ) {}
 // 1) one endpoint for authenticating 
 // 2) one for creating the account

 @Post('/register')
 @IsPublic()
 async register(@Body() createUserDto: CreateUserDto): Promise<User> {
   const user = await this.authService.register(createUserDto);
   return user;
 }

 @Post('login')
 @IsPublic()
 async login(@Body() loginDto: LoginDto): Promise<LoginResponse> { // return the token
   const accessToken = await this.authService.login(loginDto.email, loginDto.password);
  //  return { accessToken };
   return new LoginResponse({ accessToken });
 }

 @Get('profile')
//  @UseGuards(AuthGuard) use global authguard instead
 async profile(@Request() request: AuthRequest): Promise<User> {
   const user = await this.userService.findOne(request.user.sub);
   
   if (!user) {
     throw new NotFoundException('User not found');
   }
   return user;
 }

 @Get('admin') // /auth/admin
 @Roles(Role.ADMIN) // using spread operator we can pass multiple roles
 async adminOnly(): Promise<AdminResponse> {
   return new AdminResponse({ message: 'This is for admins only!' });
 }

//  @Get('user') // /auth/user
//  @Roles(Role.ADMIN, Role.USER) // using spread operator we can pass multiple roles
//  async userOnly(): Promise<AdminResponse> {
//    return new AdminResponse({ message: 'You are a user' });
//  }
}
