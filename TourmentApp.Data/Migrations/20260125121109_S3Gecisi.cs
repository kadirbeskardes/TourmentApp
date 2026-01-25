using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TourmentApp.Data.Migrations
{
    /// <inheritdoc />
    public partial class S3Gecisi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ImageData",
                table: "Options");

            migrationBuilder.AddColumn<string>(
                name: "ImageUrl",
                table: "Options",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ImageUrl",
                table: "Options");

            migrationBuilder.AddColumn<byte[]>(
                name: "ImageData",
                table: "Options",
                type: "bytea",
                nullable: false,
                defaultValue: new byte[0]);
        }
    }
}
