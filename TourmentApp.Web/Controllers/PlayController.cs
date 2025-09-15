
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;
using TourmentApp.Service;

namespace TourmentApp.Web.Controllers
{
    [Authorize]
    public class PlayController : Controller
    {
        private readonly IPlayService _playService;
        private readonly ITestService _testService;

        public PlayController(IPlayService playService, ITestService testService)
        {
            _playService = playService;
            _testService = testService;
        }

        public async Task<IActionResult> Index(string slug)
        {
            var test = await _testService.GetTestBySlugAsync(slug);
            if (test == null)
            {
                return NotFound();
            }
            return View(test);
        }

        [HttpGet]
        public async Task<IActionResult> GetMatchup(int testId)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var matchup = await _playService.GetCurrentMatchupAsync(testId, userId);
            return PartialView("_MatchupPartial", matchup);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> SubmitChoice(int testId, int winnerOptionId)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var result = await _playService.ProcessUserChoiceAsync(testId, userId, winnerOptionId);

            if (result.IsFinished)
            {
                // Test is complete, redirect to the statistics page.
                var test = await _testService.GetTestByIdAsync(testId);
                return RedirectToAction("Statistics", "Test", new { slug = test.Slug });
            }

            // Test is not finished, return the next matchup.
            return PartialView("_MatchupPartial", result.NextRound);
        }
    }
}
