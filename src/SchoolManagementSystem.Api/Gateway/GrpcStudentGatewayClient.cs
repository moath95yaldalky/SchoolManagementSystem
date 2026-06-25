using System.Globalization;
using Grpc.Core;
using SchoolManagementSystem.Application.Students;
using SchoolManagementSystem.Contracts.Students;

namespace SchoolManagementSystem.Api.Gateway;

public sealed class GrpcStudentGatewayClient(
    StudentsGrpc.StudentsGrpcClient client,
    IHttpContextAccessor httpContextAccessor) : IStudentGatewayClient
{
    public async Task<IReadOnlyList<StudentDto>> SearchAsync(
        string? search,
        string? gradeLevel,
        CancellationToken cancellationToken)
    {
        var response = await client.SearchStudentsAsync(new SearchStudentsRequest
        {
            Search = search ?? string.Empty,
            GradeLevel = gradeLevel ?? string.Empty
        }, CreateHeaders(), cancellationToken: cancellationToken);

        return response.Students.Select(Map).ToList();
    }

    public async Task<StudentDto?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        try
        {
            var response = await client.GetStudentByIdAsync(
                new GetStudentByIdRequest { Id = id },
                CreateHeaders(),
                cancellationToken: cancellationToken);

            return Map(response);
        }
        catch (RpcException ex) when (ex.StatusCode == StatusCode.NotFound)
        {
            return null;
        }
    }

    private Metadata CreateHeaders()
    {
        var headers = new Metadata();
        var context = httpContextAccessor.HttpContext;

        var authorization = context?.Request.Headers.Authorization.ToString();
        if (!string.IsNullOrWhiteSpace(authorization))
        {
            headers.Add("authorization", authorization);
        }

        if (!string.IsNullOrWhiteSpace(context?.TraceIdentifier))
        {
            headers.Add("x-correlation-id", context.TraceIdentifier);
        }

        return headers;
    }

    private static StudentDto Map(StudentReply student)
    {
        var enrollmentDate = DateOnly.TryParseExact(
            student.EnrollmentDate,
            "yyyy-MM-dd",
            CultureInfo.InvariantCulture,
            DateTimeStyles.None,
            out var parsed)
                ? parsed
                : DateOnly.MinValue;

        return new StudentDto(
            student.Id,
            student.StudentNumber,
            student.FirstName,
            student.LastName,
            student.FullName,
            student.GradeLevel,
            student.Status,
            enrollmentDate,
            string.IsNullOrWhiteSpace(student.GuardianEmail) ? null : student.GuardianEmail,
            string.IsNullOrWhiteSpace(student.GuardianPhone) ? null : student.GuardianPhone);
    }
}
