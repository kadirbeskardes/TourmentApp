
namespace TourmentApp.Core
{
    public class Option
    {
        public int Id { get; set; }
        public int TestId { get; set; }
        public Test Test { get; set; } = null!;
        public string Text { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
    }
}
