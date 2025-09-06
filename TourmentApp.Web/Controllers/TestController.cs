using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Threading.Tasks;
using TourmentApp.Service;
using TourmentApp.Core;
using System.Collections.Generic;
using System.IO;
using TourmentApp.Web.Models;

namespace TourmentApp.Web.Controllers
{
    [Authorize]
    public class TestController : Controller
    {
        private readonly ITestService _testService;

        public TestController(ITestService testService)
        {
            _testService = testService;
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
        public async Task<IActionResult> Create(CreateTestViewModel model)
        {
            if (ModelState.IsValid)
            {
                try
                {
                    var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

                    var createTestRequest = new CreateTestRequest
                    {
                        Name = model.Name,
                        Description = model.Description,
                        Options = new List<CreateOptionRequest>()
                    };

                    foreach (var optionViewModel in model.Options)
                    {
                        using (var memoryStream = new MemoryStream())
                        {
                            await optionViewModel.Image.CopyToAsync(memoryStream);
                            createTestRequest.Options.Add(new CreateOptionRequest
                            {
                                Text = optionViewModel.Text,
                                ImageData = memoryStream.ToArray()
                            });
                        }
                    }

                    var test = await _testService.CreateTestAsync(createTestRequest, userId);
                    TempData["SuccessMessage"] = "Test created successfully!";
                    return RedirectToAction("Details", new { slug = test.Slug });
                }
                catch (Exception ex)
                {
                    TempData["ErrorMessage"] = "An error occurred while creating the test: " + ex.Message;
                    return View(model);
                }
            }
            return View(model);
        }

        [AllowAnonymous]
        public async Task<IActionResult> Backfill()
        {
            await _testService.BackfillSlugsAsync();
            TempData["SuccessMessage"] = "All existing tests have been updated with slugs.";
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
    }
}