using CustomerQueryApi.Data;
using CustomerQueryApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OData.Query;
using Microsoft.AspNetCore.OData.Routing.Controllers;

namespace CustomerQueryApi.Controllers;

public class CustomersController : ODataController
{
    private readonly AppDbContext _db;
    public CustomersController(AppDbContext db) => _db = db;

    [EnableQuery(PageSize = 50)]
    public IActionResult Get() => Ok(_db.Customers);

}