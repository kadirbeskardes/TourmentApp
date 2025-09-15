using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;
using TourmentApp.Core;
using TourmentApp.Service;
using System.Linq;

namespace TourmentApp.Web.Controllers
{
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [ApiController]
    [Route("api/[controller]")]
    public class TestApiController : ControllerBase
    {
        private readonly ITestService _testService;

        public TestApiController(ITestService testService)
        {
            _testService = testService;
        }

        // GET: api/TestApi
        [HttpGet]
        public async Task<IActionResult> GetMyTests()
        {
            Console.WriteLine($"GetMyTests called. User authenticated: {User.Identity?.IsAuthenticated}");
            Console.WriteLine($"Authorization header: {Request.Headers["Authorization"]}");

            var userId = GetUserId();
            if (userId == null)
            {
                Console.WriteLine("Failed to resolve user id from claims (uid/NameIdentifier). Returning Unauthorized");
                return Unauthorized();
            }

            var tests = await _testService.GetTestsByCreatorIdAsync(userId.Value);
            Console.WriteLine($"Found {tests?.Count()} tests for user {userId}");
            return Ok(tests);
        }

        // GET: api/TestApi/5
        [HttpGet("{id}", Name = "GetTest")]
        public async Task<IActionResult> GetTest(int id)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var test = await _testService.GetTestByIdAsync(id);

            if (test == null)
            {
                return NotFound();
            }

            if (test.CreatorUserId != userId.Value)
            {
                return Forbid(); // User does not own this test
            }

            return Ok(test);
        }

        // POST: api/TestApi
        [HttpPost]
        public async Task<IActionResult> CreateTest([FromBody] CreateTestRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            var newTest = await _testService.CreateTestAsync(request, userId.Value);

            return CreatedAtAction(nameof(GetTest), new { id = newTest.Id }, newTest);
        }

        // DELETE: api/TestApi/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTest(int id)
        {
            var userId = GetUserId();
            if (userId == null) return Unauthorized();

            try
            {
                await _testService.DeleteTestAsync(id, userId.Value);
                return NoContent();
            }
            catch (System.Exception ex) // Catch potential exceptions if test not found or user not owner
            {
                // Log the exception
                return Forbid(ex.Message);
            }
        }

        private int? GetUserId()
        {
            // Öncelik custom uid claim'i
            var uid = User.Claims.FirstOrDefault(c => c.Type == "uid")?.Value;
            if (int.TryParse(uid, out var parsed)) return parsed;

            // Fallback NameIdentifier
            var nameId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(nameId, out parsed)) return parsed;

            // Potansiyel yanlış mapping: NameIdentifier yerine username gelmiş olabilir (harf içeriyorsa logla)
            if (!string.IsNullOrEmpty(nameId))
            {
                Console.WriteLine($"[DEBUG] NameIdentifier claim mevcut ama int parse edilemedi: {nameId}");
            }
            return null;
        }
    }
}
