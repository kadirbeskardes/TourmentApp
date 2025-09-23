using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;
using System.Security.Claims;
using System.Threading.Tasks;
using TourmentApp.Core;
using TourmentApp.Service;
using TourmentApp.Web.Models;
using TourmentApp.Web.Resources;

namespace TourmentApp.Web.Controllers
{
    [Authorize]
    public class TestController : Controller
    {
        private readonly ITestService _testService;
        private readonly IStringLocalizer<SharedResource> _localizer;

        public TestController(ITestService testService, IStringLocalizer<SharedResource> localizer)
        {
            _testService = testService;
            _localizer = localizer;
        }

        public async Task<IActionResult> Index()
        {
            var tests = await _testService.GetAllTestsAsync();
            return View(tests);
        }

        public IActionResult Create()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(CreateTestViewModel model)
        {
            if (model.Options == null || model.Options.Count < 2 || (model.Options.Count & (model.Options.Count - 1)) != 0)
            {
                ModelState.AddModelError("", _localizer["The number of options must be a power of 2 (e.g., 2, 4, 8, 16...). For a valid tournament, you need to add options in quantities of 2, 4, 8, 16, etc."]);
            }

            if (ModelState.IsValid)
            {
                try
                {
                    var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                    if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
                    {
                        return Unauthorized();
                    }

                    var createTestRequest = new CreateTestRequest
                    {
                        Name = model.Name,
                        Description = model.Description,
                        Options = new List<CreateOptionRequest>()
                    };

                    if (model.Options != null)
                    {
                        foreach (var optionViewModel in model.Options)
                        {
                        if (optionViewModel.Image == null || optionViewModel.Image.Length == 0)
                        {
                            ModelState.AddModelError("", _localizer["An image is required for option: {0}", optionViewModel.Text]);
                            return View(model);
                        }
                        using (var memoryStream = new MemoryStream())
                        {
                            await optionViewModel.Image.CopyToAsync(memoryStream);
                            var imageBytes = memoryStream.ToArray();
                            var base64String = Convert.ToBase64String(imageBytes);
                            createTestRequest.Options.Add(new CreateOptionRequest
                            {
                                Text = optionViewModel.Text,
                                ImageData = base64String
                            });
                        }
                        }
                    }

                    var test = await _testService.CreateTestAsync(createTestRequest, userId);
                    TempData["SuccessMessage"] = _localizer["Test created successfully!"].ToString();
                    return RedirectToAction("Details", new { slug = test.Slug });
                }
                catch (Exception ex)
                {
                    TempData["ErrorMessage"] = _localizer["An error occurred while creating the test: {0}", ex.Message].ToString();
                    return View(model);
                }
            }
            return View(model);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Backfill()
        {
            await _testService.BackfillSlugsAsync();
            TempData["SuccessMessage"] = _localizer["All existing tests have been updated with slugs."].ToString();
            return RedirectToAction("Index");
        }

        public async Task<IActionResult> Details(string slug)
        {
            var test = await _testService.GetTestBySlugAsync(slug);
            if (test == null)
            {
                return NotFound();
            }
            return View(test);
        }

        public async Task<IActionResult> Statistics(string slug)
        {
            var stats = await _testService.GetTestStatisticsAsync(slug);
            if (stats == null)
            {
                return NotFound();
            }
            return View(stats);
        }

        [AllowAnonymous]
        public async Task<IActionResult> Search(string query)
        {
            var results = await _testService.SearchAsync(query);
            ViewData["SearchQuery"] = query;
            return View(results);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(string slug)
        {
            var test = await _testService.GetTestBySlugAsync(slug);
            if (test == null)
            {
                return NotFound();
            }

            try
            {
                var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (userIdClaim == null || !int.TryParse(userIdClaim, out var userId))
                {
                    return Unauthorized();
                }
                
                await _testService.DeleteTestAsync(test.Id, userId);
                TempData["SuccessMessage"] = _localizer["Test deleted successfully."].ToString();
            }
            catch (UnauthorizedAccessException)
            {
                TempData["ErrorMessage"] = _localizer["You are not authorized to delete this test."].ToString();
                return RedirectToAction("Details", new { slug });
            }
            catch (Exception ex)
            {
                TempData["ErrorMessage"] = _localizer["An error occurred while deleting the test: {0}", ex.Message].ToString();
                return RedirectToAction("Details", new { slug });
            }

            return RedirectToAction("Index");
        }
    }
}