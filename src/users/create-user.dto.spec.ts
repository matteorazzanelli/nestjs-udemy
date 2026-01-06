import { validate } from "class-validator";
import { CreateUserDto } from "./create-user.dto";

describe('CreateUserDto', () => {
  let createUserDto = new CreateUserDto();

  beforeEach(() => {
    createUserDto = new CreateUserDto();
    createUserDto.email = 'l8oIq@example.com';
    createUserDto.name = 'John Doe';
    createUserDto.password = '123456Aa#';
  });

  // it('2+2=4', () => {
  //   expect(2 + 2).toBe(4);
  // });

  it('should validate complete valid data', async () => {
    // 3xA
    // Arrange
    // const createUserDto = new CreateUserDto();
    // createUserDto.email = 'l8oIq@example.com';
    // createUserDto.name = 'John Doe';
    // createUserDto.password = '123456';
    // Act
    const errors = await validate(createUserDto);
    // Assert
    expect(errors.length).toBe(0);
  });

  it('should fail on invalid email', async () => {
    // Arrange
    // const createUserDto = new CreateUserDto();
    createUserDto.email = 'invalid-email';
    // createUserDto.name = 'John Doe';
    // createUserDto.password = '123456';
    // Act
    const errors = await validate(createUserDto);
    // Assert
    expect(errors.length).toBe(1);
    expect(errors[0].property).toBe('email');
    expect(errors[0].constraints).toHaveProperty('isEmail');
  });

  // 1) 1 upper case letter
  // 2) 1 lower case letter
  // 3) 1 number
  // 4) 1 special character
  const testPassword = async (password: string, message: string) => {
    // Arrange
    createUserDto.password = password;
    // Act
    const errors = await validate(createUserDto);
    // Assert
    const passwordError = errors.find(error => error.property === 'password');
    const messages = Object.values(passwordError?.constraints || {});
    expect(messages).toContain(message);
  }
  it('should fail without 1 upper case letter', async () => {
    await testPassword('123456', 'Password must contain at least 1 upper case letter');
    
  });
  it('should fail without at least 1 number', async () => {
    await testPassword('Abcdef', 'Password must contain at least 1 number');
  });
  it('should fail without at least 1 special character', async () => {
    await testPassword('Abcdef1', 'Password must contain at least 1 special character');
  });
});