
using System.Threading.Tasks;
using TourmentApp.Core;

namespace TourmentApp.Service
{
    public interface IPlayService
    {
        Task<Round> GetCurrentMatchupAsync(int testId, int userId);
        Task<PlayResult> ProcessUserChoiceAsync(int testId, int userId, int winnerOptionId);
    }
}
