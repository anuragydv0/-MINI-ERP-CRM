# Known Limitations

The Mini ERP / CRM is currently built as a comprehensive case study project demonstrating real-world business workflows. While fully functional, it currently has the following limitations relative to a commercial production system:

- **No public cloud deployment currently configured:** The application runs locally. It is not currently deployed to public cloud services (like Vercel, Render, or AWS).
- **Docker not configured:** There are no Dockerfiles or `docker-compose.yml` configurations included for automated containerized setup.
- **CI/CD not configured:** There are no automated GitHub Actions or similar pipelines for continuous integration and deployment.
- **PDF invoice export not implemented:** While sales challans can be created and confirmed, generating a downloadable or printable PDF invoice is not supported.
- **S3/object storage not configured:** The product catalog does not support uploading or displaying product images via cloud object storage (like AWS S3).
