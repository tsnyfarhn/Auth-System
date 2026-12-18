using Api.Data;
using Api.DTOs.Authentication;
using Api.DTOs.Request.Authentication;
using Api.Models.Entities;
using Api.Services.Auditing;
using Api.Services.Security;
using Api.Services.Settings;
using Api.Settings;
using Microsoft.EntityFrameworkCore;

namespace Api.Services.Authentication;

public class AuthService(AuthDbContext context, JwtService jwtService, JwtSettings jwtSettings, PasswordService passwordService, RefreshTokenService refreshTokenService, EmailService emailService, EmailVerificationService emailVerificationService, ResetPasswordTokenService resetPasswordTokenService, ResetPasswordSettings resetPasswordSettings, AuthLogService authLogService, IConfiguration config, IHttpContextAccessor httpContextAccessor, ILogger<AuthService> logger)
{
    private readonly AuthDbContext _context = context;
    private readonly JwtService _jwtService = jwtService;
    private readonly JwtSettings _jwtSettings = jwtSettings;
    private readonly PasswordService _passwordService = passwordService;
    private readonly RefreshTokenService _refreshTokenService = refreshTokenService;
    private readonly EmailService _emailService = emailService;
    private readonly EmailVerificationService _emailVerificationService = emailVerificationService;
    private readonly ResetPasswordTokenService _resetPasswordTokenService = resetPasswordTokenService;
    private readonly ResetPasswordSettings _resetPasswordSettings = resetPasswordSettings;
    private readonly AuthLogService _authLogService = authLogService;
    private readonly IConfiguration _config = config;
    private readonly IHttpContextAccessor _httpContextAccessor = httpContextAccessor;
    private readonly ILogger<AuthService> _logger = logger;

    public async Task<(bool Success, string Message, string? AccessToken, string? RefreshToken)> LoginAsync(LoginRequest request)
    {
        // --- Request data ---
        var email = request.Email.Trim();
        var normalizedEmail = email.ToUpperInvariant();
        var password = request.Password;

        // --- Get user by email and validating ---
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.NormalizedEmail == normalizedEmail);

        if (user is null)
        {
            // --- Create auth log ---
            await _authLogService.LogAsync(
                null,
                "LOGIN_FAILED",
                "User",
                null,
                new
                {
                    Message = "Account not found."
                }
            );

            return (false, "User not found.", null, null);
        }

        if (!user.EmailConfirmed)
        {
            // --- Create auth log ---
            await _authLogService.LogAsync(
                user.Id,
                "LOGIN_REJECTED",
                "User",
                user.Id,
                new
                {
                    Message = "Email has not been verified."
                }
            );

            return (false, "Email has not been verified.", null, null);
        }

        if (!user.IsActive)
        {
            // --- Create auth log ---
            await _authLogService.LogAsync(
                user.Id,
                "LOGIN_REJECTED",
                "User",
                user.Id,
                new
                {
                    Message = "User account is inactive."
                }
            );

            return (false, "User account is inactive.", null, null);
        }

        // --- Check account lock ---
        if (user.LockoutEnd is not null)
        {
            if (user.LockoutEnd > DateTimeOffset.UtcNow)
            {
                // --- Create auth log ---
                await _authLogService.LogAsync(
                    user.Id,
                    "LOGIN_BLOCKED",
                    "User",
                    user.Id,
                    new
                    {
                        Message = "Login attempted while account was locked."
                    }
                );

                return (false, "Account is temporarily locked. Please try again later.", null, null);
            }

            user.FailedLoginAttempts = 0;
            user.LockoutEnd = null;
        }

        // --- Validate password ---
        var isPasswordValid = _passwordService.VerifyPassword(password, user.Password);

        if (!isPasswordValid)
        {
            user.FailedLoginAttempts++;

            string action;
            object details;

            if (user.FailedLoginAttempts >= 5)
            {
                user.LockoutEnd = DateTimeOffset.UtcNow.AddMinutes(15);

                action = "ACCOUNT_LOCKED";
                details = new
                {
                    Message = "Accont locked after 5 failed login attempts.",
                    DurationMinutes = 15
                };
            }
            else
            {
                action = "LOGIN_FAILED";
                details = new
                {
                    Message = "Invalid password.",
                    FailedAttempts = user.FailedLoginAttempts
                };
            }

            user.UpdatedAt = DateTimeOffset.UtcNow;

            await _context.SaveChangesAsync();

            // --- Create auth log ---
            await _authLogService.LogAsync(
                user.Id,
                action,
                "User",
                user.Id,
                details
            );

            if (user.LockoutEnd is not null)
                return (false, "Too many failed attempts. Account locked for 15 minutes.", null, null);

            return (false, "Invalid email or password.", null, null);
        }

