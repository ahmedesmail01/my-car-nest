import { NestInterceptor, UseInterceptors } from "@nestjs/common";
import { ExecutionContext } from "@nestjs/common";
import { CallHandler } from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { plainToClass } from "class-transformer";
import { UserDto } from "../users/dtos/user.dto.js";


interface ClassConstructor {
    new (...args: any[]) : {}
}

export function Serialize(dto: ClassConstructor) {
    return  UseInterceptors(new SerializerInterceptor(dto));
}

export class SerializerInterceptor implements NestInterceptor {

    constructor (private dto: ClassConstructor) {}

    intercept(context: ExecutionContext, handler: CallHandler): Observable<any> {
        // console.log('Before...' 
        //     , context
        // );
        return handler.handle().pipe(
            map((data:any)=>{
                // console.log('After...' , data);

                // return data;

                return plainToClass(this.dto, data, {
                    excludeExtraneousValues: true
                })
            })
        );
        }
}