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
using TourmentApp.Web.Middleware;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.ResponseCompression;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddDbContext<TourmentAppDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    
    // Azure App Service connection string check
    if (string.IsNullOrEmpty(connectionString))
    {
        connectionString = Environment.GetEnvironmentVariable("CUSTOMCONNSTR_DefaultConnection");
    }
    
    if (string.IsNullOrEmpty(connectionString))
    {
        connectionString = Environment.GetEnvironmentVariable("SQLAZURECONNSTR_DefaultConnection");
    }
    
    if (string.IsNullOrEmpty(connectionString))
    {
        throw new InvalidOperationException("Connection string 'DefaultConnection' not found in configuration, CUSTOMCONNSTR_DefaultConnection, or SQLAZURECONNSTR_DefaultConnection environment variables.");
    }
    
    options.UseNpgsql(connectionString);
});

builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<ITestService, TestService>();
builder.Services.AddScoped<IPlayService, PlayService>();

builder.Services.AddScoped<TourmentApp.Web.Services.ImageService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowMobileApp", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Localization configuration
builder.Services.AddLocalization(options => options.ResourcesPath = "Resources");

builder.Services.AddControllersWithViews()
    .AddViewLocalization()
    .AddDataAnnotationsLocalization(options =>
    {
        options.DataAnnotationLocalizerProvider = (type, factory) =>
            factory.Create(typeof(TourmentApp.Web.Resources.SharedResource));
    });

// Validation ProblemDetails customization
builder.Services.Configure<Microsoft.AspNetCore.Mvc.ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var problemDetails = new ValidationProblemDetails(context.ModelState)
        {
            Title = "Validation Failed",
            Status = StatusCodes.Status400BadRequest,
            Type = "https://tools.ietf.org/html/rfc7231#section-6.5.1",
            Instance = context.HttpContext.Request.Path
        };
        problemDetails.Extensions["traceId"] = context.HttpContext.TraceIdentifier;
        return new BadRequestObjectResult(problemDetails)
        {
            ContentTypes = { "application/problem+json" }
        };
    };
});

// Authentication: Cookie for MVC (if needed), JWT (Bearer) for API.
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
            OnAuthenticationFailed = context =>
            {
                var logger = context.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>()
                    .CreateLogger(nameof(JwtBearerEvents));
                logger.LogError(context.Exception, "JWT auth failed: {Msg}", context.Exception.Message);
                return Task.CompletedTask;
            },
            OnTokenValidated = context =>
            {
                var logger = context.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>()
                    .CreateLogger(nameof(JwtBearerEvents));
                var uid = context.Principal?.Claims.FirstOrDefault(c => c.Type == "uid")?.Value;
                logger.LogInformation("JWT validated uid={Uid}", uid);
                return Task.CompletedTask;
            }
        };
    });
// Response Compression
builder.Services.AddResponseCompression(opts =>
{
    opts.MimeTypes = ResponseCompressionDefaults.MimeTypes.Concat(new[]
    {
        "application/octet-stream",
        "image/svg+xml",
        "text/css",
        "application/javascript"
    });
    opts.EnableForHttps = true;
});

// Memory Cache
builder.Services.AddMemoryCache();

// Response Caching
builder.Services.AddResponseCaching();

builder.Services.AddApplicationInsightsTelemetry();

var app = builder.Build();