        // --- Update last login and auth log ---
        user.FailedLoginAttempts = 0;
        user.LockoutEnd = null;
        user.LastLoginAt = DateTimeOffset.UtcNow;
        user.UpdatedAt = DateTimeOffset.UtcNow;

        // --- Create auth log ---
        await _authLogService.LogAsync(
            user.Id,
            "LOGIN_SUCCESS",
            "User",
            user.Id,
            new
            {
                Message = "User logged in successfully."
            }
        );

        // --- Generate access token ---
        var accessToken = _jwtService.GenerateAccessToken(user);

        var refreshToken = _refreshTokenService.GenerateToken();
        var refreshTokenHash = _refreshTokenService.HashToken(refreshToken);
        var refreshTokenLifetime = request.RememberMe ? _jwtSettings.RefreshTokenRememberMeExpiryDays : _jwtSettings.RefreshTokenExpiryDays;

        // --- Save refresh token ---
        var refreshTokenEntity = new RefreshToken
        {
            UserId = user.Id,
            Token = refreshTokenHash,
            RememberMe = request.RememberMe,
            ExpiresAt = DateTimeOffset.UtcNow.AddDays(refreshTokenLifetime),
            CreatedAt = DateTimeOffset.UtcNow,
            CreatedByIp = _httpContextAccessor.HttpContext?.Connection.RemoteIpAddress?.ToString()
        };

        _context.RefreshTokens.Add(refreshTokenEntity);

        await _context.SaveChangesAsync();

