
namespace TourmentApp.Core
{
    public class Result
    {
        public int Id { get; set; }
        public int TestId { get; set; }
        public Test Test { get; set; }
        public int UserId { get; set; }
        public User User { get; set; }
        public int WinnerOptionId { get; set; }
        public Option WinnerOption { get; set; }
    }
}
