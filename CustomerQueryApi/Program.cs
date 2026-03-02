using CustomerQueryApi.Data;
using CustomerQueryApi.Models;
using Microsoft.AspNetCore.OData;
using Microsoft.EntityFrameworkCore;
using Microsoft.OData.ModelBuilder;

var builder = WebApplication.CreateBuilder(args);

// DB (PostgreSQL)
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// Enable CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        builder =>
        {
            builder.AllowAnyOrigin()
                   .AllowAnyMethod()
                   .AllowAnyHeader();
        });
});

// OData EDM model
var modelBuilder = new ODataConventionModelBuilder();
modelBuilder.EntitySet<Customer>("Customers");

builder.Services.AddControllers().AddOData(opt =>
    opt.AddRouteComponents("odata", modelBuilder.GetEdmModel())
       .Filter()
       .Select()
       .OrderBy()
       .Count()
       .SetMaxTop(100)
       .SkipToken()
       .Expand()
);

var app = builder.Build();

// Seed Data for Testing
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    if (!db.Customers.Any())
    {
        db.Customers.AddRange(
            new Customer { Name = "John Doe", Email = "john@example.com", CreatedAt = DateTime.UtcNow },
            new Customer { Name = "Jane Smith", Email = "jane@example.com", CreatedAt = DateTime.UtcNow },
            new Customer { Name = "Alice Johnson", Email = "alice@example.com", CreatedAt = DateTime.UtcNow }
        );
        db.SaveChanges();
    }
}

app.UseCors("AllowAll");

app.MapControllers();
app.Run();