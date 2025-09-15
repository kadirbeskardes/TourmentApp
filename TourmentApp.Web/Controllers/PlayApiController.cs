using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;
using TourmentApp.Service;
using TourmentApp.Web.Models;
using TourmentApp.Web.Extensions;

namespace TourmentApp.Web.Controllers
{
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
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
            var userId = User.GetUserId();
            if (userId == null) return Unauthorized();

            var round = await _playService.GetCurrentMatchupAsync(testId, userId.Value);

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

            var userId = User.GetUserId();
            if (userId == null) return Unauthorized();

            var nextRound = await _playService.ProcessUserChoiceAsync(request.TestId, userId.Value, request.WinnerOptionId);

            if (nextRound == null)
            {
                // This indicates the tournament is complete
                return Ok(new { isFinished = true });
            }

            return Ok(nextRound);
        }
    }
}
