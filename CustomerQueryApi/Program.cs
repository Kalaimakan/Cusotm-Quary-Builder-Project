using CustomerQueryApi.Data;
using CustomerQueryApi.Models;
using Microsoft.AspNetCore.OData;
using Microsoft.EntityFrameworkCore;
using Microsoft.OData.ModelBuilder;

var builder = WebApplication.CreateBuilder(args);

// DB (PostgreSQL)
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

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
app.MapControllers();
app.Run();