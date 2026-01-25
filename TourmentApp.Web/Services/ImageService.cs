using Amazon.S3;
using Amazon.S3.Transfer;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using System;
using System.IO;
using System.Threading.Tasks;

namespace TourmentApp.Web.Services
{
    public class ImageService
    {
        private readonly IConfiguration _config;

        public ImageService(IConfiguration config)
        {
            _config = config;
        }

        public async Task<string> UploadImageAsync(IFormFile file)
        {
            var accessKey = _config["AWS:AccessKey"];
            var secretKey = _config["AWS:SecretKey"];
            var bucketName = _config["AWS:BucketName"];
            var region = Amazon.RegionEndpoint.GetBySystemName(_config["AWS:Region"]);

            using (var client = new AmazonS3Client(accessKey, secretKey, region))
            {
                using (var newMemoryStream = new MemoryStream())
                {
                    await file.CopyToAsync(newMemoryStream);

                    var uploadRequest = new TransferUtilityUploadRequest
                    {
                        InputStream = newMemoryStream,
                        Key = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}",
                        BucketName = bucketName,
                        CannedACL = S3CannedACL.PublicRead
                    };

                    var fileTransferUtility = new TransferUtility(client);
                    await fileTransferUtility.UploadAsync(uploadRequest);

                    return $"https://{bucketName}.s3.{_config["AWS:Region"]}.amazonaws.com/{uploadRequest.Key}";
                }
            }
        }
    }
}
