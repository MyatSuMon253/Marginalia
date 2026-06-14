export class RegisterDto {
  email: string;
  name: string;
  password: string;
  phone?: string;
}

export class LoginDto {
  email: string;
  password: string;
}
