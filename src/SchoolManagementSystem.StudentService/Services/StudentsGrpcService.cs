using System.Globalization;
using Grpc.Core;
using Microsoft.AspNetCore.Authorization;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Students;
using SchoolManagementSystem.Contracts.Students;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.StudentService.Services;

[Authorize(Policy = RbacPolicies.StudentReaders)]
public sealed class StudentsGrpcService(IStudentQueryService studentQueryService)
    : StudentsGrpc.StudentsGrpcBase
{
    public override async Task<SearchStudentsReply> SearchStudents(
        SearchStudentsRequest request,
        ServerCallContext context)
    {
        var students = await studentQueryService.SearchAsync(
            string.IsNullOrWhiteSpace(request.Search) ? null : request.Search,
            string.IsNullOrWhiteSpace(request.GradeLevel) ? null : request.GradeLevel,
            context.CancellationToken);

        var reply = new SearchStudentsReply();
        reply.Students.AddRange(students.Select(Map));
        return reply;
    }

    public override async Task<StudentReply> GetStudentById(
        GetStudentByIdRequest request,
        ServerCallContext context)
    {
        var student = await studentQueryService.GetByIdAsync(request.Id, context.CancellationToken);
        if (student is null)
        {
            throw new RpcException(new Status(StatusCode.NotFound, $"Student '{request.Id}' was not found."));
        }

        return Map(student);
    }

    private static StudentReply Map(StudentDto student) => new()
    {
        Id = student.Id,
        StudentNumber = student.StudentNumber,
        FirstName = student.FirstName,
        LastName = student.LastName,
        FullName = student.FullName,
        GradeLevel = student.GradeLevel,
        Status = student.Status,
        EnrollmentDate = student.EnrollmentDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
        GuardianEmail = student.GuardianEmail ?? string.Empty,
        GuardianPhone = student.GuardianPhone ?? string.Empty
    };
}
