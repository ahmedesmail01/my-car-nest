import { MiddlewareConsumer, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { AuthService } from './auth.service.js';
import { CurrentUserMiddleware } from './middlwares/current-user.milddleware.js';
// import { CurrentUserInterceptor } from './interceptors/current-user.interceptor.js';
// import { APP_INTERCEPTOR } from '@nestjs/core';

@Module({
    imports: [TypeOrmModule.forFeature([User])],
    controllers: [UsersController],
    providers: [UsersService, AuthService, 
        // {
        //     provide: APP_INTERCEPTOR,
        //     useClass: CurrentUserInterceptor
        // }
        ],
})
export class UsersModule {
    configure(consumer:MiddlewareConsumer){
        consumer.apply(
            CurrentUserMiddleware
        ).forRoutes('*')
    }
}
