using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using TourmentApp.Data;
using System.IO;
using System;

namespace TourmentApp.Web
{
    public class TourmentAppDbContextFactory : IDesignTimeDbContextFactory<TourmentAppDbContext>
    {
        public TourmentAppDbContext CreateDbContext(string[] args)
        {
            var basePath = Directory.GetCurrentDirectory();
            
            // Build configuration manually to ensure env vars are picked up correctly
            var builder = new ConfigurationBuilder()
                .SetBasePath(basePath)
                .AddJsonFile("appsettings.json", optional: true, reloadOnChange: true)
                .AddJsonFile($"appsettings.{Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development"}.json", optional: true)
                .AddEnvironmentVariables();

            var configuration = builder.Build();

            var connectionString = configuration.GetConnectionString("DefaultConnection");

            // Explicit fallback for GitHub Actions/Environment Variables if not picked up by config
            if (string.IsNullOrEmpty(connectionString))
            {
                connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection");
            }
            
            if (string.IsNullOrEmpty(connectionString))
            {
                connectionString = Environment.GetEnvironmentVariable("CUSTOMCONNSTR_DefaultConnection") 
                                   ?? Environment.GetEnvironmentVariable("SQLAZURECONNSTR_DefaultConnection");
            }

            if (string.IsNullOrEmpty(connectionString))
            {
                // Better error message for debugging in CI
                var envVars = string.Join(", ", System.Environment.GetEnvironmentVariables().Keys.Cast<string>().Where(k => k.Contains("Connection") || k.Contains("AWS")));
                throw new InvalidOperationException($"Connection string 'DefaultConnection' not found. Available relevant env vars: {envVars}");
            }

            var optionsBuilder = new DbContextOptionsBuilder<TourmentAppDbContext>();
            // Explicitly set the migrations assembly to TourmentApp.Data since that's where they are
            optionsBuilder.UseNpgsql(connectionString, b => b.MigrationsAssembly("TourmentApp.Data"));

            return new TourmentAppDbContext(optionsBuilder.Options);
        }
    }
}
