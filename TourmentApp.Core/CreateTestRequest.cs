
using System.Collections.Generic;

namespace TourmentApp.Core
{
    public class CreateTestRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public List<CreateOptionRequest> Options { get; set; } = new();
    }

    public class CreateOptionRequest
    {
        public string Text { get; set; } = string.Empty;
        public string? ImageData { get; set; } // Base64 string from mobile
    }
}
