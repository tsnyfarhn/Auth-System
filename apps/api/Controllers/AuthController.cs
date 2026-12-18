using Api.DTOs.Authentication;
using Api.DTOs.Request.Authentication;
using Api.DTOs.Response.Authentication;
using Api.DTOs.Response.Common;
using Api.Services.Authentication;
using Api.Settings;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController(AuthService authService, EmailVerificationService emailVerificationService, JwtSettings jwtSettings) : ControllerBase
{
    private readonly AuthService _authService = authService;
    private readonly EmailVerificationService _emailVerificationService = emailVerificationService;
    private readonly JwtSettings _jwtSettings = jwtSettings;

    [AllowAnonymous]
    [EnableRateLimiting("login")]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var result = await _authService.LoginAsync(request);

        if (!result.Success)
            return Unauthorized(new ApiResponse<object>
            {
                Success = result.Success,
                Message = result.Message
            });

        SetRefreshTokenCookie(result.RefreshToken!, request.RememberMe);

        return Ok(new ApiResponse<object>
        {
            Success = result.Success,
            Message = result.Message,
            Data = new LoginResponse
            {
                AccessToken = result.AccessToken!
            }
        });
    }

    [AllowAnonymous]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var refreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrWhiteSpace(refreshToken))
            return Unauthorized(new ApiResponse<object>
            {
                Success = false,
                Message = "Refresh token is missing."
            });

        var result = await _authService.LogoutAsync(
            new RefreshTokenRequest { RefreshToken = refreshToken }
        );

        if (!result.Success)
            return Unauthorized(new ApiResponse<object>
            {
                Success = result.Success,
                Message = result.Message
            });

        DeleteRefreshTokenCookie();

        return Ok(new ApiResponse<object>
        {
            Success = result.Success,
            Message = result.Message
        });
    }

    [AllowAnonymous]
    [HttpPost("logout-all")]
    public async Task<IActionResult> LogoutAll()
    {
        var refreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrWhiteSpace(refreshToken))
            return Unauthorized(new ApiResponse<object>
            {
                Success = false,
                Message = "Refresh token is missing."
            });

        var result = await _authService.LogoutAllAsync(
            new RefreshTokenRequest { RefreshToken = refreshToken }
        );

        if (!result.Success)
            return Unauthorized(new ApiResponse<object>
            {
                Success = result.Success,
                Message = result.Message
            });

        DeleteRefreshTokenCookie();

        return Ok(new ApiResponse<object>
        {
            Success = result.Success,
            Message = result.Message
        });
    }

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        var result = await _authService.RegisterAsync(request);

        if (!result.Success)
            return BadRequest(new ApiResponse<object>
            {
                Success = false,
                Message = result.Message
            });

        return Ok(new ApiResponse<object>
        {
            Success = true,
            Message = result.Message
        });
    }

    [AllowAnonymous]
    [HttpPost("verify-email")]
    public async Task<IActionResult> VerifyEmail(VerifyEmailRequest request)
    {
        var result = await _emailVerificationService.VerifyEmailAsync(request);

        if (!result.Success)
            return BadRequest(new ApiResponse<object>
            {
                Success = false,
                Message = result.Message
            });

        return Ok(new ApiResponse<object>
        {
            Success = true,
            Message = result.Message
        });
    }

    [AllowAnonymous]
    [HttpPost("resend-verify")]
    public async Task<IActionResult> ResendVerifyEmail(ResendVerifyRequest request)
    {
        var result = await _emailVerificationService.ResendOtpEmailAsync(request.Email);

        if (!result.Success)
            return BadRequest(new ApiResponse<object>
            {
                Success = false,
                Message = result.Message
            });

        return Ok(new ApiResponse<object>
        {
            Success = true,
            Message = result.Message
        });
    }

    [AllowAnonymous]
    [HttpPost("refresh-token")]
    public async Task<IActionResult> RefreshToken()
    {
        var refreshToken = Request.Cookies["refreshToken"];

        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return Unauthorized(new ApiResponse<object>
            {
                Success = false,
                Message = "Refresh token is missing."
            });
        }

        var result = await _authService.RefreshTokenAsync(
            new RefreshTokenRequest { RefreshToken = refreshToken }
        );

        if (!result.Success)
            return BadRequest(new ApiResponse<object>
            {
                Success = result.Success,
                Message = result.Message
            });

        SetRefreshTokenCookie(result.RefreshToken!, result.rememberMe);

        return Ok(new ApiResponse<object>
        {
            Success = result.Success,
            Message = result.Message,
            Data = new TokenResponse
            {
                AccessToken = result.AccessToken!
            }
        });
    }

    [AllowAnonymous]
    [EnableRateLimiting("forgot-password")]
    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordRequest request)
    {
        var result = await _authService.ForgotPasswordAsync(request);

        if (!result.Success)
            return BadRequest(new ApiResponse<object>
            {
                Success = result.Success,
                Message = result.Message
            });

        return Ok(new ApiResponse<object>
        {
            Success = result.Success,
            Message = result.Message
        });
    }

    [AllowAnonymous]
    [EnableRateLimiting("reset-password")]
    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordRequest request)
    {
        var result = await _authService.ResetPasswordAsync(request);

        if (!result.Success)
            return BadRequest(new ApiResponse<object>
            {
                Success = result.Success,
                Message = result.Message
            });

        return Ok(new ApiResponse<object>
        {
            Success = result.Success,
            Message = result.Message
        });
    }

    #region HELPER
    private void SetRefreshTokenCookie(string refreshToken, bool rememberMe)
    {
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Lax,
            Path = "/api/v1/auth"
        };

        if (rememberMe)
        {
            cookieOptions.MaxAge = TimeSpan.FromDays(_jwtSettings.RefreshTokenRememberMeExpiryDays);
        }
        else
        {
            cookieOptions.MaxAge = TimeSpan.FromDays(_jwtSettings.RefreshTokenExpiryDays);
        }

        Response.Cookies.Append("refreshToken", refreshToken, cookieOptions);
    }

    private void DeleteRefreshTokenCookie()
    {
        Response.Cookies.Delete("refreshToken", new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.Lax,
            Path = "/api/v1/auth"
        });
    }
    #endregion
}