using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using TourmentApp.Core;
using TourmentApp.Data;

namespace TourmentApp.Service
{
    public class TestService : ITestService
    {
        private readonly IRepository<Test> _testRepository;
        private readonly IRepository<Option> _optionRepository;
        private readonly IRepository<Result> _resultRepository;
        private readonly TourmentAppDbContext _context;

        public TestService(IRepository<Test> testRepository, IRepository<Option> optionRepository, IRepository<Result> resultRepository, TourmentAppDbContext context)
        {
            _testRepository = testRepository;
            _optionRepository = optionRepository;
            _resultRepository = resultRepository;
            _context = context;
        }

        public async Task<Test> CreateTestAsync(CreateTestRequest request, int userId)
        {
            var test = new Test
            {
                Name = request.Name,
                Description = request.Description,
                CreatorUserId = userId,
                Slug = await GenerateSlugAsync(request.Name)
            };

            await _testRepository.AddAsync(test);
            await _testRepository.SaveChangesAsync();

            foreach (var optionRequest in request.Options)
            {
                byte[]? imageData = null;
                if (!string.IsNullOrEmpty(optionRequest.ImageData))
                {
                    try
                    {
                        // Convert base64 string to byte array
                        imageData = Convert.FromBase64String(optionRequest.ImageData);
                    }
                    catch (FormatException)
                    {
                        // Invalid base64, ignore image
                        imageData = null;
                    }
                }

                var option = new Option
                {
                    TestId = test.Id,
                    Text = optionRequest.Text,
                    ImageData = imageData ?? Array.Empty<byte>()
                };
                await _optionRepository.AddAsync(option);
            }
            await _optionRepository.SaveChangesAsync();

            return test;
        }

        public async Task<IEnumerable<Test>> GetAllTestsAsync()
        {
            return await _context.Tests.Include(t => t.Options).ToListAsync();
        }

        public async Task<Test> GetTestByIdAsync(int id)
        {
            return await _context.Tests.Include(t => t.Options).FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<Test> GetTestBySlugAsync(string slug)
        {
            return await _context.Tests.Include(t => t.Options).FirstOrDefaultAsync(t => t.Slug == slug);
        }

        public async Task<StatisticsViewModel> GetTestStatisticsAsync(string slug)
        {
            var test = await GetTestBySlugAsync(slug);
            if (test == null)
            {
                return null;
            }

            var results = await _context.Results.Where(r => r.TestId == test.Id).ToListAsync();
            var playCount = results.Select(r => r.UserId).Distinct().Count();

            var optionCounts = new Dictionary<string, int>();
            foreach (var option in test.Options)
            {
                optionCounts[option.Text] = results.Count(r => r.WinnerOptionId == option.Id);
            }

            return new StatisticsViewModel
            {
                Test = test,
                PlayCount = playCount,
                OptionSelectionCounts = optionCounts
            };
        }

        public async Task<IEnumerable<Test>> GetRecentTestsAsync(int count)
        {
            return await _context.Tests
                                 .OrderByDescending(t => t.Id)
                                 .Take(count)
                                 .ToListAsync();
        }

        public async Task BackfillSlugsAsync()
        {
            var testsWithoutSlugs = await _context.Tests.Where(t => string.IsNullOrEmpty(t.Slug)).ToListAsync();

            if (testsWithoutSlugs.Any())
            {
                foreach (var test in testsWithoutSlugs)
                {
                    test.Slug = await GenerateSlugAsync(test.Name);
                    await _context.SaveChangesAsync();
                }
            }
        }

        private async Task<string> GenerateSlugAsync(string name)
        {
            if (string.IsNullOrEmpty(name))
                return Guid.NewGuid().ToString();

            string slug = name.ToLowerInvariant()
                .Replace("ı", "i")
                .Replace("ğ", "g")
                .Replace("ü", "u")
                .Replace("ş", "s")
                .Replace("ö", "o")
                .Replace("ç", "c");

            slug = System.Text.RegularExpressions.Regex.Replace(slug, @"[^a-z0-9\s-]", "");
            
            slug = System.Text.RegularExpressions.Regex.Replace(slug, @"[\s-]+", " ").Trim();
            
            slug = System.Text.RegularExpressions.Regex.Replace(slug, @"\s", "-");

            var originalSlug = slug;
            int counter = 1;
            while (await _context.Tests.AnyAsync(t => t.Slug == slug))
            {
                slug = $"{originalSlug}-{counter}";
                counter++;
            }

            return slug;
        }

        public async Task<IEnumerable<Test>> SearchAsync(string query)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return new List<Test>();
            }

            var lowerCaseQuery = query.ToLower();

            return await _context.Tests
                .Where(t => t.Name.ToLower().Contains(lowerCaseQuery) || t.Description.ToLower().Contains(lowerCaseQuery))
                .ToListAsync();
        }

        public async Task<IEnumerable<Test>> GetTestsByCreatorIdAsync(int userId)
        {
            return await _context.Tests
                .Where(t => t.CreatorUserId == userId)
                .OrderByDescending(t => t.Id)
                .ToListAsync();
        }

        public async Task DeleteTestAsync(int testId, int userId)
        {
            var test = await _context.Tests
                .Include(t => t.Options)
                .FirstOrDefaultAsync(t => t.Id == testId);

            if (test == null)
            {
                return; 
            }

            if (test.CreatorUserId != userId)
            {
                throw new UnauthorizedAccessException("User is not authorized to delete this test.");
            }

            var rounds = await _context.Rounds.Where(r => r.TestId == testId).ToListAsync();
            if (rounds.Any())
            {
                _context.Rounds.RemoveRange(rounds);
            }

            var results = await _context.Results.Where(r => r.TestId == testId).ToListAsync();
            if (results.Any())
            {
                _context.Results.RemoveRange(results);
            }

            if (test.Options.Any())
            {
                _context.Options.RemoveRange(test.Options);
            }

            _context.Tests.Remove(test);

            await _context.SaveChangesAsync();
        }
    }
}