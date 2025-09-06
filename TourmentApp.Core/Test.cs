
using System.Collections.Generic;

namespace TourmentApp.Core
{
    public class Test
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public int CreatorUserId { get; set; }
        public User CreatorUser { get; set; }
        public ICollection<Option> Options { get; set; }
        public ICollection<Round> Rounds { get; set; }
        public string Slug { get; set; }
    }
}
