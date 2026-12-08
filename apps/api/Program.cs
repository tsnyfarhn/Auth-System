using System.Threading.RateLimiting;
using Api.Authorization;
using Api.Data;
using Api.Services;
using Api.Services.Auditing;
using Api.Services.Authentication;
using Api.Services.Background;
using Api.Services.Security;
using Api.Services.Settings;
using Api.Services.UserManagement;
using Api.Settings;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// --- Database Connection ---
builder.Services.AddDbContext<AuthDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"))
);

#region SETTINGS
// --- JWT Settings ---
builder.Services.Configure<JwtSettings>(
    builder.Configuration.GetSection("JwtSettings")
);

builder.Services.AddSingleton(sp =>
    sp.GetRequiredService<IOptions<JwtSettings>>().Value
);

// --- OTP Settings ---
builder.Services.Configure<OtpSettings>(
    builder.Configuration.GetSection("OtpSettings")
);

builder.Services.AddSingleton(sp =>
    sp.GetRequiredService<IOptions<OtpSettings>>().Value
);

// --- Reset Password Settings ---
builder.Services.Configure<ResetPasswordSettings>(
    builder.Configuration.GetSection("ResetPasswordSettings")
);

builder.Services.AddSingleton(sp =>
    sp.GetRequiredService<IOptions<ResetPasswordSettings>>().Value
);
#endregion

// --- JWT Authentication ---
var jwtSettings = builder.Configuration.GetSection("JwtSettings").Get<JwtSettings>()!;
var secretKey = Convert.FromBase64String(jwtSettings.SecretKey);

// --- JWT Configurations ---
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(secretKey),
            ClockSkew = TimeSpan.Zero
        };
    });

// --- CORS Configurations ---
builder.Services.AddCors(
    options =>
    {
        options.AddPolicy("Web",
            policy =>
            {
                if (builder.Environment.IsDevelopment())
                {
                    policy.WithOrigins("https://localhost:5172")
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials();
                }
            }
        );
    }
);

// --- Handlers ---
builder.Services.AddScoped<IAuthorizationHandler, PermissionAuthorizationHandler>();

// --- Provider ---
builder.Services.AddSingleton<IAuthorizationPolicyProvider, PermissionPolicyProvider>();

// --- Authorization ---
builder.Services.AddAuthorization();

// --- Open API --
builder.Services.AddOpenApi();

// --- Controller ---
builder.Services.AddControllers();

// --- HTTP Context ---
builder.Services.AddHttpContextAccessor();

// --- Services ---
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<PermissionService>();
builder.Services.AddScoped<PasswordService>();
builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<RefreshTokenService>();
builder.Services.AddScoped<AuthLogService>();
builder.Services.AddScoped<EmailVerificationService>();
builder.Services.AddScoped<EmailService>();
builder.Services.AddScoped<OtpService>();
builder.Services.AddHostedService<RefreshTokenCleanupService>();
builder.Services.AddScoped<ResetPasswordTokenService>();

// --- Limiters ---
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("login", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true
            }
        )
    );

    options.AddPolicy("forgot-password", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 3,
                Window = TimeSpan.FromMinutes(5),
                QueueLimit = 0,
                AutoReplenishment = true
            }
        )
    );

    options.AddPolicy("reset-password", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(5),
                QueueLimit = 0,
                AutoReplenishment = true
            }
        )
    );
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseRouting();
app.UseCors("Web");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();