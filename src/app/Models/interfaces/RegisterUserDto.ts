export interface RegisterUserDto {
    Name: string|undefined;
    Email: string|undefined;
    Password: string|undefined;
    PhoneNumber: string|undefined;
    UserRoles: string[]|undefined;
}           