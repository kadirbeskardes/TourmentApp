namespace TourmentApp.Web.Models
{
    public class PerformanceMetrics
    {
        public double PageLoadTime { get; set; }
        public double TimeToFirstByte { get; set; }
        public double DomContentLoaded { get; set; }
        public double FirstContentfulPaint { get; set; }
        public string PageUrl { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public string UserAgent { get; set; } = string.Empty;
        public string ConnectionType { get; set; } = string.Empty;
    }
}