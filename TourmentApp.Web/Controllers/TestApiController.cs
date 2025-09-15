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
            
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            Console.WriteLine($"User ID from claims: {userIdString}");
            
            if (!int.TryParse(userIdString, out var userId))
            {
                Console.WriteLine("Failed to parse user ID, returning Unauthorized");
                return Unauthorized();
            }

            var tests = await _testService.GetTestsByCreatorIdAsync(userId);
            Console.WriteLine($"Found {tests?.Count()} tests for user {userId}");
            return Ok(tests);
        }

        // GET: api/TestApi/5
        [HttpGet("{id}", Name = "GetTest")]
        public async Task<IActionResult> GetTest(int id)
        {
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdString, out var userId))
            {
                return Unauthorized();
            }

            var test = await _testService.GetTestByIdAsync(id);

            if (test == null)
            {
                return NotFound();
            }

            if (test.CreatorUserId != userId)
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

            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdString, out var userId))
            {
                return Unauthorized();
            }

            var newTest = await _testService.CreateTestAsync(request, userId);

            return CreatedAtAction(nameof(GetTest), new { id = newTest.Id }, newTest);
        }

        // DELETE: api/TestApi/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTest(int id)
        {
            var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdString, out var userId))
            {
                return Unauthorized();
            }

            try
            {
                // The service layer should enforce ownership, but we can double-check here if needed.
                await _testService.DeleteTestAsync(id, userId);
                return NoContent();
            }
            catch (System.Exception ex) // Catch potential exceptions if test not found or user not owner
            {
                // Log the exception
                return Forbid(ex.Message);
            }
        }
    }
}
