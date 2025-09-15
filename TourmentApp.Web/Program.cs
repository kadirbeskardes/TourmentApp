using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Localization;
using Microsoft.EntityFrameworkCore;
using System.Globalization;
using TourmentApp.Core;
using TourmentApp.Data;
using TourmentApp.Service;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddDbContext<TourmentAppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<ITestService, TestService>();
builder.Services.AddScoped<IPlayService, PlayService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowMobileApp", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddControllersWithViews()
    .AddViewLocalization()
    .AddDataAnnotationsLocalization();

// Authentication: Cookie for MVC, JWT (Bearer) for API. We keep default cookie for web pages
// and explicitly reference the Bearer scheme in API controllers. Extra logging added for debugging 401 issues.
builder.Services.AddAuthentication(options =>
    {
        options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = CookieAuthenticationDefaults.AuthenticationScheme;
    })
    .AddCookie(options =>
    {
        options.LoginPath = "/Account/Login";
    })
    .AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options =>
    {
        var jwtKey = builder.Configuration["Jwt:Key"] ?? string.Empty;

        if (string.IsNullOrWhiteSpace(jwtKey))
        {
            Console.WriteLine("WARNING: Jwt:Key configuration value is empty. Token validation will fail.");
        }

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.FromMinutes(2) // Daha düşük skew daha hızlı expire farkı tespiti
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                // Authorization header gerçekten geliyor mu kontrolü
                var authHeader = context.Request.Headers["Authorization"].ToString();
                if (!string.IsNullOrEmpty(authHeader))
                {
                    var logger = context.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>()
                        .CreateLogger(nameof(JwtBearerEvents));
                    logger.LogInformation("OnMessageReceived Authorization header present (length={Length}).", authHeader.Length);
                }
                return Task.CompletedTask;
            },
            OnAuthenticationFailed = context =>
            {
                var loggerFactory = context.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>();
                var logger = loggerFactory.CreateLogger(nameof(JwtBearerEvents));
                logger.LogError(context.Exception, "JWT Authentication failed: {ExceptionMessage}", context.Exception.Message);
                return Task.CompletedTask;
            },
            OnTokenValidated = context =>
            {
                var loggerFactory = context.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>();
                var logger = loggerFactory.CreateLogger(nameof(JwtBearerEvents));
                var nameId = context.Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                logger.LogInformation("JWT Token validated successfully. NameIdentifier={NameId}", nameId);
                return Task.CompletedTask;
            },
            OnChallenge = context =>
            {
                // Varsayılan davranışı bozmayalım ama ek log atalım
                var loggerFactory = context.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>();
                var logger = loggerFactory.CreateLogger(nameof(JwtBearerEvents));
                logger.LogWarning("JWT Challenge triggered. Error={Error} Description={ErrorDescription}", context.Error, context.ErrorDescription);
                return Task.CompletedTask;
            }
        };
    });
builder.Services.AddApplicationInsightsTelemetry();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();

// Static files (önce) -> Routing -> CORS -> Auth sırası tavsiye edilir.
app.UseStaticFiles();
app.UseRouting();
app.UseCors("AllowMobileApp");

app.UseXContentTypeOptions();
app.UseXfo(o => o.Deny());
app.UseCsp(o => o.BlockAllMixedContent());

var supportedCultures = new[]
{
    new CultureInfo("en"),
    new CultureInfo("tr")
};

app.UseRequestLocalization(new RequestLocalizationOptions
{
    DefaultRequestCulture = new RequestCulture("en"),
    SupportedCultures = supportedCultures,
    SupportedUICultures = supportedCultures
});

app.UseAuthentication();
app.UseAuthorization();
app.MapGet("/", (ILogger<Program> logger) =>
{
    logger.LogInformation("Application Insights logu çalışıyor!");
    return "Hello from Azure App Service!";
});
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.MapControllers();

app.Run();