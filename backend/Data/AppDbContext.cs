using LaporWarga.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace LaporWarga.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<IssueCategory> IssueCategories => Set<IssueCategory>();
    public DbSet<Report> Reports => Set<Report>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.Id);
            entity.Property(u => u.Username).IsRequired().HasMaxLength(50);
            entity.HasIndex(u => u.Username).IsUnique();
            entity.Property(u => u.PasswordHash).IsRequired();
            entity.Property(u => u.FullName).IsRequired().HasMaxLength(100);
            entity.Property(u => u.BlockNumber).IsRequired().HasMaxLength(30);
            entity.Property(u => u.Role).IsRequired().HasMaxLength(20);
        });

        modelBuilder.Entity<IssueCategory>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Name).IsRequired().HasMaxLength(50);
            entity.HasIndex(c => c.Name).IsUnique();
            entity.Property(c => c.Description).HasMaxLength(200);
        });

        modelBuilder.Entity<Report>(entity =>
        {
            entity.HasKey(r => r.Id);
            entity.Property(r => r.TicketCode).IsRequired().HasMaxLength(20);
            entity.HasIndex(r => r.TicketCode).IsUnique();
            entity.Property(r => r.Title).IsRequired().HasMaxLength(120);
            entity.Property(r => r.Description).IsRequired().HasMaxLength(1000);
            entity.Property(r => r.Location).IsRequired().HasMaxLength(120);
            entity.Property(r => r.Status).IsRequired().HasMaxLength(20);
            entity.Property(r => r.AdminNote).HasMaxLength(500);

            entity.HasOne(r => r.User)
                .WithMany(u => u.Reports)
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(r => r.Category)
                .WithMany(c => c.Reports)
                .HasForeignKey(r => r.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
