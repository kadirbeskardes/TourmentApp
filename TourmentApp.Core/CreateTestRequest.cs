
using System.Collections.Generic;

namespace TourmentApp.Core
{
    public class CreateTestRequest
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public List<CreateOptionRequest> Options { get; set; }
    }

    public class CreateOptionRequest
    {
        public string Text { get; set; }
        public byte[] ImageData { get; set; }
    }
}
