using System.Security.Cryptography;
using System.Text;
using Api.Services.Settings;

namespace Api.Services.Security;

public class ResetPasswordTokenService(ResetPasswordSettings settings)
{
    private readonly ResetPasswordSettings _settings = settings;

    public string GenerateToken()
    {
        var randomBytes = RandomNumberGenerator.GetBytes(32);

        return Convert.ToBase64String(randomBytes)
            .Replace("+", "-")
            .Replace("/", "_")
            .TrimEnd('=');
    }

    public string HashToken(string token)
    {
        var tokenBytes = Encoding.UTF8.GetBytes(token);
        var hashBytes = SHA256.HashData(tokenBytes);

        return Convert.ToHexString(hashBytes);
    }

    public DateTimeOffset GetExpiryDate()
    {
        return DateTimeOffset.UtcNow.AddMinutes(
            _settings.TokenExpiryMinutes
        );
    }
}