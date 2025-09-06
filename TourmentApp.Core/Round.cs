
namespace TourmentApp.Core
{
    public class Round
    {
        public int Id { get; set; }
        public int TestId { get; set; }
        public Test Test { get; set; }
        public int RoundNumber { get; set; }
        public int Option1Id { get; set; }
        public Option Option1 { get; set; }
        public int Option2Id { get; set; }
        public Option Option2 { get; set; }
        public int? WinnerOptionId { get; set; }
        public Option WinnerOption { get; set; }
    }
}
