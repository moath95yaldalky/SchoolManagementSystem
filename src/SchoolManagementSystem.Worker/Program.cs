using SchoolManagementSystem.Infrastructure;
using SchoolManagementSystem.Infrastructure.Observability;
using SchoolManagementSystem.Infrastructure.Persistence;
using SchoolManagementSystem.Worker;

var builder = WebApplication.CreateBuilder(args);

builder.Logging.AddSchoolSerilog(builder.Configuration, builder.Environment.ApplicationName);
builder.Services.AddSchoolInfrastructure(builder.Configuration, builder.Environment.ApplicationName);
builder.Services.AddHostedService<Worker>();

var app = builder.Build();

await SchoolDataSeeder.InitializeAsync(app.Services);

app.MapGet("/", () => Results.Ok(new { service = "SchoolManagementSystem.Worker", status = "Running" }));
app.MapGet("/health", () => Results.Ok(new { service = "SchoolManagementSystem.Worker", status = "Healthy" }));

await app.RunAsync();
