# R2 File Storage Setup Instructions

## Issue
File uploads (PDFs, PPTs, Excel, images) are currently failing with "Upload failed. Please try again." message.

## Root Cause
Cloudflare R2 (object storage) is not enabled for this account. The application requires R2 to store uploaded files.

## Setup Steps

### 1. Enable R2 in Cloudflare Dashboard

1. Go to: https://dash.cloudflare.com/
2. Log in to your Cloudflare account
3. Navigate to **R2** in the left sidebar
4. Click **"Enable R2"** or **"Subscribe to R2"**
5. Follow the prompts to enable R2 (it has a free tier with generous limits)

**R2 Free Tier Limits:**
- 10 GB storage per month (free)
- 1 million Class A operations (writes) per month
- 10 million Class B operations (reads) per month

### 2. Create R2 Bucket

Once R2 is enabled, create the bucket:

```bash
cd /home/user/webapp
npx wrangler r2 bucket create casestudy-uploads
```

This will create a bucket named `casestudy-uploads` where all uploaded files will be stored.

### 3. Verify Configuration

The `wrangler.jsonc` file has already been updated with R2 configuration:

```jsonc
"r2_buckets": [
  {
    "binding": "R2",
    "bucket_name": "casestudy-uploads"
  }
]
```

### 4. Deploy Updated Configuration

After R2 is enabled and bucket is created:

```bash
cd /home/user/webapp
npm run build
npx wrangler pages deploy dist --project-name renoir-casestudy-system
```

### 5. Test File Uploads

1. Go to https://renoir-casestudy-system.pages.dev/
2. Login as PM
3. Navigate to Section 5 (The Wrap-up)
4. Try uploading a PDF or PPT file
5. Should now work without errors

## File Storage Details

### Where Files Are Stored

- **Service**: Cloudflare R2 (S3-compatible object storage)
- **Bucket Name**: `casestudy-uploads`
- **File Path Structure**: `{session_id}/{phase}/{timestamp}-{filename}`
- **Example**: `abc123/5/1700000000000-presentation.pdf`

### File Metadata in Database

The D1 database stores file metadata in the `uploaded_files` table:

- `session_id` - Links to the interview session
- `phase` - Which section (1-5) the file was uploaded in
- `file_name` - Original filename
- `file_type` - MIME type (e.g., application/pdf)
- `file_size` - Size in bytes
- `r2_key` - Full path in R2 bucket
- `uploaded_at` - Timestamp

### Supported File Types

All file types are supported, including:
- PDFs (`.pdf`)
- PowerPoints (`.ppt`, `.pptx`)
- Word documents (`.doc`, `.docx`)
- Excel files (`.xls`, `.xlsx`)
- Images (`.jpg`, `.png`, `.gif`)
- Text files (`.txt`, `.csv`)

### File Access

Files are stored privately in R2 and are NOT publicly accessible. Only the application can access them through the Cloudflare Workers API.

To download/view files, you would need to:
1. Fetch file metadata from D1 database
2. Use R2 API to retrieve the file
3. Return it through an API endpoint

## Cost Information

**R2 Pricing** (as of 2024):
- **Storage**: $0.015 per GB-month (after 10 GB free)
- **Class A Operations** (writes): $4.50 per million (after 1M free)
- **Class B Operations** (reads): $0.36 per million (after 10M free)
- **Egress**: FREE (no data transfer costs)

For this application:
- Typical case study: 5-10 file uploads = ~50 MB total
- 100 case studies per month = ~5 GB storage
- **Estimated monthly cost**: $0 (within free tier)

## Troubleshooting

### Error: "File uploads are not enabled"

This means R2 is not configured. Follow steps 1-4 above.

### Error: "Bucket not found"

The bucket hasn't been created. Run:
```bash
npx wrangler r2 bucket create casestudy-uploads
```

### Error: "R2 API request failed"

Check that:
1. R2 is enabled in Cloudflare Dashboard
2. Bucket exists (`npx wrangler r2 bucket list` to verify)
3. `wrangler.jsonc` has correct bucket name
4. Application has been redeployed

### Files Upload But Don't Show in Admin Panel

Currently, the application doesn't have a file viewing interface. Files are stored but not displayed in the admin dashboard. This would need to be implemented as a future enhancement.

## Future Enhancements

1. **File Viewer in Admin Panel**: Display uploaded files for each project
2. **File Download**: Allow downloading files from R2
3. **File Preview**: Preview PDFs and images in browser
4. **Email Attachments**: Attach uploaded files to email when submitting draft
5. **File Deletion**: Remove files when deleting a project
6. **File Size Limits**: Add validation for max file size (e.g., 50 MB per file)
7. **Virus Scanning**: Scan uploaded files for malware
