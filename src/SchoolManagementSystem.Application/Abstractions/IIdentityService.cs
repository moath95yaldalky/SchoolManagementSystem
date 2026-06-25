using System.Security.Claims;
using SchoolManagementSystem.Application.Authentication;

namespace SchoolManagementSystem.Application.Abstractions;

public interface IIdentityService
{
    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken);
    Task<AuthResponse> RegisterAsync(RegisterUserRequest request, CancellationToken cancellationToken);
    Task<UserProfileDto?> GetProfileAsync(ClaimsPrincipal principal, CancellationToken cancellationToken);
}
