const userController = require('../../controllers/userController');
const userModel = require('../../models/userModel');
const { hashPassword, comparePassword } = require('../../utils/hash');
const jwt = require('jsonwebtoken');

// Mock dependencies
jest.mock('../../models/userModel');
jest.mock('../../utils/hash');
jest.mock('jsonwebtoken');

describe('User Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn()
    };
    jest.clearAllMocks();
  });

  describe('register', () => {
    test('should register a new user successfully', async () => {
      req.body = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      };

      userModel.findByEmail.mockResolvedValue(null);
      hashPassword.mockResolvedValue('hashedpassword');
      userModel.createUser.mockResolvedValue();

      await userController.register(req, res);

      expect(userModel.findByEmail).toHaveBeenCalledWith('test@example.com');
      expect(hashPassword).toHaveBeenCalledWith('password123');
      expect(userModel.createUser).toHaveBeenCalledWith({
        name: 'Test User',
        email: 'test@example.com',
        passwordHash: 'hashedpassword'
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ msg: 'Register successful!' });
    });

    test('should return error if email already exists', async () => {
      req.body = {
        name: 'Test User',
        email: 'existing@example.com',
        password: 'password123'
      };

      userModel.findByEmail.mockResolvedValue({ Email: 'existing@example.com' });

      await userController.register(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ msg: 'email has existed' });
      expect(userModel.createUser).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    test('should login successfully with valid credentials', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'password123'
      };

      const mockUser = {
        UserID: 1,
        Email: 'test@example.com',
        PasswordHash: 'hashedpassword',
        Role: 'user'
      };

      userModel.findByEmail.mockResolvedValue(mockUser);
      comparePassword.mockResolvedValue(true);
      jwt.sign.mockReturnValue('mocktoken');

      await userController.login(req, res);

      expect(userModel.findByEmail).toHaveBeenCalledWith('test@example.com');
      expect(comparePassword).toHaveBeenCalledWith('password123', 'hashedpassword');
      expect(jwt.sign).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        msg: 'Login successful!',
        token: 'mocktoken',
        role: 'user'
      });
    });

    test('should return error if user not found', async () => {
      req.body = {
        email: 'notfound@example.com',
        password: 'password123'
      };

      userModel.findByEmail.mockResolvedValue(null);

      await userController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ msg: 'Invalid email or password' });
    });

    test('should return error if password is incorrect', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      const mockUser = {
        UserID: 1,
        Email: 'test@example.com',
        PasswordHash: 'hashedpassword',
        Role: 'user'
      };

      userModel.findByEmail.mockResolvedValue(mockUser);
      comparePassword.mockResolvedValue(false);

      await userController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ msg: 'Invalid email or password' });
    });
  });

  describe('getAllUser', () => {
    test('should get all users successfully', async () => {
      const mockUsers = [
        { UserID: 1, Email: 'user1@example.com' },
        { UserID: 2, Email: 'user2@example.com' }
      ];

      userModel.getAllUser.mockResolvedValue(mockUsers);

      await userController.getAllUser(req, res);

      expect(userModel.getAllUser).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(mockUsers);
    });

    test('should handle errors when getting users', async () => {
      const error = new Error('Database error');
      userModel.getAllUser.mockRejectedValue(error);

      await userController.getAllUser(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.send).toHaveBeenCalledWith('Database error');
    });
  });
});

