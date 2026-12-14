import { Expose, Transform } from "class-transformer"
import { IsLatitude, IsLongitude, IsNumber, IsString, Max, Min } from "class-validator"

export class ReportDto {

    @Expose()
    id: number

@Expose()    make: string

@Expose()    model: string


   @Expose()
    year: number

   @Expose()
    mileage: number

    @Expose()
    lng: number

    @Expose()
    lat: number

    @Expose()
    price: number

    @Expose()
    @Transform(({obj})=> obj.user.id)
    userId: number


}