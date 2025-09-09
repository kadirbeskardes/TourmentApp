using System.Collections.Generic;
using System.Threading.Tasks;
using TourmentApp.Core;

namespace TourmentApp.Service
{
    public interface ITestService
    {
        Task<Test> CreateTestAsync(CreateTestRequest request, int userId);
        Task<Test> GetTestByIdAsync(int id);
        Task<Test> GetTestBySlugAsync(string slug);
        Task<IEnumerable<Test>> GetAllTestsAsync();
        Task<StatisticsViewModel> GetTestStatisticsAsync(string slug);
        Task<IEnumerable<Test>> GetRecentTestsAsync(int count);
        Task BackfillSlugsAsync();
        Task<IEnumerable<Test>> SearchAsync(string query);
        Task<IEnumerable<Test>> GetTestsByCreatorIdAsync(int userId);
        Task DeleteTestAsync(int testId, int userId);
    }
}