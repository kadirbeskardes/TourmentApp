using Microsoft.EntityFrameworkCore;
using TourmentApp.Core;

namespace TourmentApp.Data
{
    public class TourmentAppDbContext : DbContext
    {
        public TourmentAppDbContext(DbContextOptions<TourmentAppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Test> Tests { get; set; }
        public DbSet<Option> Options { get; set; }
        public DbSet<Round> Rounds { get; set; }
        public DbSet<Result> Results { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Test>()
                .HasOne(t => t.CreatorUser)
                .WithMany()
                .HasForeignKey(t => t.CreatorUserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Option>()
                .HasOne(o => o.Test)
                .WithMany(t => t.Options)
                .HasForeignKey(o => o.TestId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Round>()
                .HasOne(r => r.Test)
                .WithMany(t => t.Rounds)
                .HasForeignKey(r => r.TestId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Round>()
                .HasOne(r => r.Option1)
                .WithMany()
                .HasForeignKey(r => r.Option1Id)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Round>()
                .HasOne(r => r.Option2)
                .WithMany()
                .HasForeignKey(r => r.Option2Id)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Round>()
                .HasOne(r => r.WinnerOption)
                .WithMany()
                .HasForeignKey(r => r.WinnerOptionId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Result>()
                .HasOne(r => r.Test)
                .WithMany()
                .HasForeignKey(r => r.TestId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Result>()
                .HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Result>()
                .HasOne(r => r.WinnerOption)
                .WithMany()
                .HasForeignKey(r => r.WinnerOptionId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}