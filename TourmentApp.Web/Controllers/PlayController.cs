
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
            var nextMatchup = await _playService.ProcessUserChoiceAsync(testId, userId, winnerOptionId);
            if (nextMatchup == null)
            {
                ViewBag.TestId = testId; // Pass TestId to ViewBag when test is complete
            }
            return PartialView("_MatchupPartial", nextMatchup);
        }
    }
}
