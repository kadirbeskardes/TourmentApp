
using System.Threading.Tasks;
using TourmentApp.Core;

namespace TourmentApp.Service
{
    public interface IUserService
    {
        Task<User> GetUserByUsernameAsync(string username);
        Task<User> RegisterAsync(string username, string password);
        Task<User> LoginAsync(string username, string password);
        Task<User> GetUserByIdAsync(int id);
    }
}
