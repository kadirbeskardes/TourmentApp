using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using TourmentApp.Core;
using TourmentApp.Data;

namespace TourmentApp.Service
{
    public class PlayService : IPlayService
    {
        private readonly IRepository<Test> _testRepository;
        private readonly IRepository<Option> _optionRepository;
        private readonly IRepository<Round> _roundRepository;
        private readonly IRepository<Result> _resultRepository;
        private readonly TourmentAppDbContext _context;

        public PlayService(
            IRepository<Test> testRepository,
            IRepository<Option> optionRepository,
            IRepository<Round> roundRepository,
            IRepository<Result> resultRepository,
            TourmentAppDbContext context)
        {
            _testRepository = testRepository;
            _optionRepository = optionRepository;
            _roundRepository = roundRepository;
            _resultRepository = resultRepository;
            _context = context;
        }

        public async Task<Round> GetCurrentMatchupAsync(int testId, int userId)
        {
            var existingRounds = await _context.Rounds
                .Where(r => r.TestId == testId)
                .ToListAsync();

            if (!existingRounds.Any())
            {
                await CreateInitialRounds(testId);
            }

            var incompleteRound = await _context.Rounds
                .Include(r => r.Option1)
                .Include(r => r.Option2)
                .Where(r => r.TestId == testId && r.WinnerOptionId == null)
                .OrderBy(r => r.RoundNumber)
                .ThenBy(r => r.Id)
                .FirstOrDefaultAsync();

            return incompleteRound;
        }

        public async Task<PlayResult> ProcessUserChoiceAsync(int testId, int userId, int winnerOptionId)
        {
            var currentRound = await _context.Rounds
                .Where(r => r.TestId == testId && r.WinnerOptionId == null)
                .OrderBy(r => r.RoundNumber)
                .ThenBy(r => r.Id)
                .FirstOrDefaultAsync();

            if (currentRound == null)
            {
                var finalResult = await _context.Results
                                        .Include(r => r.WinnerOption)
                                        .FirstOrDefaultAsync(r => r.TestId == testId && r.UserId == userId);
                return new PlayResult { IsFinished = true, Winner = finalResult?.WinnerOption };
            }

            currentRound.WinnerOptionId = winnerOptionId;
            await _roundRepository.SaveChangesAsync();

            var allRoundsInCurrentRoundNumber = await _context.Rounds
                .Where(r => r.TestId == testId && r.RoundNumber == currentRound.RoundNumber)
                .ToListAsync();

            if (allRoundsInCurrentRoundNumber.All(r => r.WinnerOptionId != null))
            {
                var winners = allRoundsInCurrentRoundNumber
                    .Select(r => r.WinnerOptionId.Value)
                    .ToList();

                if (winners.Count > 1)
                {
                    await CreateNextRound(testId, currentRound.RoundNumber + 1, winners);
                }
                else
                {
                    var finalWinnerId = winners.First();
                    var result = new Result
                    {
                        TestId = testId,
                        UserId = userId,
                        WinnerOptionId = finalWinnerId
                    };
                    await _resultRepository.AddAsync(result);
                    await _resultRepository.SaveChangesAsync();

                    var winnerOption = await _context.Options.FindAsync(finalWinnerId);

                    var roundsToDelete = await _context.Rounds
                        .Where(r => r.TestId == testId)
                        .ToListAsync();
                    if (roundsToDelete.Any())
                    {
                        _context.Rounds.RemoveRange(roundsToDelete);
                        await _context.SaveChangesAsync();
                    }
                    
                    return new PlayResult { IsFinished = true, Winner = winnerOption };
                }
            }

            var nextRound = await GetCurrentMatchupAsync(testId, userId);
            return new PlayResult { IsFinished = false, NextRound = nextRound };
        }

        private async Task CreateInitialRounds(int testId)
        {
            var options = await _context.Options
                .Where(o => o.TestId == testId)
                .ToListAsync();

            var shuffledOptions = options.OrderBy(a => Guid.NewGuid()).ToList();
            int optionCount = shuffledOptions.Count;

            for (int i = 0; i < optionCount - (optionCount % 2); i += 2)
            {
                var round = new Round
                {
                    TestId = testId,
                    RoundNumber = 1,
                    Option1Id = shuffledOptions[i].Id,
                    Option2Id = shuffledOptions[i + 1].Id
                };
                await _roundRepository.AddAsync(round);
            }

            if (optionCount % 2 != 0)
            {
                var lastOption = shuffledOptions.Last();
                var byeRound = new Round
                {
                    TestId = testId,
                    RoundNumber = 1,
                    Option1Id = lastOption.Id,
                    WinnerOptionId = lastOption.Id
                };
                await _roundRepository.AddAsync(byeRound);
            }

            await _roundRepository.SaveChangesAsync();
        }

        private async Task CreateNextRound(int testId, int roundNumber, List<int> winnerOptionIds)
        {
            var shuffledWinners = winnerOptionIds.OrderBy(a => Guid.NewGuid()).ToList();
            int winnerCount = shuffledWinners.Count;

            for (int i = 0; i < winnerCount - (winnerCount % 2); i += 2)
            {
                var round = new Round
                {
                    TestId = testId,
                    RoundNumber = roundNumber,
                    Option1Id = shuffledWinners[i],
                    Option2Id = shuffledWinners[i + 1]
                };
                await _roundRepository.AddAsync(round);
            }

            if (winnerCount % 2 != 0)
            {
                var lastWinner = shuffledWinners.Last();
                var byeRound = new Round
                {
                    TestId = testId,
                    RoundNumber = roundNumber,
                    Option1Id = lastWinner,
                    WinnerOptionId = lastWinner
                };
                await _roundRepository.AddAsync(byeRound);
            }

            await _roundRepository.SaveChangesAsync();
        }
    }
}