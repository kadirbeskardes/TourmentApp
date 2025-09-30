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

    [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByQueryKeys = new[] { "page", "search" }, VaryByHeader = "Cookie")]
    public async Task<IActionResult> Index()
    {
        // Cache recent tests for 5 minutes
        var recentTests = await _cache.GetOrCreateAsync("recent_tests", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5);
            return await _testService.GetRecentTestsAsync(5);
        });

        var userCreatedTests = new List<Test>();

        if (User.Identity?.IsAuthenticated == true)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(userIdClaim, out var userId))
            {
                // Don't cache user-specific data too aggressively to ensure auth state updates
                var cacheKey = $"user_tests_{userId}";
                userCreatedTests = await _cache.GetOrCreateAsync(cacheKey, async entry =>
                {
                    entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(1); // Reduced cache time
                    entry.SlidingExpiration = TimeSpan.FromSeconds(30);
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

        Response.Cookies.Append(
            CookieRequestCultureProvider.DefaultCookieName,
            CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(culture)),
            new CookieOptions { Expires = DateTimeOffset.UtcNow.AddYears(1), HttpOnly = false, SameSite = SameSiteMode.Lax }
        );

        return LocalRedirect(returnUrl);
    }

    // Handle POST requests for language switching (form submission)
    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult SetLanguagePost(string culture, string returnUrl)
    {
        return SetLanguage(culture, returnUrl);
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
