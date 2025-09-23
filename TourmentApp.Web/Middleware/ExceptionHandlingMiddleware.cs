using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace TourmentApp.Web.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    private static readonly JsonSerializerOptions _jsonOptions = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = false
    };

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception ex)
    {
        var traceId = context.TraceIdentifier;
        var path = context.Request.Path.Value ?? string.Empty;
        var userAgent = context.Request.Headers.UserAgent.ToString();
        var ipAddress = context.Connection.RemoteIpAddress?.ToString();

        // Enhanced logging with more context
        _logger.LogError(ex, "Unhandled exception at {Path} traceId={TraceId} IP={IpAddress} UserAgent={UserAgent}", 
            path, traceId, ipAddress, userAgent);

        // Map exception to status code
        var (status, title) = ex switch
        {
            UnauthorizedAccessException => (StatusCodes.Status401Unauthorized, "Unauthorized"),
            KeyNotFoundException => (StatusCodes.Status404NotFound, "Not Found"),
            ArgumentException or ArgumentNullException => (StatusCodes.Status400BadRequest, "Invalid argument"),
            _ => (StatusCodes.Status500InternalServerError, "Server Error")
        };

        var problem = new ProblemDetails
        {
            Type = status == 500 ? "https://tools.ietf.org/html/rfc7231#section-6.6.1" : null,
            Title = title,
            Status = status,
            Instance = path,
            Detail = context.RequestServices.GetRequiredService<IWebHostEnvironment>().IsDevelopment() ? ex.Message : null,
        };

        // Ek alanlar
        problem.Extensions["traceId"] = traceId;
        if (ex is ArgumentException aex && !string.IsNullOrWhiteSpace(aex.ParamName))
        {
            problem.Extensions["param"] = aex.ParamName;
        }

        context.Response.StatusCode = status;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsync(JsonSerializer.Serialize(problem, _jsonOptions));
    }
}

public static class ExceptionHandlingMiddlewareExtensions
{
    public static IApplicationBuilder UseGlobalExceptionHandling(this IApplicationBuilder app)
        => app.UseMiddleware<ExceptionHandlingMiddleware>();
}