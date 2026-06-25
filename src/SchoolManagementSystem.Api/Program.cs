using Microsoft.OpenApi;
using SchoolManagementSystem.Api.Gateway;
using SchoolManagementSystem.Contracts.Students;
using SchoolManagementSystem.Infrastructure;
using SchoolManagementSystem.Infrastructure.Observability;
using SchoolManagementSystem.Infrastructure.Persistence;
using SchoolManagementSystem.Api.Hubs;

AppContext.SetSwitch("System.Net.Http.SocketsHttpHandler.Http2UnencryptedSupport", true);

var builder = WebApplication.CreateBuilder(args);

builder.Logging.AddSchoolSerilog(builder.Configuration, builder.Environment.ApplicationName);

builder.Services.AddControllers();
builder.Services.AddSignalR();
builder.Services.AddHttpContextAccessor();
builder.Services.AddOpenApi("v1", options =>
{
    options.AddDocumentTransformer((document, _, _) =>
    {
        document.Info = new OpenApiInfo
        {
            Title = "School Management System API",
            Version = "v1",
            Description = "OpenAPI contract for the School Management System API."
        };

        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
        document.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Use a JWT access token. Example: Bearer {token}"
        };

        document.Security ??= new List<OpenApiSecurityRequirement>();
        document.Security.Add(new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document, null)] = []
        });

        return Task.CompletedTask;
    });
});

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

builder.Services.AddCors(options =>
{
    options.AddPolicy("SchoolWeb", policy =>
    {
        policy
            .SetIsOriginAllowed(origin =>
            {
                if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri))
                {
                    return false;
                }

                return (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps)
                    && (uri.Port is 80 or 443 or 3000 or 8080 or 8081 || uri.Port is >= 5173 and <= 5179);
            })
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

builder.Services.AddSchoolInfrastructure(builder.Configuration, builder.Environment.ApplicationName);

var studentServiceAddress = builder.Configuration["Grpc:StudentServiceAddress"] ?? "http://localhost:5082";
builder.Services.AddGrpcClient<StudentsGrpc.StudentsGrpcClient>(options =>
{
    options.Address = new Uri(studentServiceAddress);
});
builder.Services.AddScoped<IStudentGatewayClient, GrpcStudentGatewayClient>();

var app = builder.Build();

await SchoolDataSeeder.InitializeAsync(app.Services);

app.UseHttpsRedirection();
app.UseCors("SchoolWeb");
app.UseAuthentication();
app.UseAuthorization();

app.MapOpenApi().AllowAnonymous();
app.MapGet("/swagger", SwaggerUi).AllowAnonymous();
app.MapGet("/swagger/index.html", SwaggerUi).AllowAnonymous();
app.MapControllers();
app.MapHub<StudentChatHub>("/hubs/student-chat");
app.MapHub<StudentPortalHub>("/hubs/student-portal");
app.MapGet("/health", () => Results.Ok(new { status = "Healthy", service = "SchoolManagementSystem.Api" }));

app.Run();

static IResult SwaggerUi()
{
    const string html = """
        <!doctype html>
        <html lang="en">
        <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <title>School Management System API - Swagger</title>
            <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
            <style>
                body { margin: 0; background: #f8fafc; }
                .swagger-ui .topbar { display: none; }
            </style>
        </head>
        <body>
            <div id="swagger-ui"></div>
            <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
            <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
            <script>
                window.onload = function () {
                    window.ui = SwaggerUIBundle({
                        url: "/openapi/v1.json",
                        dom_id: "#swagger-ui",
                        deepLinking: true,
                        persistAuthorization: true,
                        presets: [
                            SwaggerUIBundle.presets.apis,
                            SwaggerUIStandalonePreset
                        ],
                        layout: "StandaloneLayout"
                    });
                };
            </script>
        </body>
        </html>
        """;

    return Results.Content(html, "text/html");
}
