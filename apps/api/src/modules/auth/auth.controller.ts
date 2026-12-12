import { Body, Controller, Get, HttpCode, HttpStatus, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { type LoginDto, loginSchema, type RegisterDto, registerSchema } from './dto/auth.schema.js';
import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import type { AuthenticatedUser } from './authenticated-user.js';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly signInService: SignInService,
    ) {}

    @Public()
    @Get("health")
    getHealth(): string {
        return this.authService.getHealth();
    }

    @Public()
    @Post("register")
    register(@Body({ schema: registerSchema }) dto: RegisterDto) {
        return this.authService.register(dto);
    }

    @Public()
    @Post("login")
    @HttpCode(HttpStatus.OK)
    login(@Body({ schema: loginSchema }) dto: LoginDto) {
        return this.authService.login(dto);
    }

    @Get("me")
    @HttpCode(HttpStatus.OK)
    getMe(@CurrentUser() user: AuthenticatedUser) {
        return user;
    }

    @Post("logout")
    @HttpCode(HttpStatus.NO_CONTENT)
    async logout(): Promise<void> {
        const signedOut = await this.signInService.signOut();

        if (!signedOut) {
            throw new UnauthorizedException();
        }
    }
}
