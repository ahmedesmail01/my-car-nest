import { Body, ClassSerializerInterceptor, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Query, Session, UseGuards, UseInterceptors } from "@nestjs/common";
import { CreateUserDto } from "./dtos/create-user.dto.js";
import { UsersService } from "./users.service.js";
import { UpdateUserDto } from "./dtos/update-user.dto.js";
import { Serialize, SerializerInterceptor } from "../interceptors/serializer.interceptor.js";
import { UserDto } from "./dtos/user.dto.js";
import { AuthService } from "./auth.service.js";
import { User } from "./user.entity.js";
import { CurrentUser } from "./decorators/current-user.decorator.js";
import { AuthGuard } from "../guards/auth.guard.js";
// import { CurrentUserInterceptor } from "./interceptors/current-user.interceptor.js";

@Controller('users')
@Serialize(UserDto)
// @UseInterceptors(CurrentUserInterceptor)
export class UsersController {
    constructor(private usersService: UsersService,
        private AuthService: AuthService
    ) {}
    @Post('signup')
    async createUser(@Body() body: CreateUserDto, @Session() session: any) {
        // return this.usersService.create(body.email, body.password)
    //    return this.AuthService.signup(body.email, body.password);
    const user = await this.AuthService.signup(body.email, body.password);
    session.userId = user.id;
     
    return user;
    }

    @Post('signin')
    async signinUser(@Body() body: CreateUserDto, @Session() session: any) {
        const user = await this.AuthService.signin(body.email, body.password);
        session.userId = user.id;

        return user;
    }


    // who am I
    // @Post('whoami')
    // whoAmI(@Session() session: any) {
    //     return this.usersService.findOne(session.userId);
    // }

    @Post('whoami')
    @UseGuards(AuthGuard)
    whoAmI(@CurrentUser() user:User) {
        return user;
    }

    // sign out
    @Post('signout')
    signOut(@Session() session: any) {
        session.userId = null;
    }

    // @UseInterceptors(new SerializerInterceptor(UserDto))
    @Serialize(UserDto)
    @Get()
    findAllUsers(@Query('email') email?: string) {
        return this.usersService.find(email);
    }

    @Serialize(UserDto)
    @Get('/:id')    
    async findOneUser(@Param('id') id: number) {
        
        const user = await this.usersService.findOne(id);
        if (!user) {
            throw new NotFoundException('User not found with id ' + id );
        }
        return user;
    }

@Delete('/:id')
deleteUser(@Param('id') id: number) {
        return this.usersService.remove(id);
    }


    @Patch('/:id')
    updateUser(@Param('id') id: number, @Body() body: Partial<UpdateUserDto>) {
        return this.usersService.update(id, body);
    }

}

