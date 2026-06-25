using Microsoft.AspNetCore.Server.Kestrel.Core;
using SchoolManagementSystem.Infrastructure;
using SchoolManagementSystem.Infrastructure.Observability;
using SchoolManagementSystem.StudentService.Services;

var builder = WebApplication.CreateBuilder(args);

var grpcPort = builder.Configuration.GetValue("Grpc:Port", 5082);
var healthPort = builder.Configuration.GetValue("Health:Port", 5083);

builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(grpcPort, listen => listen.Protocols = HttpProtocols.Http2);
    options.ListenAnyIP(healthPort, listen => listen.Protocols = HttpProtocols.Http1);
});

builder.Logging.AddSchoolSerilog(builder.Configuration, builder.Environment.ApplicationName);

builder.Services.AddGrpc();

var redisConnection = builder.Configuration.GetConnectionString("Redis");
if (!string.IsNullOrWhiteSpace(redisConnection))
{
    builder.Services.AddStackExchangeRedisCache(options =>
    {
        options.Configuration = redisConnection;
        options.InstanceName = "SchoolManagementSystem:";
    });
}
else
{
    builder.Services.AddDistributedMemoryCache();
}

builder.Services.AddSchoolInfrastructure(builder.Configuration, builder.Environment.ApplicationName);

var app = builder.Build();

app.UseAuthentication();
app.UseAuthorization();

app.MapGrpcService<StudentsGrpcService>();
app.MapGet("/health", () => Results.Ok(new
{
    status = "Healthy",
    service = "SchoolManagementSystem.StudentService"
}));

app.Run();
