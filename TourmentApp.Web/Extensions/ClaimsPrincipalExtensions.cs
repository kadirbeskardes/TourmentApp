using System.Linq;
using System.Security.Claims;

namespace TourmentApp.Web.Extensions
{
    public static class ClaimsPrincipalExtensions
    {
        public static int? GetUserId(this ClaimsPrincipal user)
        {
            if (user == null) return null;
            var uid = user.Claims.FirstOrDefault(c => c.Type == "uid")?.Value;
            if (int.TryParse(uid, out var parsed)) return parsed;
            var nameId = user.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(nameId, out parsed)) return parsed;
            return null;
        }
    }
}