using System.ComponentModel.DataAnnotations;

namespace Api.DTOs.Request.Authentication;

public class ForgotPasswordRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
}