        return (true, "Login successful.", accessToken, refreshToken);
    }

    public async Task<(bool Success, string Message)> LogoutAsync(RefreshTokenRequest request)
    {
        var tokenHash = _refreshTokenService.HashToken(request.RefreshToken);

        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // --- Find refresh token owner
            var tokenOwner = await _context.RefreshTokens
                .AsNoTracking()
                .Where(rt => rt.Token == tokenHash)
                .Select(rt => new { rt.UserId })
                .FirstOrDefaultAsync();

            if (tokenOwner is null)
                return (false, "Invalid refresh token.");

            // --- Lock and validate user ---
            var user = await _context.Users
                .FromSqlInterpolated($"""
                    SELECT *
                    FROM auth."user"
                    WHERE "Id" = {tokenOwner.UserId}
                    FOR UPDATE
                """)
                .FirstOrDefaultAsync();

            if (user is null)
                return (false, "User not found");

            // --- Lock and validate refresh token transaction ---
            var storedToken = await _context.RefreshTokens
                .FromSqlInterpolated($"""
                    SELECT * 
                    FROM auth.refresh_token
                    WHERE "Token" = {tokenHash}
                    FOR UPDATE
                """)
                .FirstOrDefaultAsync();

            if (storedToken is null)
                return (false, "Invalid refresh token.");

            if (storedToken.RevokedAt is not null)
                return (false, "Refresh token has alreafy been revoked.");

            if (storedToken.ExpiresAt <= DateTimeOffset.UtcNow)
                return (false, "Refresh token has expired.");

            // --- Revoke refresh token ---
            storedToken.RevokedAt = DateTimeOffset.UtcNow;

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            // --- Create auth log ---
            await _authLogService.LogAsync(
                user.Id,
                "LOGOUT_SUCCESS",
                "User",
                user.Id,
                new
                {
                    Message = "User logged out successfully."
                }
            );

            return (true, "Logout successful.");
        }
        catch (Exception exception)
        {
            await transaction.RollbackAsync();

            // --- Logger ---
            _logger.LogError(
                exception,
                "Failed to log out user using a refresh token."
            );

            throw;
        }
    }

    public async Task<(bool Success, string Message)> LogoutAllAsync(RefreshTokenRequest request)
    {
        var tokenHash = _refreshTokenService.HashToken(request.RefreshToken);

        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // --- Find refresh token owner
            var tokenOwner = await _context.RefreshTokens
                .AsNoTracking()
                .Where(rt => rt.Token == tokenHash)
                .Select(rt => new { rt.UserId })
                .FirstOrDefaultAsync();

            if (tokenOwner is null)
                return (false, "Invalid refresh token.");

            // --- Lock and validate user ---
            var user = await _context.Users
                .FromSqlInterpolated($"""
                    SELECT *
                    FROM auth."user"
                    WHERE "Id" = {tokenOwner.UserId}
                    FOR UPDATE
                """)
                .FirstOrDefaultAsync();

            if (user is null)
                return (false, "User not found");

            // --- Lock and validate refresh token transaction ---
            var storedToken = await _context.RefreshTokens
                .FromSqlInterpolated($"""
                    SELECT * 
                    FROM auth.refresh_token
                    WHERE "Token" = {tokenHash}
                    FOR UPDATE
                """)
                .FirstOrDefaultAsync();

            if (storedToken is null)
                return (false, "Invalid refresh token.");

            if (storedToken.RevokedAt is not null)
                return (false, "Refresh token has alreafy been revoked.");

            if (storedToken.ExpiresAt <= DateTimeOffset.UtcNow)
                return (false, "Refresh token has expired.");

            // --- Get and revoke all active refresh tokens ---
            var activeTokens = await _context.RefreshTokens
                .Where(rt =>
                    rt.UserId == storedToken.UserId &&
                    rt.RevokedAt == null &&
                    rt.ExpiresAt > DateTimeOffset.UtcNow)
                .ToListAsync();

            foreach (var token in activeTokens)
            {
                token.RevokedAt = DateTimeOffset.UtcNow;
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            // --- Create auth log ---
            await _authLogService.LogAsync(
                user.Id,
                "LOGOUT_ALL_SUCCESS",
                "User",
                user.Id,
                new
                {
                    Message = "User logged out from all devices successfully.",
                    RevokedSessions = activeTokens.Count
                }
            );

            return (true, "Logout from all devices successful.");
        }
        catch (Exception exception)
        {
            await transaction.RollbackAsync();

            // --- Logger ---
            _logger.LogError(
                exception,
                "Failed to log out user from all devices."
            );

            throw;
        }
    }

    public async Task<(bool Success, string Message)> RegisterAsync(RegisterRequest request)
    {
        // --- Request data ---
        var email = request.Email.Trim();
        var normalizedEmail = email.ToUpperInvariant();
        var passwordHash = _passwordService.HashPassword(request.Password);

        // --- Validate domain configured ---
        var allowedDomain = _config["AllowedRegistration:EmailDomain"] ??
            throw new InvalidOperationException("Registration email domain is not configured.");

        // --- Validate company email address ---
        var emailParts = email.Split('@');

        if (emailParts.Length != 2 ||
            string.IsNullOrWhiteSpace(emailParts[0]) ||
            !emailParts[1].Equals(allowedDomain.Trim(), StringComparison.OrdinalIgnoreCase)
        )
            return (false, "Only company email addresses are allowd.");

        // --- Validate email exist ---
        var emailExists = await _context.Users.AnyAsync(u => u.NormalizedEmail == normalizedEmail);

        if (emailExists)
            return (false, "Email is already registered.");

        // --- Validate default role ---
        var employeeRole = await _context.Roles.FirstOrDefaultAsync(r => r.NormalizedName == "EMPLOYEE") ??
            throw new InvalidOperationException("Default Employee role was not found.");

        // --- Create user ---
        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = email,
            NormalizedEmail = normalizedEmail,
            Password = passwordHash,
            EmailConfirmed = false,
            IsActive = true,
            CreatedAt = DateTimeOffset.UtcNow,
            UpdatedAt = DateTimeOffset.UtcNow
        };

        // --- Assign default role
        var userRole = new UserRole
        {
            UserId = user.Id,
            RoleId = employeeRole.Id,
            AssignedBy = user.Id,
            AssignedAt = DateTimeOffset.UtcNow
        };

        // --- Save to database ---
        _context.Users.Add(user);
        _context.UserRoles.Add(userRole);

        await _context.SaveChangesAsync();

        // --- Create auth log ---
        await _authLogService.LogAsync(
            user.Id,
            "REGISTER_SUCCESS",
            "User",
            user.Id,
            new
            {
                Message = "User registered succcessfully."
            }
        );

        // --- Send email verification ---
        await _emailVerificationService.SendOtpEmailAsync(user);

        return (true, "Registration successful. Please check your email to verify your account.");
    }

    public async Task<(bool Success, string Message, string? AccessToken, string? RefreshToken, bool rememberMe)> RefreshTokenAsync(RefreshTokenRequest request)
    {
        var tokenHash = _refreshTokenService.HashToken(request.RefreshToken);

        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // --- Find and validate refresh token owner ---
            var tokenOwner = await _context.RefreshTokens
                .AsNoTracking()
                .Where(rt => rt.Token == tokenHash)
                .Select(rt => new { rt.UserId })
                .FirstOrDefaultAsync();

            if (tokenOwner is null)
                return (false, "Invalid refresh token.", null, null, false);

            // --- Lock and validate user ---
            var user = await _context.Users
                .FromSqlInterpolated($"""
                    SELECT *
                    FROM auth.user
                    WHERE "Id" = {tokenOwner.UserId}
                    FOR UPDATE
                """)
                .FirstOrDefaultAsync();

            if (user is null)
                return (false, "User not found.", null, null, false);

            // --- Lock refresh token transaction and validate ---
            var storedToken = await _context.RefreshTokens
                .FromSqlInterpolated($"""
                    SELECT * 
                    FROM auth.refresh_token
                    WHERE "Token" = {tokenHash}
                    FOR UPDATE
                """)
                .FirstOrDefaultAsync();

            if (storedToken is null)
                return (false, "Invalid refresh token.", null, null, false);

            if (storedToken.RevokedAt is not null)
            {
                // --- Check refresh token reuse and revoke all active refresh tokens ---
                if (storedToken.ReplacedByTokenId is not null)
                {
                    var activeTokens = await _context.RefreshTokens
                        .Where(rt =>
                            rt.UserId == storedToken.UserId &&
                            rt.RevokedAt == null)
                        .ToListAsync();

                    foreach (var token in activeTokens)
                    {
                        token.RevokedAt = DateTimeOffset.UtcNow;
                    }

                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    // --- Create auth log ---
                    await _authLogService.LogAsync(
                        user.Id,
                        "REFRESH_TOKEN_REUSE_DETECTED",
                        "User",
                        user.Id,
                        new
                        {
                            Message = "Refresh token reuse detected. All sessions have been revoked."
                        }
                    );

                    return (false, "Refresh token reuse detected. All sessions have been revoked.", null, null, false);
                }

                return (false, "Refresh token has been revoked.", null, null, false);
            }

            if (storedToken.ExpiresAt <= DateTimeOffset.UtcNow)
                return (false, "Refresh token has expired.", null, null, false);

            if (!user.EmailConfirmed)
                return (false, "Email has not been verified.", null, null, false);

            if (!user.IsActive)
                return (false, "User account is inactive.", null, null, false);

            // --- Revoke old refresh token ---
            storedToken.RevokedAt = DateTimeOffset.UtcNow;

            // --- Generate new token ---
            var accessToken = _jwtService.GenerateAccessToken(user);

            var newRefreshToken = _refreshTokenService.GenerateToken();
            var newRefreshTokenHash = _refreshTokenService.HashToken(newRefreshToken);

            // --- Determine refresh token lifetime ---
            var refreshTokenLifetime = storedToken.RememberMe ? _jwtSettings.RefreshTokenRememberMeExpiryDays : _jwtSettings.RefreshTokenExpiryDays;

            var newRefreshTokenEntity = new RefreshToken
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                Token = newRefreshTokenHash,
                RememberMe = storedToken.RememberMe,
                ExpiresAt = DateTimeOffset.UtcNow.AddDays(refreshTokenLifetime),
                CreatedAt = DateTimeOffset.UtcNow,
                CreatedByIp = _httpContextAccessor.HttpContext?.Connection.RemoteIpAddress?.ToString()
            };

            // --- Link old token to new token ---
            storedToken.ReplacedByTokenId = newRefreshTokenEntity.Id;

            _context.RefreshTokens.Add(newRefreshTokenEntity);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            // --- Create auth log ---
            await _authLogService.LogAsync(
                user.Id,
                "REFRESH_TOKEN_SUCCESS",
                "User",
                user.Id,
                new
                {
                    Message = "Refresh token successfully rotated."
                }
            );

            return (true, "Token refreshed successfully.", accessToken, newRefreshToken, storedToken.RememberMe);
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task<(bool Success, string Message)> ForgotPasswordAsync(ForgotPasswordRequest request)
    {
        // --- Find and validate user ---
        var normalizedEmail = request.Email.Trim().ToUpperInvariant();

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.NormalizedEmail == normalizedEmail);

        if (user is null)
            return (false, "User not found.");

        if (!user.EmailConfirmed)
            return (false, "Email has not been verified.");

        if (!user.IsActive)
            return (false, "User account is inactive.");

        // --- Revoke previous active reset tokens ---
        var previousTokens = await _context.ResetPasswordTokens
            .Where(prt =>
                prt.UserId == user.Id &&
                prt.UsedAt == null &&
                prt.RevokedAt == null)
            .ToListAsync();

        foreach (var previousToken in previousTokens)
        {
            previousToken.RevokedAt = DateTimeOffset.UtcNow;
        }

        // --- Generate reset token ---
        var rawToken = _resetPasswordTokenService.GenerateToken();
        var tokenHash = _resetPasswordTokenService.HashToken(rawToken);

        var passwordResetToken = new ResetPasswordToken
        {
            UserId = user.Id,
            Token = tokenHash,
            ExpiresAt = _resetPasswordTokenService.GetExpiryDate()
        };

        _context.ResetPasswordTokens.Add(passwordResetToken);

        await _context.SaveChangesAsync();

        // --- Create reset link --
        var resetUrl = _config["Frontend:ResetPasswordUrl"] ??
            throw new InvalidOperationException("Password reset URL is missing.");

        var resetLink = $"{resetUrl}?token={Uri.EscapeDataString(rawToken)}";

        var htmlBody =
            $"""
                <h2>Verify Your Email Address</h2>

                <p>Hello {user.Email},</p>

                <p>We received a request to reset your password.</p>

                <p>Click the link below to reset yout password:</p>

                <a href="{resetLink}">Reset Password</a>

                <p>This code will expire in {_resetPasswordSettings.TokenExpiryMinutes} minutes.</P>

                <p>If you did not request a password, you can safely ignore this email.</p>
            """;

        // --- Send reset email ---
        try
        {
            await _emailService.SendEmailAsync(
                user.Email,
                "Password Reset Request",
                htmlBody
            );
        }
        catch
        {
            // --- Revoke token if email failed ---
            passwordResetToken.RevokedAt = DateTimeOffset.UtcNow;

            await _context.SaveChangesAsync();
            throw;
        }

        // --- Create auth log ---
        await _authLogService.LogAsync(
            user.Id,
            "PASSWORD_RESET_REQUESTED",
            "User",
            user.Id,
            new
            {
                Message = "Password reset email sent successfully."
            }
        );

        return (true, "Password reset link has been sent.");
    }

    public async Task<(bool Success, string Message)> ResetPasswordAsync(ResetPasswordRequest request)
    {
        // --- Validate password ---
        if (request.NewPassword != request.ConfirmNewPassword)
            return (false, "Password confirmation does not match.");

        // --- Find and validate reset token ---
        var tokenHash = _resetPasswordTokenService.HashToken(request.Token);

        var storedToken = await _context.ResetPasswordTokens
            .AsNoTracking()
            .FirstOrDefaultAsync(prt => prt.Token == tokenHash);

        if (storedToken == null)
            return (false, "Invalid password reset token.");

        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // --- Atomically validate and use password reset token --
            var affectedRows = await _context.ResetPasswordTokens
                .Where(prt =>
                    prt.Id == storedToken.Id &&
                    prt.UsedAt == null &&
                    prt.RevokedAt == null &&
                    prt.ExpiresAt > DateTimeOffset.UtcNow)
                .ExecuteUpdateAsync(setters =>
                    setters.SetProperty(prt => prt.UsedAt, DateTimeOffset.UtcNow));

            if (affectedRows == 0)
            {
                await transaction.RollbackAsync();
                return (false, "Invalid or expired password reset token.");
            }

            // --- Find User ---
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == storedToken.UserId);

            if (user is null)
            {
                await transaction.RollbackAsync();
                return (false, "User not found.");
            }

            if (!user.IsActive)
            {
                await transaction.RollbackAsync();
                return (false, "User account is inactive.");
            }

            // --- Update password ---
            user.Password = _passwordService.HashPassword(request.NewPassword);
            user.UpdatedAt = DateTimeOffset.UtcNow;

            // --- Revoke other unused passwrod reset tokens ---
            await _context.ResetPasswordTokens
                .Where(prt =>
                    prt.UserId == user.Id &&
                    prt.Id != storedToken.Id &&
                    prt.UsedAt == null &&
                    prt.RevokedAt == null)
                .ExecuteUpdateAsync(setters =>
                    setters.SetProperty(prt => prt.RevokedAt, DateTimeOffset.UtcNow));

            // --- Revoke all active refresh tokens ---
            await _context.RefreshTokens
                .Where(rt =>
                    rt.UserId == user.Id &&
                    rt.RevokedAt == null &&
                    rt.ExpiresAt > DateTimeOffset.UtcNow)
                .ExecuteUpdateAsync(setters =>
                    setters.SetProperty(rt => rt.RevokedAt, DateTimeOffset.UtcNow));

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            // --- Create auth log ---
            await _authLogService.LogAsync(
                user.Id,
                "PASSWORD_RESET_SUCCESS",
                "User",
                user.Id,
                new
                {
                    Message = "User successfully reset their password."
                }
            );

            return (true, "Password reset successful.");
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }
}