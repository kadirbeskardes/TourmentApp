
using Microsoft.AspNetCore.Http;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace TourmentApp.Web.Models
{
    public class CreateTestViewModel
    {
        [Required]
        public string Name { get; set; }

        public string Description { get; set; }

        public List<OptionViewModel> Options { get; set; }
    }

    public class OptionViewModel
    {
        [Required]
        public string Text { get; set; }

        [Required]
        public IFormFile Image { get; set; }
    }
}
