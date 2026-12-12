const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');
const { setTokenCookies, clearTokenCookies } = require('../utils/jwt');

class AuthController {
  async register(req, res, next) {
    try {
      const { fullName, email, password } = req.body;
      const result = await authService.registerUser({ fullName, email, password });

      setTokenCookies(res, result.accessToken, result.refreshToken);

      return sendSuccess(res, 'Registration successful', {
        user: result.user,
      }, 201);
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.loginUser({ email, password });

      setTokenCookies(res, result.accessToken, result.refreshToken);

      return sendSuccess(res, 'Login successful', {
        user: result.user,
      });
    } catch (error) {
      next(error);
    }
  }

  async refresh(req, res, next) {
    try {
      const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
      const result = await authService.refreshTokens(refreshToken);

      setTokenCookies(res, result.accessToken, result.refreshToken);

      return sendSuccess(res, 'Tokens refreshed successfully', {
        user: result.user,
      });
    } catch (error) {
      clearTokenCookies(res);
      next(error);
    }
  }

  async logout(req, res, next) {
    try {
      const userId = req.user?.id || req.user?._id;
      await authService.logoutUser(userId);
      clearTokenCookies(res);

      return sendSuccess(res, 'Logged out successfully');
    } catch (error) {
      clearTokenCookies(res);
      next(error);
    }
  }

  async me(req, res, next) {
    try {
      return sendSuccess(res, 'Current user profile fetched', {
        user: {
          id: req.user._id,
          fullName: req.user.fullName,
          email: req.user.email,
          role: req.user.role,
          isVerified: req.user.isVerified,
          isProfileCompleted: req.user.isProfileCompleted,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
