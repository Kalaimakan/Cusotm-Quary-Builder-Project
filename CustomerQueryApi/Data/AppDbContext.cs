using CustomerQueryApi.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomerQueryApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    public DbSet<Customer> Customers => Set<Customer>();
}