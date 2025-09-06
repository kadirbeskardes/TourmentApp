
using System.Collections.Generic;
using TourmentApp.Core;

namespace TourmentApp.Core
{
    public class StatisticsViewModel
    {
        public Test Test { get; set; }
        public int PlayCount { get; set; }
        public Dictionary<string, int> OptionSelectionCounts { get; set; }
    }
}
