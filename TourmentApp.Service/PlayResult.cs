using TourmentApp.Core;

namespace TourmentApp.Service
{
    public class PlayResult
    {
        public bool IsFinished { get; set; }
        public Round NextRound { get; set; }
        public Option Winner { get; set; }
    }
}