// Apply migrations on startup for Azure deployment
try
{
    var logger = app.Services.GetRequiredService<ILogger<Program>>();
    
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    
    // Azure App Service connection string check
    if (string.IsNullOrEmpty(connectionString))
    {
        connectionString = Environment.GetEnvironmentVariable("CUSTOMCONNSTR_DefaultConnection");
        logger.LogInformation("Using CUSTOMCONNSTR_DefaultConnection environment variable");
    }
    
    if (string.IsNullOrEmpty(connectionString))
    {
        connectionString = Environment.GetEnvironmentVariable("SQLAZURECONNSTR_DefaultConnection");
        logger.LogInformation("Using SQLAZURECONNSTR_DefaultConnection environment variable");
    }
    
    if (string.IsNullOrEmpty(connectionString))
    {
        logger.LogError("Connection string not found in any source");
        throw new InvalidOperationException("Connection string 'DefaultConnection' not found in configuration or environment variables.");
    }
    
    logger.LogInformation("Connection string found, applying migrations...");
    
    using (var scope = app.Services.CreateScope())
    {
        var context = scope.ServiceProvider.GetRequiredService<TourmentAppDbContext>();
        context.Database.Migrate(); // Sync version for compatibility
        logger.LogInformation("Database migrations applied successfully");
    }
}
catch (Exception ex)
{
    var logger = app.Services.GetRequiredService<ILogger<Program>>();
    logger.LogError(ex, "An error occurred while migrating the database: {Message}", ex.Message);
}

// Configure the HTTP request pipeline.
app.UseResponseCompression();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();

// Response Caching
app.UseResponseCaching();

// Static files with caching -> Routing -> CORS -> Auth
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx =>
    {
        const int durationInSeconds = 60 * 60 * 24 * 30; // 30 days
        ctx.Context.Response.Headers.Append("Cache-Control", $"public,max-age={durationInSeconds}");
    }
});
app.UseRouting();

// Authentication and Authorization MUST come before exception handling for proper auth context
app.UseAuthentication();
app.UseAuthorization();

// Global exception handling (API friendly ProblemDetails responses)
app.UseGlobalExceptionHandling();
app.UseCors("AllowMobileApp");

// Security Headers
app.UseXContentTypeOptions();
app.UseReferrerPolicy(opts => opts.NoReferrer());
app.UseXXssProtection(opts => opts.EnabledWithBlockMode());
app.UseXfo(opts => opts.Deny());

// Content Security Policy
app.UseCsp(opts => opts
    .BlockAllMixedContent()
    .StyleSources(s => s.Self()
        .CustomSources("https://fonts.googleapis.com", "https://cdnjs.cloudflare.com")
        .UnsafeInline()) // Required for inline styles
    .FontSources(s => s.Self().CustomSources("https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"))
    .FormActions(s => s.Self())
    .FrameAncestors(s => s.None())
    .ImageSources(s => s.Self().CustomSources("data:", "https:"))
    .ScriptSources(s => s.Self()
        .CustomSources(
            "https://cdnjs.cloudflare.com",
            "https://js.monitor.azure.com", // Azure Application Insights
            "*.in.applicationinsights.azure.com" // Application Insights telemetry
        )
        .UnsafeInline() // Required for inline scripts - consider moving to external files
        .UnsafeEval()) // Required for some frameworks - try to remove if possible
    .ConnectSources(s => s.Self()
        .CustomSources(
            "https://*.in.applicationinsights.azure.com", // Application Insights endpoints
            "https://dc.applicationinsights.azure.com",
            "https://dc.applicationinsights.microsoft.com"
        ))
);

// Configure localization with detailed options
var supportedCultures = new[]
{
    new CultureInfo("en"),
    new CultureInfo("tr")
};

app.UseRequestLocalization(new RequestLocalizationOptions
{
    DefaultRequestCulture = new RequestCulture("en"),
    SupportedCultures = supportedCultures,
    SupportedUICultures = supportedCultures,
    RequestCultureProviders = new List<IRequestCultureProvider>
    {
        new QueryStringRequestCultureProvider(),
        new CookieRequestCultureProvider
        {
            CookieName = CookieRequestCultureProvider.DefaultCookieName
        },
        new AcceptLanguageHeaderRequestCultureProvider()
    }
});

// Add health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

// Add robots.txt and sitemap.xml endpoints
app.MapGet("/robots.txt", async context =>
{
    context.Response.ContentType = "text/plain";
    await context.Response.SendFileAsync("wwwroot/robots.txt");
});

app.MapGet("/sitemap.xml", async context =>
{
    context.Response.ContentType = "application/xml";
    await context.Response.SendFileAsync("wwwroot/sitemap.xml");
});

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.MapControllers();

app.Run();