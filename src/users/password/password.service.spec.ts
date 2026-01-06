import { Test, TestingModule } from '@nestjs/testing';
import { PasswordService } from './password.service';
import * as bcrypt from 'bcrypt';

// with the following, every time we call bcrypt module
// it will return a dummy implementation
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));
// this way bcrypt.hash & bcrypt.compare will not be called anymore

describe('PasswordService', () => {
  let service: PasswordService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PasswordService],
    }).compile();

    service = module.get<PasswordService>(PasswordService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // what to test?
  // hash()
  // plain text --> hash
  // for the same plain text, we should get the same hash
  // ---------------------
  // since bcrypt is an external library and it is laready tested
  // we should just test the service layer
  // so check if:
  // bcrypt.hash --> was called
  //             --> password was passed to it & salt was passed to it
  // this means we have to use: mocks & spies
  // mocks: to hide the external library with some dummy implementation
  // spies: to spy on hash function and check if it was called

  it('should hash the password', async () => {
    // Arrange
    const mockHash = 'hashed_password';
    // we mock the hash function to return a dummy implementation
    (bcrypt.hash as jest.Mock).mockResolvedValue(mockHash);
    // Act
    const password = 'password';
    const result = await service.hash(password);
    // Assert
    expect(bcrypt.hash).toHaveBeenCalledWith(password, 10); // spy
    expect(result).toBe(mockHash); // mock
  });

  it('should correctly verify the password', async () => {
    // 1) mock bcrypt.compare() - already done
    // 2) mock the resolved value
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    // 3) call the service method - verify()
    const result = await service.verify('plainPassword', 'hashPassword'); 
    // 4) bcrypt.compare was called with specific arguments
    expect(bcrypt.compare).toHaveBeenCalledWith('plainPassword', 'hashPassword');
    // 5) verify if the service method returned what bcrypt compare() did
    expect(result).toBe(true);
  });

  it('should fail on wrong password', async () => {
    // 1) mock bcrypt.compare() - already done
    // 2) mock the resolved value
    (bcrypt.compare as jest.Mock).mockResolvedValue(false);
    // 3) call the service method - verify()
    const result = await service.verify('plainPassword', 'hashPassword'); 
    // 4) bcrypt.compare was called with specific arguments
    expect(bcrypt.compare).toHaveBeenCalledWith('plainPassword', 'hashPassword');
    // 5) verify if the service method returned what bcrypt compare() did
    expect(result).toBe(false);
  });
});
