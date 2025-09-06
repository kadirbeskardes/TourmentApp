
namespace TourmentApp.Core
{
    public class Option
    {
        public int Id { get; set; }
        public int TestId { get; set; }
        public Test Test { get; set; }
        public string Text { get; set; }
        public byte[] ImageData { get; set; }
    }
}
