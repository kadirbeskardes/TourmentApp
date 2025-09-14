using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;
using TourmentApp.Service;
using TourmentApp.Web.Models;

namespace TourmentApp.Web.Controllers
{
    //[Authorize(AuthenticationSchemes = "Bearer")] // Temporarily disabled for testing
    [ApiController]
    [Route("api/[controller]")]
    public class PlayApiController : ControllerBase
    {
        private readonly IPlayService _playService;

        public PlayApiController(IPlayService playService)
        {
            _playService = playService;
        }

        // GET: api/PlayApi/5/current
        [HttpGet("{testId}/current")]
        public async Task<IActionResult> GetCurrentMatchup(int testId)
        {
            // Hardcoded user ID for testing
            var userId = 1;

            var round = await _playService.GetCurrentMatchupAsync(testId, userId);

            if (round == null)
            {
                // This indicates the tournament is complete
                return Ok(new { isFinished = true });
            }

            return Ok(round);
        }

        // POST: api/PlayApi/choose
        [HttpPost("choose")]
        public async Task<IActionResult> ProcessChoice([FromBody] ChoiceRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // Hardcoded user ID for testing
            var userId = 1;

            var nextRound = await _playService.ProcessUserChoiceAsync(request.TestId, userId, request.WinnerOptionId);

            if (nextRound == null)
            {
                // This indicates the tournament is complete
                return Ok(new { isFinished = true });
            }

            return Ok(nextRound);
        }
    }
}
