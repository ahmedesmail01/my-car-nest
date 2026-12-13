import { ValidationPipe } from '@nestjs/common';
import cookieSession from 'cookie-session';
export const setupApp = (app:any)=>{
    app.use(cookieSession(
    {

      keys: ['userId']
    }
  ))
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    })
  )
}