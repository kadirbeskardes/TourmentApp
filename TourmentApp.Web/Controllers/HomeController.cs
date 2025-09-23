using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using TourmentApp.Web.Models;
using TourmentApp.Service;
using System.Threading.Tasks;
using System.Collections.Generic;
using TourmentApp.Core;
using Microsoft.AspNetCore.Localization;
using System.Security.Claims;

namespace TourmentApp.Web.Controllers;

public class HomeController : Controller
{
    private readonly ILogger<HomeController> _logger;
    private readonly ITestService _testService;

    public HomeController(ILogger<HomeController> logger, ITestService testService)
    {
        _logger = logger;
        _testService = testService;
    }

    public async Task<IActionResult> Index()
    {
        var recentTests = await _testService.GetRecentTestsAsync(5);
        var userCreatedTests = new List<Test>();

        if (User.Identity.IsAuthenticated)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            userCreatedTests = (await _testService.GetTestsByCreatorIdAsync(userId)).ToList();
        }

        var viewModel = new HomeViewModel
        {
            RecentTests = recentTests,
            UserCreatedTests = userCreatedTests
        };

        return View(viewModel);
    }

    public IActionResult Privacy()
    {
        return View();
    }

    public IActionResult About()
    {
        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult SetLanguage(string culture, string returnUrl)
    {
        Response.Cookies.Append(
            CookieRequestCultureProvider.DefaultCookieName,
            CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(culture)),
            new CookieOptions { Expires = DateTimeOffset.UtcNow.AddYears(1) }
        );

        return LocalRedirect(returnUrl);
    }

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error()
    {
        return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
    }
}
