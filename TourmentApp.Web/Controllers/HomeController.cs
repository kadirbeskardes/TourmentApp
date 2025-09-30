using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using TourmentApp.Web.Models;
using TourmentApp.Service;
using System.Threading.Tasks;
using System.Collections.Generic;
using TourmentApp.Core;
using Microsoft.AspNetCore.Localization;
using System.Security.Claims;
using Microsoft.Extensions.Caching.Memory;
using System.Globalization;

namespace TourmentApp.Web.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly ITestService _testService;
    private readonly IMemoryCache _cache;

    public HomeController(ILogger<HomeController> logger, ITestService testService, IMemoryCache cache)
    {
        _logger = logger;
        _testService = testService;
        _cache = cache;
    }

    // Remove problematic ResponseCache that interferes with localization
    public async Task<IActionResult> Index()
    {
        // Create culture-aware cache keys to prevent cross-language cache pollution
        var currentCulture = CultureInfo.CurrentCulture.Name;
        var recentTestsCacheKey = $"recent_tests_{currentCulture}";
        
        // Cache recent tests for 5 minutes with culture-specific key
        var recentTests = await _cache.GetOrCreateAsync(recentTestsCacheKey, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5);
            entry.Priority = CacheItemPriority.Normal;
            return await _testService.GetRecentTestsAsync(5);
        });

        var userCreatedTests = new List<Test>();

        if (User.Identity?.IsAuthenticated == true)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(userIdClaim, out var userId))
            {
                // Culture-aware cache key for user tests
                var userTestsCacheKey = $"user_tests_{userId}_{currentCulture}";
                userCreatedTests = await _cache.GetOrCreateAsync(userTestsCacheKey, async entry =>
                {
                    entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(2);
                    entry.SlidingExpiration = TimeSpan.FromMinutes(1);
                    entry.Priority = CacheItemPriority.Normal;
                    return (await _testService.GetTestsByCreatorIdAsync(userId)).ToList();
                }) ?? new List<Test>();
            }
        }

        var viewModel = new HomeViewModel
        {
            RecentTests = recentTests ?? new List<Test>(),
            UserCreatedTests = userCreatedTests
        };

        // SEO Meta Tags
        ViewData["Description"] = "Testival - Festival of Tests! Create and participate in interactive quizzes and tournaments. Engage with educational content and competitive games.";
        ViewData["Keywords"] = "testival, quiz, tournament, education, interactive, competition, test, game, learning, festival";

        return View(viewModel);
    }

    [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any)]
    public IActionResult Privacy()
    {
        return View();
    }

    [ResponseCache(Duration = 3600, Location = ResponseCacheLocation.Any)]
    public IActionResult About()
    {
        ViewData["Description"] = "Learn about Testival - An innovative Festival of Tests! Platform for creating interactive quizzes, tournaments and educational competitions.";
        ViewData["Keywords"] = "about, testival, festival, quiz platform, educational technology, competition software";
        return View();
    }

    // Handle GET requests for language switching (direct URL access)
    [HttpGet]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult SetLanguage(string culture, string returnUrl)
    {
        if (string.IsNullOrEmpty(culture))
        {
            culture = "en"; // Default to English
        }

        if (string.IsNullOrEmpty(returnUrl))
        {
            returnUrl = "/"; // Default to home page
        }

        // Log current culture before change
        _logger.LogInformation("Current culture: {CurrentCulture}, Requested culture: {RequestedCulture}", 
            CultureInfo.CurrentCulture.Name, culture);

        // Clear culture-related caches when language changes
        ClearLanguageCaches();

        // Set the culture cookie with proper configuration
        var cookieValue = CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(culture));
        Response.Cookies.Append(
            CookieRequestCultureProvider.DefaultCookieName,
            cookieValue,
            new CookieOptions 
            { 
                Expires = DateTimeOffset.UtcNow.AddYears(1), 
                HttpOnly = false, 
                SameSite = SameSiteMode.Lax,
                Secure = Request.IsHttps,
                Path = "/",
                IsEssential = true
            }
        );

        // Also set individual culture cookies as fallback
        Response.Cookies.Append("culture", culture, new CookieOptions
        {
            Expires = DateTimeOffset.UtcNow.AddYears(1),
            HttpOnly = false,
            SameSite = SameSiteMode.Lax,
            Secure = Request.IsHttps,
            Path = "/",
            IsEssential = true
        });

        // Log language change for debugging
        _logger.LogInformation("Language changed to {Culture} for user {User}. Cookie set: {CookieValue}", 
            culture, User.Identity?.Name ?? "Anonymous", cookieValue);

        // Add cache busting parameter to ensure fresh content
        if (!returnUrl.Contains("?"))
        {
            returnUrl += "?";
        }
        else
        {
            returnUrl += "&";
        }
        returnUrl += $"lang={culture}&t={DateTimeOffset.UtcNow.Ticks}";

        return LocalRedirect(returnUrl);
    }

    // Handle POST requests for language switching (form submission)
    [HttpPost]
    [ValidateAntiForgeryToken]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult SetLanguagePost(string culture, string returnUrl)
    {
        return SetLanguage(culture, returnUrl);
    }

    /// <summary>
    /// Clear all language-related caches to ensure fresh content after language change
    /// </summary>
    private void ClearLanguageCaches()
    {
        try
        {
            // Clear recent tests cache for both languages
            _cache.Remove("recent_tests_en");
            _cache.Remove("recent_tests_tr");

            // Clear user-specific caches if user is authenticated
            if (User.Identity?.IsAuthenticated == true)
            {
                var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (int.TryParse(userIdClaim, out var userId))
                {
                    _cache.Remove($"user_tests_{userId}_en");
                    _cache.Remove($"user_tests_{userId}_tr");
                }
            }

            _logger.LogDebug("Language-related caches cleared successfully");
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Error clearing language caches");
        }
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
