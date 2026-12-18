using Api.Models.Base;

namespace Api.Models.Entities;

public class EmailVerifyToken : BaseEntity
{
    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public string Token { get; set; } = string.Empty;
    public int FailedAttempts { get; set; }
    public bool IsResend { get; set; } = false;

    public DateTimeOffset ExpiresAt { get; set; }
    public DateTimeOffset? UsedAt { get; set; }
    public DateTimeOffset? RevokedAt { get; set; }
}