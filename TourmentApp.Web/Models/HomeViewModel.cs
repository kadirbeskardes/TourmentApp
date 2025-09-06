using System.Collections.Generic;
using TourmentApp.Core;

namespace TourmentApp.Web.Models
{
    public class HomeViewModel
    {
        public IEnumerable<Test> RecentTests { get; set; }
        public IEnumerable<Test> UserCreatedTests { get; set; }
    }
}
