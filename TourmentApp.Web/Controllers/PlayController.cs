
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
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrWhiteSpace(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized();
            }
            var matchup = await _playService.GetCurrentMatchupAsync(testId, userId);
            return PartialView("_MatchupPartial", matchup);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> SubmitChoice(int testId, int winnerOptionId)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrWhiteSpace(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized();
            }
            var result = await _playService.ProcessUserChoiceAsync(testId, userId, winnerOptionId);

            if (result.IsFinished)
            {
                // Test is complete. Instead of redirect (which would embed a full HTML layout inside the AJAX container
                // and produce a duplicated navbar), return a small JSON payload so the client can perform a full
                // navigation on the top window.
                var test = await _testService.GetTestByIdAsync(testId);
                return Json(new
                {
                    finished = true,
                    redirectUrl = Url.Action("Statistics", "Test", new { slug = test.Slug })
                });
            }

            // Test is not finished, return the next matchup.
            return PartialView("_MatchupPartial", result.NextRound);
        }
    }
}
